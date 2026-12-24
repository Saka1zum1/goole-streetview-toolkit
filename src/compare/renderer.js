// ---- Compare renderer: tiled panorama engine (modelled on Kakao panorama.js) ----
// Each panorama keeps a pyramid of 512px tiles. Only tiles inside the current view are
// fetched (fetch + createImageBitmap, decoded off the main thread), uploaded once as
// GPU textures and drawn as sphere patches. Coarse tiles stay resident as a fallback so
// there are never holes while sharper tiles stream in.
const COMPARE_TILE = 512;
const STREETVIEW_CANVAS_HOST = '.D21QYe';
const STREETVIEW_OUTER_HOST = '.UL7Qtf';
const TIMELINE_DATE_BUTTON = 'button.aLPB6c';
const MAP_SEARCH_INPUT = '#searchboxinput, input[name="q"]';
const COMPARE_MAX_TILES = 96;
const COMPARE_MAX_FETCH = 8;
const COMPARE_UPLOADS_PER_FRAME = 3;
let compareQueue = [];
let compareInflight = 0;
let compareUploads = [];
let compareDrawNo = 0;
let compareDirty = true;
let compareMeshes = null;
let compareObserver = null;

function compareTileUrl(date, zoom, x, y) {
    if (date.type === 10) {
        return `https://lh3.ggpht.com/jsapi2/a/b/c/x${x}-y${y}-z${zoom}/${encodeURIComponent(date.panoId)}`;
    }
    return `https://streetviewpixels-pa.googleapis.com/v1/tile?cb_client=apiv3&panoid=${encodeURIComponent(date.panoId)}&output=tile&zoom=${zoom}&nbt=0&fover=2&x=${x}&y=${y}`;
}

function panoWorldSize(meta) {
    const world = meta?.[1]?.[0]?.[2]?.[2];
    let height = world?.[0];
    let width = world?.[1];
    if (!width || !height) return {width: 16384, height: 8192};
    if (width < height) {
        const swap = width;
        width = height;
        height = swap;
    }
    return {width, height};
}

// Google's pyramid: the top zoom holds the full-resolution panorama and every lower
// zoom halves it, so a panorama of any size maps onto 2^(zoom - zmax).
function compareZoomMax(world) {
    return Math.max(1, Math.min(5, Math.ceil(Math.log2(Math.max(world.width, COMPARE_TILE) / COMPARE_TILE))));
}

function compareGrid(entry, zoom) {
    let grid = entry.grids[zoom];
    if (grid) return grid;
    const scale = 2 ** (zoom - entry.zmax);
    const width = Math.max(1, Math.round(entry.world.width * scale));
    const height = Math.max(1, Math.round(entry.world.height * scale));
    grid = {
        zoom,
        width,
        height,
        cols: Math.ceil(width / COMPARE_TILE),
        rows: Math.ceil(height / COMPARE_TILE),
    };
    entry.grids[zoom] = grid;
    return grid;
}

function compareTile(entry, zoom, x, y) {
    const key = (zoom << 16) | (y << 8) | x;
    let tile = entry.tiles.get(key);
    if (!tile) {
        tile = {
            entry,
            zoom,
            x,
            y,
            key,
            state: 'idle',
            tex: null,
            bitmap: null,
            want: 0,
            used: 0,
            pri: 0,
            retryAt: 0,
            pinned: zoom <= 2,
        };
        entry.tiles.set(key, tile);
    }
    return tile;
}

function wantCompareTile(tile, pri) {
    tile.want = compareDrawNo;
    if (tile.state === 'error' && performance.now() > tile.retryAt) tile.state = 'idle';
    if (tile.state === 'queued') {
        if (pri < tile.pri) tile.pri = pri;
        return;
    }
    if (tile.state !== 'idle') return;
    tile.state = 'queued';
    tile.pri = pri;
    compareQueue.push(tile);
}

async function fetchCompareTile(tile) {
    const entry = tile.entry;
    const rev = compareRev;
    tile.state = 'loading';
    compareInflight++;
    try {
        const res = await fetch(compareTileUrl(entry.date, tile.zoom, tile.x, tile.y), {credentials: 'omit'});
        if (!res.ok) throw new Error('tile ' + res.status);
        const bitmap = await createImageBitmap(await res.blob());
        if (rev !== compareRev || entry.dead || tile.state !== 'loading') {
            bitmap.close?.();
            if (tile.state === 'loading') tile.state = 'idle';
            return;
        }
        tile.bitmap = bitmap;
        tile.state = 'bitmap';
        compareUploads.push(tile);
    } catch (e) {
        if (tile.state === 'loading') {
            tile.state = 'error';
            tile.retryAt = performance.now() + 5000;
        }
    } finally {
        compareInflight--;
        compareDirty = true;
    }
}

function pumpCompareQueue() {
    if (!compareQueue.length) return;
    compareQueue = compareQueue.filter((tile) => {
        if (tile.state !== 'queued') return false;
        if (!tile.pinned && tile.want < compareDrawNo - 3) {
            tile.state = 'idle';
            return false;
        }
        return true;
    });
    if (!compareQueue.length || compareInflight >= COMPARE_MAX_FETCH) return;
    compareQueue.sort((a, b) => a.pri - b.pri);
    while (compareInflight < COMPARE_MAX_FETCH && compareQueue.length) {
        fetchCompareTile(compareQueue.shift());
    }
}

function evictCompareTiles(entry) {
    const gl = compareGL;
    if (!gl) return;
    const resident = [];
    entry.tiles.forEach((tile) => {
        if (tile.tex) resident.push(tile);
    });
    let extra = resident.length - COMPARE_MAX_TILES;
    if (extra <= 0) return;
    resident
        .filter((tile) => !tile.pinned && tile.used < compareDrawNo - 1)
        .sort((a, b) => a.used - b.used)
        .some((tile) => {
        gl.deleteTexture(tile.tex);
        tile.tex = null;
        tile.state = 'idle';
        extra--;
        return extra <= 0;
    });
}

function uploadCompareTiles() {
    const gl = compareGL;
    if (!gl || !compareUploads.length) return false;
    const isPot = (n) => n > 0 && (n & (n - 1)) === 0;
    let count = 0;
    let changed = false;
    while (compareUploads.length && count < COMPARE_UPLOADS_PER_FRAME) {
        const tile = compareUploads.shift();
        const bitmap = tile.bitmap;
        tile.bitmap = null;
        if (!bitmap) continue;
        if (tile.entry.dead || tile.state !== 'bitmap') {
            bitmap.close?.();
            continue;
        }
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bitmap);
        const mips = isPot(bitmap.width) && isPot(bitmap.height);
        if (mips) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        bitmap.close?.();
        tile.tex = tex;
        tile.state = 'ready';
        tile.used = compareDrawNo;
        count++;
        changed = true;
        evictCompareTiles(tile.entry);
    }
    return changed;
}

function refreshCompareEntry(entry) {
    if (entry.status === 'ready') return;
    let ready = 0;
    let failed = false;
    entry.base.forEach((tile) => {
        if (tile.state === 'ready') {
            ready++;
            return;
        }
        if (tile.state === 'error') failed = true;
        wantCompareTile(tile, -1);
    });
    const status = ready === entry.base.length ? 'ready' : failed ? 'error' : 'loading';
    if (status !== entry.status) {
        entry.status = status;
        compareDirty = true;
    }
}

function resetCompareEntryTextures(entry) {
    entry.tiles.forEach((tile) => {
        tile.tex = null;
        if (tile.bitmap) {
            tile.bitmap.close?.();
            tile.bitmap = null;
        }
        if (tile.state === 'ready' || tile.state === 'bitmap' || tile.state === 'queued') tile.state = 'idle';
    });
    entry.status = 'loading';
}

function disposeCompareEntry(entry) {
    entry.dead = true;
    entry.tiles.forEach((tile) => {
        if (tile.tex && compareGL && !compareGL.isContextLost()) compareGL.deleteTexture(tile.tex);
        tile.tex = null;
        if (tile.bitmap) {
            tile.bitmap.close?.();
            tile.bitmap = null;
        }
        tile.state = 'dead';
    });
    entry.tiles.clear();
}

function pruneCompareEntries() {
    const keep = new Set([compareLeft?.panoId, compareRight?.panoId, compareHoldId].filter(Boolean));
    compareTex.forEach((entry, id) => {
        if (keep.has(id)) return;
        disposeCompareEntry(entry);
        compareTex.delete(id);
    });
}

function disposeAllCompareEntries() {
    compareTex.forEach(disposeCompareEntry);
    compareTex.clear();
    compareQueue = [];
    compareUploads = [];
}

function loadCompareTexture(date) {
    const current = compareTex.get(date.panoId);
    if (current && !current.dead) return current;
    const world = date.world || {width: 16384, height: 8192};
    const entry = {
        panoId: date.panoId,
        date,
        world,
        zmax: compareZoomMax(world),
        grids: [],
        tiles: new Map(),
        base: [],
        status: 'loading',
        dead: false,
    };
    compareTex.set(date.panoId, entry);
    const low = compareGrid(entry, 1);
    for (let y = 0; y < low.rows; y++) {
        for (let x = 0; x < low.cols; x++) {
            const tile = compareTile(entry, 1, x, y);
            entry.base.push(tile);
            wantCompareTile(tile, -1);
        }
    }
    if (entry.zmax >= 2) {
        const mid = compareGrid(entry, 2);
        for (let y = 0; y < mid.rows; y++) {
            for (let x = 0; x < mid.cols; x++) wantCompareTile(compareTile(entry, 2, x, y), -0.5);
        }
    }
    compareDirty = true;
    return entry;
}

function createCompareMesh(gl, n) {
    const verts = new Float32Array((n + 1) * (n + 1) * 2);
    let k = 0;
    for (let j = 0; j <= n; j++) {
        for (let i = 0; i <= n; i++) {
            verts[k++] = i / n;
            verts[k++] = j / n;
        }
    }
    const idx = new Uint16Array(n * n * 6);
    k = 0;
    for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
            const a = j * (n + 1) + i;
            const b = a + 1;
            const c = a + n + 1;
            const d = c + 1;
            idx[k++] = a;
            idx[k++] = b;
            idx[k++] = c;
            idx[k++] = b;
            idx[k++] = d;
            idx[k++] = c;
        }
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    return {vbo, ibo, count: idx.length};
}

function initCompareGL(canvas) {
    const gl = canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
    });
    if (!gl) return null;
    // Tile patch on the unit sphere: the grid (g) is placed by direction, rotated into
    // camera space and perspective-projected in the vertex shader. The texture only
    // needs plain per-tile coordinates, so panning/zooming never touches texture data.
    const vs = [
        'attribute vec2 g;',
        'uniform vec4 uRect;',
        'uniform vec4 uRot;',
        'uniform vec2 uTan;',
        'uniform vec2 uFill;',
        'uniform float uH0;',
        'varying vec2 vUv;',
        'void main(){',
        'float u=mix(uRect.x,uRect.y,g.x);',
        'float t=mix(uRect.z,uRect.w,g.y);',
        'float az=(u-0.5)*6.2831853+uH0;',
        'float lat=(t-0.5)*3.14159265;',
        'float cl=cos(lat);',
        'vec3 w=vec3(cl*sin(az),sin(lat),cl*cos(az));',
        'float x=w.x*uRot.x-w.z*uRot.y;',
        'float dz2=w.x*uRot.y+w.z*uRot.x;',
        // Tilt below 90 looks down, so a positive pitch (90-tilt) drops the view.
        'float y=w.y*uRot.z+dz2*uRot.w;',
        'float z=-w.y*uRot.w+dz2*uRot.z;',
        'gl_Position=vec4(x/uTan.x,y/uTan.y,z-0.02,z);',
        'vUv=vec2(g.x*uFill.x,(1.0-g.y)*uFill.y);',
        '}',
    ].join('');
    const fs = [
        'precision mediump float;',
        'uniform sampler2D uTex;',
        'varying vec2 vUv;',
        'void main(){gl_FragColor=vec4(texture2D(uTex,vUv).rgb,1.0);}',
    ].join('');
    const compile = (type, source) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };
    const vertex = compile(gl.VERTEX_SHADER, vs);
    const fragment = compile(gl.FRAGMENT_SHADER, fs);
    if (!vertex || !fragment) return null;
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, 'g');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.enableVertexAttribArray(0);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.uniform1i(gl.getUniformLocation(program, 'uTex'), 0);
    compareProgram = program;
    compareMeshes = {fine: createCompareMesh(gl, 12), coarse: createCompareMesh(gl, 32)};
    compareUniforms = {
        rect: gl.getUniformLocation(program, 'uRect'),
        rot: gl.getUniformLocation(program, 'uRot'),
        tan: gl.getUniformLocation(program, 'uTan'),
        fill: gl.getUniformLocation(program, 'uFill'),
        h0: gl.getUniformLocation(program, 'uH0'),
    };
    return gl;
}

function sizeCompareCanvas() {
    if (!compareCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(compareCanvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(compareCanvas.clientHeight * dpr));
    if (compareCanvas.width !== w || compareCanvas.height !== h) {
        compareCanvas.width = w;
        compareCanvas.height = h;
    }
    compareDirty = true;
}

// The compare view never owns a camera. Hold Google's viewer once, then each frame only
// call camera.get() (their getPov equivalent) so both sides stay locked to the live view.
function makeStreetViewPose(heading, tilt, fov) {
    return {
        yaw: heading * Math.PI / 180,
        pitch: (90 - tilt) * Math.PI / 180,
        fov: fov * Math.PI / 180,
        heading,
        tilt,
        fovDeg: fov,
    };
}

function cameraTuple(cam) {
    if (!cam) return null;
    if (Array.isArray(cam.zg) && cam.zg[1] != null) return cam.zg;
    // Google often returns an array-like camera object, not a real Array.
    if (cam[1] != null && typeof cam[1][0] === 'number' && typeof cam[3] === 'number') return cam;
    if (typeof cam.Re === 'function') {
        try {
            const tuple = cam.Re();
            if (tuple && tuple[1] != null && typeof tuple[1][0] === 'number') return tuple;
        } catch (e) {}
    }
    return null;
}

function getStreetViewPov(view) {
    if (!view || !view.camera || typeof view.camera.get !== 'function') return null;
    try {
        const cam = view.camera.get();
        if (!cam) return null;
        // Proven path first: Google's own heading/tilt/fov helpers.
        const root = pageRoot();
        if (root && typeof root.im === 'function' && typeof root.tx === 'function' && typeof root.lm === 'function') {
            try {
                const pov = root.im(cam);
                if (pov && typeof pov.od === 'function') {
                    const heading = root.tx(pov);
                    const tilt = pov.od();
                    const fov = root.lm(cam);
                    if (Number.isFinite(heading) && Number.isFinite(tilt) && Number.isFinite(fov) && fov > 1 && fov < 179) {
                        return makeStreetViewPose(heading, tilt, fov);
                    }
                }
            } catch (e) {}
        }
        const tuple = cameraTuple(cam);
        if (tuple) {
            const heading = Number(tuple[1][0]);
            const tilt = Number(tuple[1][1]);
            const fov = Number(tuple[3]);
            if (Number.isFinite(heading) && Number.isFinite(tilt) && Number.isFinite(fov) && fov > 1 && fov < 179) {
                return makeStreetViewPose(heading, tilt, fov);
            }
        }
    } catch (e) {}
    return null;
}

function readStreetViewPose() {
    let view = streetViewCtl;
    if (!view || !isStreetViewLive(view)) {
        view = findStreetView();
    }
    if (view) {
        const pose = getStreetViewPov(view);
        if (pose) {
            streetViewLastPose = pose;
            return pose;
        }
    }
    // Prefer the last live sample over the URL — URL h/t/y lag behind drag/inertia.
    if (streetViewLastPose) return streetViewLastPose;
    const params = extractParams(location.href);
    if (!params || params.y == null || params.h == null || params.t == null) return null;
    return makeStreetViewPose(Number(params.h), Number(params.t), Number(params.y || 75));
}

function ensureCompareLayers(force) {
    if (!force && compareCanvas && compareCanvas.isConnected && compareGL && !compareGL.isContextLost()) return true;
    const host = document.querySelector(STREETVIEW_CANVAS_HOST) || document.querySelector(STREETVIEW_OUTER_HOST);
    if (!host) return false;
    if (compareCanvas && compareCanvas.isConnected && compareGL && !compareGL.isContextLost() && compareCanvas.parentElement === host) {
        return true;
    }
    compareObserver?.disconnect();
    compareCanvas?.remove();
    compareHud?.remove();
    compareShown = false;
    compareQueue = [];
    compareUploads = [];
    compareTex.forEach(resetCompareEntryTextures);
    compareCanvas = document.createElement('canvas');
    compareCanvas.id = 'svt-compare-view';
    compareHud = document.createElement('div');
    compareHud.id = 'svt-compare-hud';
    host.appendChild(compareCanvas);
    document.body.appendChild(compareHud);
    compareCanvas.style.visibility = 'visible';
    compareGL = initCompareGL(compareCanvas);
    compareCanvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    if (typeof ResizeObserver === 'function') {
        compareObserver = new ResizeObserver(sizeCompareCanvas);
        compareObserver.observe(compareCanvas);
    }
    sizeCompareCanvas();
    compareHudKey = '';
    compareHud.addEventListener('click', onCompareHudClick);
    compareHud.addEventListener('pointerdown', onCompareSliderDown);
    if (compareLeft) loadCompareTexture(compareLeft);
    if (compareRight) loadCompareTexture(compareRight);
    return !!compareGL;
}

function timelineButtons() {
    return [...document.querySelectorAll(TIMELINE_DATE_BUTTON)];
}

function panoidOf(btn) {
    const style = btn.getAttribute('style') || '';
    const match = style.match(/[?&]panoid=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function markTimelinePicks() {
    for (const btn of timelineButtons()) {
        const id = panoidOf(btn);
        btn.classList.toggle('svt-pick-left', !!(compareLeft && id && id === compareLeft.panoId));
        btn.classList.toggle('svt-pick-right', !!(compareRight && id && id === compareRight.panoId));
    }
}

function scrollTimelinePano(panoId) {
    const btn = timelineButtons().find((el) => panoidOf(el) === panoId);
    btn?.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'smooth'});
}

// Prefer the native timeline button so Google rebuilds arrows/links itself.
// moveTo() swaps imagery but often drops the ground arrow layer.
function clickTimelinePano(panoId) {
    if (!panoId) return false;
    const btn = timelineButtons().find((el) => panoidOf(el) === panoId);
    if (!btn) return false;
    btn.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'auto'});
    compareNativeTimelineClick = true;
    try {
        btn.click();
    } finally {
        queueMicrotask(() => { compareNativeTimelineClick = false; });
    }
    return true;
}

function sideIsLive(side) {
    const date = side === 'left' ? compareLeft : compareRight;
    if (date) return !!(compareCur && date.panoId === compareCur.panoId);
    return side === 'right' && !!compareCur;
}

function noteCompareHold() {
    for (const date of [compareLeft, compareRight]) {
        if (!date || (compareCur && date.panoId === compareCur.panoId)) continue;
        const entry = compareTex.get(date.panoId);
        if (entry && entry.status === 'ready' && !entry.dead) compareHoldId = date.panoId;
    }
}

function compareDateChoices() {
    const map = new Map();
    for (const date of [...(compareCur?.dates || []), ...(compareOther?.dates || []), ...(compareLeft?.dates || []), ...(compareRight?.dates || [])]) {
        if (!date || !date.panoId) continue;
        const prev = map.get(date.panoId);
        if (!prev || compareMonthKey(date) > compareMonthKey(prev)) map.set(date.panoId, date);
    }
    return [...map.values()].sort((a, b) => compareMonthKey(b) - compareMonthKey(a));
}

// Left is the older picture when the timeline chooses the pair. A date menu
// or a walk keeps whichever side the user already put each picture on.
function setCompareSides() {
    noteCompareHold();
    const cur = compareCur;
    const other = compareOther;
    let left = null;
    let right = null;
    if (cur && other) {
        if (compareMonthKey(other) <= compareMonthKey(cur)) {
            left = other;
            right = cur;
        } else {
            left = cur;
            right = other;
        }
    }
    compareLeft = left;
    compareRight = right;
    if (left) loadCompareTexture(left);
    if (right) loadCompareTexture(right);
    pruneCompareEntries();
    compareHudKey = '';
    compareDirty = true;
    markTimelinePicks();
}

function writeOtherSide(info) {
    const live = compareCur && compareCur.panoId;
    compareOther = info || null;
    compareNoOther = !info;
    if (compareLeft && compareLeft.panoId !== live) compareLeft = info;
    else if (compareRight && compareRight.panoId !== live) compareRight = info;
    else if (!compareLeft) compareLeft = info;
    else compareRight = info;
    if (info) loadCompareTexture(info);
    pruneCompareEntries();
    compareHudKey = '';
    compareDirty = true;
    markTimelinePicks();
}

function adoptLivePano(info) {
    const prev = compareCur && compareCur.panoId;
    if (compareLeft && (compareLeft.panoId === info.panoId || compareLeft.panoId === prev)) compareLeft = info;
    else if (compareRight && (compareRight.panoId === info.panoId || compareRight.panoId === prev)) compareRight = info;
    compareCur = info;
    compareHudKey = '';
    compareDirty = true;
    if (compareLeft && compareLeft.panoId === info.panoId) loadCompareTexture(info);
    if (compareRight && compareRight.panoId === info.panoId) loadCompareTexture(info);
    markTimelinePicks();
}

// The other side at the current spot: the picked date, or the closest one that exists
// here when the user has walked somewhere that was not photographed on that date.
async function refreshCompareOther(rev) {
    const cur = compareCur;
    const sideRev = compareSideRev;
    if (!cur) return;
    if (!compareTarget) {
        compareOther = null;
        compareNoOther = false;
        setCompareSides();
        return;
    }
    const goal = compareMonthKey(compareTarget);
    let best = null;
    let bestDist = Infinity;
    for (const date of cur.dates) {
        if (date.panoId === cur.panoId) continue;
        const dist = Math.abs(compareMonthKey(date) - goal);
        if (dist < bestDist) {
            best = date;
            bestDist = dist;
        }
    }
    if (!best) {
        if (rev !== compareRev || compareCur !== cur || sideRev !== compareSideRev) return;
        compareHoldId = '';
        writeOtherSide(null);
        return;
    }
    noteCompareHold();
    let info = compareOther && compareOther.panoId === best.panoId ? compareOther : null;
    if (!info && compareLeft && compareLeft.panoId === best.panoId) info = compareLeft;
    if (!info && compareRight && compareRight.panoId === best.panoId) info = compareRight;
    if (!info) info = await describeComparePano(best.panoId);
    if (rev !== compareRev || compareCur !== cur || sideRev !== compareSideRev) return;
    writeOtherSide(info);
}

async function resolveCompareCurrent(id) {
    const rev = compareRev;
    compareResolving = id;
    const info = await describeComparePano(id);
    if (rev !== compareRev || compareResolving !== id) return;
    compareResolving = '';
    if (!info) {
        compareFailed = {id, at: performance.now()};
        return;
    }
    compareFailed = {id: '', at: 0};
    adoptLivePano(info);
    await refreshCompareOther(rev);
}

// Follow whatever panorama Google is showing, so walking around keeps the comparison.
function followCompareCurrent(now) {
    if (now - compareFollowAt < 80) return;
    compareFollowAt = now;
    const params = extractParams(location.href);
    const id = (params && params.panoId) || '';
    compareUrlId = id;
    if (!id || (compareCur && compareCur.panoId === id) || compareResolving === id) return;
    if (compareFailed.id === id && now - compareFailed.at < 3000) return;
    // New pano may keep the same viewer; allow one more deep find if the cache went stale.
    streetViewDeepTried = false;
    resolveCompareCurrent(id);
}

async function assignTimelinePano(panoId) {
    if (!compareOn || !panoId) return;
    if (compareCur && compareCur.panoId === panoId) return;
    const rev = compareRev;
    compareSideRev++;
    const info = compareOther && compareOther.panoId === panoId ? compareOther : await describeComparePano(panoId);
    if (!info || !compareOn || rev !== compareRev) return;
    compareTarget = {year: info.year, month: info.month};
    compareOther = info;
    compareNoOther = false;
    setCompareSides();
    scrollTimelinePano(info.panoId);
    scrollTimelinePano(compareCur && compareCur.panoId);
}

async function pickCompareDate(side, panoId) {
    if (!compareOn || !panoId || (side !== 'left' && side !== 'right')) return;
    const current = side === 'left' ? compareLeft : compareRight;
    const other = side === 'left' ? compareRight : compareLeft;
    if (current && current.panoId === panoId) {
        compareDateMenu = '';
        compareHudKey = '';
        return;
    }
    if (other && other.panoId === panoId) return;
    const rev = compareRev;
    compareSideRev++;
    compareDateMenu = '';
    compareHudKey = '';
    const wasLive = sideIsLive(side);
    const info = await describeComparePano(panoId);
    if (!info || !compareOn || rev !== compareRev) return;
    noteCompareHold();
    if (side === 'left') compareLeft = info;
    else compareRight = info;
    loadCompareTexture(info);
    if (wasLive && (!compareCur || info.panoId !== compareCur.panoId)) {
        if (other) compareTarget = {year: other.year, month: other.month};
        compareOther = other || null;
        if (!clickTimelinePano(info.panoId)) streetViewMoveTo(info);
    } else if (!wasLive) {
        compareOther = info;
        compareTarget = {year: info.year, month: info.month};
        compareNoOther = false;
        if (side === 'left' && !compareRight && compareCur) {
            compareRight = compareCur;
            loadCompareTexture(compareCur);
        }
        if (side === 'right' && !compareLeft && compareCur && compareCur.panoId !== info.panoId) {
            compareLeft = compareCur;
            loadCompareTexture(compareCur);
        }
    }
    pruneCompareEntries();
    compareDirty = true;
    compareHudKey = '';
    markTimelinePicks();
    scrollTimelinePano(info.panoId);
    renderCompareHud();
}

function onTimelinePointer(e) {
    if (!compareOn) return;
    const inDate = e.target.closest && e.target.closest('.svt-side');
    if (compareDateMenu && !inDate && (e.type === 'pointerdown' || e.type === 'click')) {
        compareDateMenu = '';
        compareHudKey = '';
        renderCompareHud();
    }
    const btn = e.target.closest && e.target.closest(TIMELINE_DATE_BUTTON);
    if (!btn) return;
    // Programmatic live-date switches must reach Google's own handler.
    if (compareNativeTimelineClick) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (e.type !== 'pointerdown') return;
    const now = Date.now();
    if (now - comparePickAt < 350) return;
    comparePickAt = now;
    assignTimelinePano(panoidOf(btn));
}

function compareSideText(side) {
    const date = side === 'left' ? compareLeft : compareRight;
    if (date) return date.label;
    if (side === 'right') return compareCur ? compareCur.label : '';
    return compareNoOther ? 'No other date here' : 'Pick a date below';
}

function compareSideHtml(name) {
    const date = name === 'left' ? compareLeft : compareRight;
    const text = compareSideText(name);
    const choices = compareDateChoices();
    const open = compareDateMenu === name;
    const latest = choices[0];
    const selectedId = date ? date.panoId : (name === 'right' && compareCur ? compareCur.panoId : '');
    const items = choices.map((choice) => {
        const on = choice.panoId === selectedId;
        const tag = latest && choice.panoId === latest.panoId ? '<i>Latest</i>' : '';
        return `<li><button type="button" data-date="${choice.panoId}" data-side="${name}" class="${on ? 'on' : ''}" aria-selected="${on ? 'true' : 'false'}">${compareLabel(choice)}${tag}</button></li>`;
    }).join('');
    const canOpen = choices.length > 1;
    return `<div class="svt-side ${name}${date ? '' : ' is-empty'}${open ? ' is-open' : ''}" data-side="${name}">
        <button type="button" class="svt-date" data-side="${name}" aria-haspopup="listbox" aria-expanded="${open ? 'true' : 'false'}"${canOpen ? '' : ' disabled'}>
            <span>${text}</span>
            ${canOpen ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>' : ''}
        </button>
        ${open && canOpen ? `<ul class="svt-date-menu" role="listbox">${items}</ul>` : ''}
    </div>`;
}

function renderCompareHud() {
    if (!compareHud) return;
    const choices = compareDateChoices().map((date) => date.panoId).join(',');
    const key = [
        compareMode,
        compareLeft ? compareLeft.panoId : '',
        compareRight ? compareRight.panoId : '',
        compareSideText('left'),
        compareSideText('right'),
        compareDateMenu,
        choices,
    ].join('|');
    if (key === compareHudKey) {
        placeCompareChrome();
        return;
    }
    compareHudKey = key;
    compareDirty = true;
    const modeBtn = (mode, label) => `<button type="button" data-mode="${mode}" class="${compareMode === mode ? 'on' : ''}">${label}</button>`;
    compareHud.innerHTML = `
        <div class="svt-top">
            <div class="svt-address">${compareAddress()}</div>
            <div class="svt-modes">
                ${modeBtn('overlap', 'Overlap')}
                ${modeBtn('split', 'Split')}
            </div>
            <button type="button" class="svt-x" data-close="1" aria-label="Exit compare">×</button>
        </div>
        <div class="svt-dates">
            ${compareSideHtml('left')}
            ${compareSideHtml('right')}
        </div>
        <div id="svt-slider"><span class="svt-handle"></span></div>
        <div id="svt-divider"></div>
        <div class="svt-status"></div>`;
    placeCompareChrome();
}

function compareChromeOffset() {
    const now = performance.now();
    if (now - compareOffsetAt < 400) return compareOffset;
    compareOffsetAt = now;
    const host = compareHud?.getBoundingClientRect();
    const input = document.querySelector(MAP_SEARCH_INPUT);
    if (!host || !input) {
        compareOffset = 16;
        return compareOffset;
    }
    const below = input.getBoundingClientRect().bottom - host.top + 12;
    compareOffset = Math.max(12, Math.min(110, Math.round(below)));
    return compareOffset;
}

function placeCompareHudBox() {
    if (!compareHud || !compareCanvas || !compareCanvas.parentElement) return;
    const host = compareCanvas.parentElement.getBoundingClientRect();
    compareHud.style.left = host.left + 'px';
    compareHud.style.top = host.top + 'px';
    compareHud.style.width = host.width + 'px';
    compareHud.style.height = host.height + 'px';
}

function placeCompareChrome() {
    if (!compareHud) return;
    const offset = compareChromeOffset();
    const topBar = compareHud.querySelector('.svt-top');
    if (topBar) topBar.style.top = offset + 'px';
    const dates = compareHud.querySelector('.svt-dates');
    if (dates) dates.style.top = (offset + 46) + 'px';
    const slider = compareHud.querySelector('#svt-slider');
    const divider = compareHud.querySelector('#svt-divider');
    const left = compareHud.querySelector('.svt-side.left');
    const right = compareHud.querySelector('.svt-side.right');
    if (!slider || !left || !right) return;
    const both = !!(compareLeft && compareRight);
    const leftPct = compareMode === 'overlap' && both ? compareRatio * 100 : 50;
    left.style.width = leftPct + '%';
    right.style.width = (100 - leftPct) + '%';
    left.style.visibility = leftPct < 8 ? 'hidden' : '';
    right.style.visibility = (100 - leftPct) < 8 ? 'hidden' : '';
    if (compareMode === 'overlap' && both) {
        slider.style.display = 'block';
        divider.style.display = 'none';
        slider.style.left = `${compareRatio * 100}%`;
    } else {
        slider.style.display = 'none';
        divider.style.display = both && compareMode === 'split' ? 'block' : 'none';
    }
    const picked = [compareLeft, compareRight].filter(Boolean);
    const failed = picked.filter((d) => compareTex.get(d.panoId)?.status === 'error').map((d) => d.label);
    const status = compareHud.querySelector('.svt-status');
    if (status) {
        let text = '';
        if (failed.length) text = `Could not load ${failed.join(', ')}`;
        else if (compareNoOther) text = 'No other imagery at this spot';
        else if (!compareTarget) text = 'Pick a date from the timeline below';
        else if (compareOther && compareTex.get(compareOther.panoId)?.status !== 'ready' && !(compareHoldId && compareTex.get(compareHoldId)?.status === 'ready')) text = 'Loading';
        status.style.top = (offset + 90) + 'px';
        status.textContent = text;
    }
}

function onCompareHudClick(e) {
    const pick = e.target.closest('[data-date]');
    if (pick) {
        e.preventDefault();
        e.stopPropagation();
        pickCompareDate(pick.dataset.side, pick.dataset.date);
        return;
    }
    const dateBtn = e.target.closest('.svt-date');
    if (dateBtn && !dateBtn.disabled) {
        e.preventDefault();
        e.stopPropagation();
        const side = dateBtn.dataset.side;
        compareDateMenu = compareDateMenu === side ? '' : side;
        compareHudKey = '';
        renderCompareHud();
        return;
    }
    const mode = e.target.closest('[data-mode]');
    if (mode) {
        e.preventDefault();
        e.stopPropagation();
        compareMode = mode.dataset.mode;
        compareDateMenu = '';
        compareDirty = true;
        compareHudKey = '';
        renderCompareHud();
        return;
    }
    if (e.target.closest('[data-close]')) {
        e.preventDefault();
        e.stopPropagation();
        compareUnloadAfterStop = true;
        stopCompare();
        return;
    }
}

function onCompareSliderDown(e) {
    const slider = e.target.closest('#svt-slider');
    if (!slider || compareMode !== 'overlap' || !compareCanvas || compareExiting) return;
    e.preventDefault();
    e.stopPropagation();
    slider.setPointerCapture(e.pointerId);
    const move = (ev) => {
        const rect = compareCanvas.getBoundingClientRect();
        if (!rect.width) return;
        compareRatio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
        compareDirty = true;
        placeCompareChrome();
        updateCompareClip();
    };
    const up = () => {
        slider.removeEventListener('pointermove', move);
        slider.removeEventListener('pointerup', up);
        slider.removeEventListener('pointercancel', up);
    };
    slider.addEventListener('pointermove', move);
    slider.addEventListener('pointerup', up);
    slider.addEventListener('pointercancel', up);
    move(e);
}

// Tiles of `zoom` that intersect the (slightly enlarged) view frustum.
function compareViewTiles(entry, zoom, cam, tanH, tanV) {
    const grid = compareGrid(entry, zoom);
    const cy = Math.cos(cam.yaw);
    const sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);
    const h0 = (entry.date.heading || 0) * Math.PI / 180;
    const found = new Map();
    const steps = 20;
    const reach = 1.25;
    for (let j = 0; j <= steps; j++) {
        const ny = (j / steps * 2 - 1) * reach;
        const y = ny * tanV;
        const dy2 = y * cp - sp;
        const dz2 = y * sp + cp;
        for (let i = 0; i <= steps; i++) {
            const nx = (i / steps * 2 - 1) * reach;
            const x = nx * tanH;
            const dx3 = x * cy + dz2 * sy;
            const dz3 = -x * sy + dz2 * cy;
            const az = Math.atan2(dx3, dz3);
            const lat = Math.atan2(dy2, Math.hypot(dx3, dz3));
            let u = (az - h0) / (Math.PI * 2) + 0.5;
            u -= Math.floor(u);
            const t = 0.5 + lat / Math.PI;
            const col = Math.min(grid.cols - 1, Math.max(0, Math.floor(u * grid.width / COMPARE_TILE)));
            const row = Math.min(grid.rows - 1, Math.max(0, Math.floor((1 - t) * grid.height / COMPARE_TILE)));
            const key = row * 64 + col;
            const r = nx * nx + ny * ny;
            const prev = found.get(key);
            if (!prev) found.set(key, {x: col, y: row, r});
            else if (r < prev.r) prev.r = r;
        }
    }
    return found;
}

function drawComparePano(entry, cam, tanH, tanV, viewH) {
    const gl = compareGL;
    if (!gl || !entry || entry.dead || entry.status !== 'ready') return;
    const uniforms = compareUniforms;
    // Pick the pyramid level whose texel density matches the screen (1 texel : 1 pixel).
    const needTexels = (viewH / 2 / tanV) * Math.PI * 2;
    let zoom = entry.zmax;
    for (let k = 1; k <= entry.zmax; k++) {
        if (entry.world.width * 2 ** (k - entry.zmax) >= needTexels) {
            zoom = k;
            break;
        }
    }
    const visible = compareViewTiles(entry, zoom, cam, tanH, tanV);
    const drawSet = new Map();
    visible.forEach((v) => {
        for (let z = zoom; z >= 1; z--) {
            const shift = zoom - z;
            const tile = compareTile(entry, z, v.x >> shift, v.y >> shift);
            if (tile.state === 'ready') {
                tile.used = compareDrawNo;
                drawSet.set(tile.key, tile);
                break;
            }
            if (shift <= 1) wantCompareTile(tile, v.r + shift * 0.3);
        }
    });
    if (!drawSet.size) return;
    const list = [...drawSet.values()].sort((a, b) => a.zoom - b.zoom);
    gl.uniform2f(uniforms.tan, tanH, tanV);
    gl.uniform1f(uniforms.h0, (entry.date.heading || 0) * Math.PI / 180);
    let mesh = null;
    for (const tile of list) {
        const grid = compareGrid(entry, tile.zoom);
        const want = tile.zoom >= 4 ? compareMeshes.fine : compareMeshes.coarse;
        if (want !== mesh) {
            mesh = want;
            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ibo);
        }
        const u0 = tile.x * COMPARE_TILE / grid.width;
        const u1 = Math.min(1, (tile.x + 1) * COMPARE_TILE / grid.width);
        const t1 = 1 - tile.y * COMPARE_TILE / grid.height;
        const t0 = 1 - Math.min(1, (tile.y + 1) * COMPARE_TILE / grid.height);
        gl.uniform4f(uniforms.rect, u0, u1, t0, t1);
        gl.uniform2f(uniforms.fill, (u1 - u0) * grid.width / COMPARE_TILE, (t1 - t0) * grid.height / COMPARE_TILE);
        gl.bindTexture(gl.TEXTURE_2D, tile.tex);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }
}

function drawCompare() {
    const gl = compareGL;
    const cam = compareCam;
    if (!gl || !cam || !compareCanvas || gl.isContextLost()) return;
    compareDrawNo++;
    const w = compareCanvas.width;
    const h = compareCanvas.height;
    gl.useProgram(compareProgram);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(compareUniforms.rot, Math.cos(cam.yaw), Math.sin(cam.yaw), Math.cos(cam.pitch), Math.sin(cam.pitch));
    const aspect = w / h;
    // Google's fov (URL y, _.lm) is the vertical field of view. Horizontal extent is
    // tan(fov/2) times the canvas aspect, which is also how far the view opens at min zoom.
    const tanV = Math.tan(cam.fov / 2);
    const tanHFull = tanV * aspect;
    const liveId = compareCur && compareCur.panoId;
    const paint = (entry, x, sw, tanH) => {
        if (!entry || entry.dead || entry.status !== 'ready' || sw <= 0) return;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(x, 0, sw, h);
        gl.viewport(0, 0, w, h);
        drawComparePano(entry, cam, tanH, tanV, h);
    };
    for (const side of ['left', 'right']) {
        const date = side === 'left' ? compareLeft : compareRight;
        const leftW = Math.round(w * (compareMode === 'split' ? 0.5 : compareRatio));
        const x = side === 'left' ? 0 : leftW;
        const sw = side === 'left' ? leftW : w - leftW;
        const native = date && liveId && date.panoId === liveId;
        if (native) continue;
        let entry = date && compareTex.get(date.panoId);
        if (entry && entry.status === 'ready' && !entry.dead) {
            if (!liveId || date.panoId !== liveId) compareHoldId = date.panoId;
        } else if (compareHoldId) {
            entry = compareTex.get(compareHoldId);
        } else {
            entry = null;
        }
        paint(entry, x, sw, tanHFull);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, w, h);
}

function compareSidesReady() {
    const cur = compareCur;
    if (!cur || !compareLeft || !compareRight || compareUrlId !== cur.panoId) return false;
    if (compareLeft.panoId !== cur.panoId && compareRight.panoId !== cur.panoId) return false;
    return [compareLeft, compareRight].every((date) => compareTex.get(date.panoId)?.status === 'ready');
}

function syncComparePose() {
    const pose = readStreetViewPose();
    if (!pose) return false;
    const key = pose.heading.toFixed(4) + '|' + pose.tilt.toFixed(4) + '|' + pose.fovDeg.toFixed(4);
    if (key !== comparePoseKey) {
        comparePoseKey = key;
        compareDirty = true;
    }
    compareCam = pose;
    return true;
}

// Keep our WebGL canvas off the live half so that side is the native canvas itself
// (arrows, motion, zero compositing lag). Only the historical half is overpainted.
function updateCompareClip() {
    if (!compareCanvas) return;
    const both = !!(compareLeft && compareRight);
    if (!both || compareExiting) {
        compareCanvas.style.clipPath = '';
        return;
    }
    const liveOnLeft = !!(compareLeft && compareCur && compareLeft.panoId === compareCur.panoId);
    if (compareMode === 'split') {
        compareCanvas.style.clipPath = liveOnLeft ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)';
        return;
    }
    const pct = Math.max(0, Math.min(100, compareRatio * 100));
    compareCanvas.style.clipPath = liveOnLeft
        ? `inset(0 0 0 ${pct}%)`
    : `inset(0 ${100 - pct}% 0 0)`;
}

function presentCompare() {
    if (!compareOn || !compareGL || compareGL.isContextLost()) return false;
    syncComparePose();
    if (!compareCam) return false;
    if (compareDirty) {
        compareDirty = false;
        drawCompare();
        updateCompareClip();
        return true;
    }
    return false;
}

// Run after the current rAF turn so we sample the camera Google just wrote.
// Same pose source as native is necessary but not sufficient — present order matters.
function queueComparePresent() {
    if (comparePresentQueued || !compareOn) return;
    comparePresentQueued = true;
    const run = () => {
        comparePresentQueued = false;
        try {
            compareDirty = true;
            presentCompare();
        } catch (e) {}
    };
    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
            if (typeof MessageChannel === 'function') {
                const ch = new MessageChannel();
                ch.port1.onmessage = run;
                ch.port2.postMessage(null);
            } else {
                setTimeout(run, 0);
            }
        });
    } else {
        setTimeout(run, 0);
    }
}

function stepCompareMaintenance(now) {
    compareTex.forEach(refreshCompareEntry);
    followCompareCurrent(now);
    const ready = compareSidesReady();
    if (ready !== compareShown) {
        compareShown = ready;
        compareDirty = true;
        compareHudKey = '';
    }
    if (compareCanvas && compareCanvas.style.visibility !== 'visible') compareCanvas.style.visibility = 'visible';
    if (uploadCompareTiles()) compareDirty = true;
    pumpCompareQueue();
}

function compareFrame(now) {
    compareRaf = 0;
    try {
        if (!compareOn) return;
        if (ensureCompareLayers(false)) {
            now = now || performance.now();
            // Maintenance first; actual present is deferred so it lands after Google's
            // own rAF camera write whenever possible.
            stepCompareMaintenance(now);
            queueComparePresent();
            if (now - compareUiAt > 200) {
                compareUiAt = now;
                placeCompareHudBox();
                ensureCompareLayers(true);
                if (!streetViewCtl || !getStreetViewPov(streetViewCtl)) {
                    streetViewDeepTried = false;
                    findStreetView();
                }
                syncTimelineSheet();
                markTimelinePicks();
                renderCompareHud();
                layoutCompareTabs();
                updateCompareClip();
            }
        }
    } catch (e) {}
    if (compareOn) compareRaf = requestAnimationFrame(compareFrame);
}
