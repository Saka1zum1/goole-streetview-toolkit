const MINIMAP_HOST = '.F63Kk';
const MINIMAP_TILE_IMGS = '.SBV6Td img, ' + MINIMAP_HOST + ' .HwIhFe img, ' + MINIMAP_HOST + ' img';
const MINIMAP_EXPAND = 'button[jsaction*="minimap.split"][aria-label="Expand"], button[jsaction*="minimap.split"][aria-label="展开"]';
const MINIMAP_CONTEXT_TARGETS = [
    MINIMAP_HOST + ' .yHc72',
    MINIMAP_HOST + ' .SBV6Td',
    MINIMAP_HOST + ' .HwIhFe',
    '#svt-minimap-ruler',
    '[jsaction*="minimap.mainContextMenu"]',
    '[jsaction*="contextmenu:minimap.main"]',
];

function webMercatorTileToLatLng(z, xt, yt) {
    const n = Math.PI - 2 * Math.PI * yt / Math.pow(2, z);
    return {
        lat: (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))),
        lng: xt / Math.pow(2, z) * 360 - 180,
    };
}

function latLngToWebMercatorTile(z, lat, lng) {
    const sin = Math.sin(lat * Math.PI / 180);
    const xt = (lng + 180) / 360 * Math.pow(2, z);
    const yt = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * Math.pow(2, z);
    return { xt, yt };
}

function iterMinimapTileImgs() {
    return document.querySelectorAll(MINIMAP_TILE_IMGS);
}

// Google minimap often serves !4i128 tiles. Those use a denser XYZ grid than
// standard 256px Web Mercator at the same !1i zoom — convert via zEff.
function parseMinimapTileCoord(src) {
    const coord = String(src || '').match(/!1i(\d+)!2i(\d+)!3i(\d+)(?:!4i(\d+))?/);
    if (!coord) return null;
    const z = Number(coord[1]);
    const tileX = Number(coord[2]);
    const tileY = Number(coord[3]);
    const tileSize = Number(coord[4] || 256);
    if (![64, 128, 256, 512, 1024].includes(tileSize)) return null;
    const zEff = z + Math.log2(256 / tileSize);
    if (!Number.isFinite(zEff)) return null;
    return { z, zEff, tileX, tileY, tileSize };
}

function collectMinimapMercatorRefs() {
    const refs = [];
    for (const img of iterMinimapTileImgs()) {
        const rect = img.getBoundingClientRect();
        if (rect.width < 8 || rect.height < 8) continue;
        const src = img.currentSrc || img.src || '';
        const parsed = parseMinimapTileCoord(src);
        if (!parsed) continue;
        refs.push({
            z: parsed.z,
            zEff: parsed.zEff,
            tileSize: parsed.tileSize,
            tileX: parsed.tileX,
            tileY: parsed.tileY,
            left: rect.left,
            top: rect.top,
            w: rect.width,
            h: rect.height,
        });
    }
    // During pan, Maps briefly swaps tiles; keep last good refs so the
    // overlay does not vanish for a frame.
    if (refs.length) {
        minimapMeasureState.lastRefs = refs;
        return refs;
    }
    return minimapMeasureState.lastRefs || [];
}

function pickDominantMinimapZoomEff(refs) {
    if (!refs.length) return null;
    const counts = new Map();
    for (const r of refs) counts.set(r.zEff, (counts.get(r.zEff) || 0) + 1);
    let bestZ = refs[0].zEff;
    let bestC = -1;
    for (const [z, c] of counts) {
        if (c > bestC) {
            bestZ = z;
            bestC = c;
        }
    }
    return bestZ;
}

function latLngFromMinimapPointer(clientX, clientY) {
    const refs = collectMinimapMercatorRefs();
    // Prefer a tile that actually contains the pointer.
    for (const r of refs) {
        if (clientX < r.left || clientX >= r.left + r.w || clientY < r.top || clientY >= r.top + r.h) continue;
        const x = r.tileX + (clientX - r.left) / r.w;
        const y = r.tileY + (clientY - r.top) / r.h;
        return webMercatorTileToLatLng(r.zEff, x, y);
    }
    // Fallback: extrapolate from the dominant effective-zoom reference tile.
    const zEff = pickDominantMinimapZoomEff(refs);
    if (zEff != null) {
        const ref = refs.find((r) => r.zEff === zEff) || refs[0];
        if (ref) {
            const x = ref.tileX + (clientX - ref.left) / ref.w;
            const y = ref.tileY + (clientY - ref.top) / ref.h;
            return webMercatorTileToLatLng(ref.zEff, x, y);
        }
    }
    const params = extractParams(location.href);
    if (params && params.lat != null && params.lng != null) {
        return { lat: Number(params.lat), lng: Number(params.lng) };
    }
    return null;
}

function clientPointFromMinimapLatLng(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    const refs = collectMinimapMercatorRefs();
    if (!refs.length) return null;
    const zEff = pickDominantMinimapZoomEff(refs);
    const { xt, yt } = latLngToWebMercatorTile(zEff, lat, lng);
    // Extrapolate from the nearest tile at this zoom — do NOT require the
    // point to fall inside a loaded tile (fails during zoom/pan gaps).
    let best = null;
    let bestDist = Infinity;
    for (const r of refs) {
        if (r.zEff !== zEff) continue;
        const dx = (r.tileX + 0.5) - xt;
        const dy = (r.tileY + 0.5) - yt;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDist) {
            bestDist = d2;
            best = r;
        }
    }
    if (!best) best = refs[0];
    return {
        clientX: best.left + (xt - best.tileX) * best.w,
        clientY: best.top + (yt - best.tileY) * best.h,
    };
}

// Google Maps geometry uses WGS84 spherical radius 6378137 m.
function measureGeodesicMeters(lat1, lng1, lat2, lng2) {
    const R = 6378137;
    const toRad = Math.PI / 180;
    const φ1 = lat1 * toRad;
    const φ2 = lat2 * toRad;
    const Δφ = (lat2 - lat1) * toRad;
    const Δλ = (lng2 - lng1) * toRad;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2)
    + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function measureUsesImperial() {
    return CONFIG && CONFIG.LENGTH_UNITS === 'Imperial';
}

function formatMeasureSegment(meters) {
    if (!Number.isFinite(meters) || meters < 0) return '';
    if (measureUsesImperial()) {
        const feet = meters * 3.280839895;
        return feet < 5280 ? `${feet.toFixed(2)} ft` : `${(feet / 5280).toFixed(2)} mi`;
    }
    return meters < 1000 ? `${meters.toFixed(2)} m` : `${(meters / 1000).toFixed(2)} km`;
}

// Primary unit follows CONFIG.LENGTH_UNITS; the other system stays in parentheses.
function formatNativeMeasureDistance(meters) {
    if (!Number.isFinite(meters) || meters < 0) return '';
    const metric = meters < 1000
    ? `${meters.toFixed(2)} m`
    : `${(meters / 1000).toFixed(2)} km`;
    const feet = meters * 3.280839895;
    const imperial = feet < 5280
    ? `${feet.toFixed(2)} ft`
    : `${(feet / 5280).toFixed(2)} mi`;
    return measureUsesImperial() ? `${imperial} (${metric})` : `${metric} (${imperial})`;
}

function closeMinimapContextMenu() {
    document.getElementById('svt-map-ctx')?.remove();
    document.removeEventListener('pointerdown', onMinimapContextPointerDown, true);
    document.removeEventListener('keydown', onMinimapContextKeydown, true);
}

function onMinimapContextPointerDown(e) {
    const menu = document.getElementById('svt-map-ctx');
    if (!menu || menu.contains(e.target)) return;
    closeMinimapContextMenu();
}

function onMinimapContextKeydown(e) {
    if (e.key === 'Escape') closeMinimapContextMenu();
}

function showSvtCopyToast(ok) {
    showToast(ok ? 'Copy Succeeded ✔️' : 'Copy Failed ❌', ok ? 1800 : 1500);
}

const MINIMAP_MEASURE_VERTEX_HIT_PX = 16;
const MINIMAP_MEASURE_CLOSE_HIT_PX = 18;
const MINIMAP_MEASURE_DRAG_THRESHOLD_PX = 6;

const minimapMeasureState = {
    active: false,
    points: [],
    closed: false,
    root: null,
    host: null,
    observer: null,
    resizeObserver: null,
    drag: null,
    pendingAdd: null,
    skipNextClick: false,
    pointerDown: false,
    paintUntil: 0,
    lastRefs: null,
};

function ensureStreetViewMinimapExpanded() {
    const expand = document.querySelector(MINIMAP_EXPAND);
    if (expand && getComputedStyle(expand).display !== 'none') expand.click();
}

function getStreetViewMinimapHost() {
    return document.querySelector(MINIMAP_HOST);
}

function isMinimapMeasureUiTarget(el) {
    return !!(el && el.closest && (
        el.closest('#svt-minimap-ruler')
        || isStreetViewMinimapTarget(el)
    ));
}

function blockMinimapMeasureEvent(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
}

function detachMinimapMeasureListeners() {
    document.removeEventListener('pointerdown', onMinimapMeasurePointerDown, true);
    document.removeEventListener('pointermove', onMinimapMeasurePointerMove, true);
    document.removeEventListener('pointerup', onMinimapMeasurePointerUp, true);
    document.removeEventListener('pointercancel', onMinimapMeasurePointerUp, true);
    document.removeEventListener('click', onMinimapMeasureClick, true);
    document.removeEventListener('wheel', onMinimapMeasureWheel, true);
    document.removeEventListener('contextmenu', onMinimapMeasureContextMenu, true);
    document.removeEventListener('keydown', onMinimapMeasureKeydown, true);
    if (minimapMeasureState._redrawRaf) {
        try { cancelAnimationFrame(minimapMeasureState._redrawRaf); } catch (_) {}
        minimapMeasureState._redrawRaf = 0;
    }
    if (minimapMeasureState._paintLoop) {
        try { cancelAnimationFrame(minimapMeasureState._paintLoop); } catch (_) {}
        minimapMeasureState._paintLoop = 0;
    }
}

function isMinimapMeasureHostAlive() {
    if (!extractParams(location.href)?.panoId) return false;
    const host = getStreetViewMinimapHost();
    if (!host || !host.isConnected) return false;
    const rect = host.getBoundingClientRect();
    // Minimized thumbnail is small; expanded split fills the bottom pane.
    if (rect.width < 180 || rect.height < 120) return false;
    const expand = document.querySelector(MINIMAP_EXPAND);
    if (expand) {
        const er = expand.getBoundingClientRect();
        if (er.width > 0 && er.height > 0 && getComputedStyle(expand).display !== 'none') return false;
    }
    return true;
}

function syncMinimapMeasureLifecycle() {
    if (!minimapMeasureState.active) return;
    if (!isMinimapMeasureHostAlive()) stopMinimapDistanceMeasure();
}

function stopMinimapDistanceMeasure() {
    if (!minimapMeasureState.active && !minimapMeasureState.root) return;
    minimapMeasureState.active = false;
    minimapMeasureState.points = [];
    minimapMeasureState.closed = false;
    minimapMeasureState.drag = null;
    minimapMeasureState.pendingAdd = null;
    minimapMeasureState.skipNextClick = false;
    minimapMeasureState.pointerDown = false;
    minimapMeasureState.paintUntil = 0;
    minimapMeasureState._settleLeft = 0;
    minimapMeasureState.lastRefs = null;
    if (minimapMeasureState.observer) {
        try { minimapMeasureState.observer.disconnect(); } catch (_) {}
        minimapMeasureState.observer = null;
    }
    if (minimapMeasureState.resizeObserver) {
        try { minimapMeasureState.resizeObserver.disconnect(); } catch (_) {}
        minimapMeasureState.resizeObserver = null;
    }
    detachMinimapMeasureListeners();
    closeMinimapContextMenu();
    minimapMeasureState.root?.remove();
    minimapMeasureState.root = null;
    minimapMeasureState.host = null;
}

function measurePathTotalMeters(points, closed) {
    let total = 0;
    for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        total += measureGeodesicMeters(a.lat, a.lng, b.lat, b.lng);
    }
    if (closed && points.length >= 3) {
        const first = points[0];
        const last = points[points.length - 1];
        total += measureGeodesicMeters(last.lat, last.lng, first.lat, first.lng);
    }
    return total;
}

// Spherical polygon area (m²), same radius as Google Maps geometry.
function measurePolygonAreaSquareMeters(points) {
    if (!points || points.length < 3) return 0;
    const R = 6378137;
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const b = points[(i + 1) % points.length];
        const lat1 = a.lat * Math.PI / 180;
        const lat2 = b.lat * Math.PI / 180;
        const lng1 = a.lng * Math.PI / 180;
        const lng2 = b.lng * Math.PI / 180;
        sum += (lng2 - lng1) * (2 + Math.sin(lat1) + Math.sin(lat2));
    }
    return Math.abs(sum) * R * R / 2;
}

function formatNativeMeasureArea(squareMeters) {
    if (!Number.isFinite(squareMeters) || squareMeters < 0) return '';
    const km2 = squareMeters / 1e6;
    const mi2 = squareMeters / 2589988.110336;
    const ft2 = squareMeters * 10.76391041671;
    const metric = km2 >= 0.01 ? `${km2.toFixed(2)} km²` : `${squareMeters.toFixed(2)} m²`;
    const imperial = km2 >= 0.01 ? `${mi2.toFixed(2)} mi²` : `${ft2.toFixed(2)} ft²`;
    return measureUsesImperial() ? `${imperial} (${metric})` : `${metric} (${imperial})`;
}

function projectMinimapMeasurePoints(hostRect) {
    return minimapMeasureState.points.map((p) => {
        const c = clientPointFromMinimapLatLng(p.lat, p.lng);
        if (!c) return null;
        return {
            x: c.clientX - hostRect.left,
            y: c.clientY - hostRect.top,
        };
    });
}

// Lightweight follow loop: only while the pointer is down (pan/drag),
// plus a short settle burst afterward. Never driven by MutationObserver.
function startMinimapMeasurePaintLoop(settleFrames) {
    if (!minimapMeasureState.active) return;
    if (typeof settleFrames === 'number') {
        minimapMeasureState._settleLeft = Math.max(minimapMeasureState._settleLeft || 0, settleFrames);
    }
    if (minimapMeasureState._paintLoop) return;
    const tick = () => {
        minimapMeasureState._paintLoop = 0;
        if (!minimapMeasureState.active) return;
        ensureMinimapMeasureOverlay();
        redrawMinimapMeasureOverlay();
        let keepGoing = !!(minimapMeasureState.pointerDown || minimapMeasureState.drag);
        if (!keepGoing && (minimapMeasureState._settleLeft || 0) > 0) {
            minimapMeasureState._settleLeft -= 1;
            keepGoing = true;
        }
        if (keepGoing) {
            minimapMeasureState._paintLoop = requestAnimationFrame(tick);
        }
    };
    minimapMeasureState._paintLoop = requestAnimationFrame(tick);
}

function scheduleMinimapMeasureRedraw() {
    if (!minimapMeasureState.active) return;
    if (minimapMeasureState.pointerDown || minimapMeasureState.drag) {
        startMinimapMeasurePaintLoop();
        return;
    }
    if (minimapMeasureState._redrawRaf) return;
    minimapMeasureState._redrawRaf = requestAnimationFrame(() => {
        minimapMeasureState._redrawRaf = 0;
        if (!minimapMeasureState.active) return;
        ensureMinimapMeasureOverlay();
        redrawMinimapMeasureOverlay();
    });
}

function redrawMinimapMeasureOverlay() {
    const root = minimapMeasureState.root;
    const host = minimapMeasureState.host || getStreetViewMinimapHost();
    if (!root || !host || !host.isConnected) return;
    if (root.parentElement === host && host.lastElementChild !== root) {
        host.appendChild(root);
    }
    const hostRect = host.getBoundingClientRect();
    if (hostRect.width < 8 || hostRect.height < 8) return;
    const svg = root.querySelector('.svt-ruler-svg');
    const bodyEl = root.querySelector('.svt-ruler-body');
    if (!svg) return;

    const pts = minimapMeasureState.points;
    const closed = minimapMeasureState.closed;
    const projected = projectMinimapMeasurePoints(hostRect);

    let pathD = '';
    let pathStarted = false;
    for (const p of projected) {
        if (!p) continue;
        pathD += `${pathStarted ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
        pathStarted = true;
    }
    const projectedCount = projected.filter(Boolean).length;
    if (closed && projectedCount >= 3) pathD += 'Z';

    const circles = projected.map((p, i) => {
        if (!p) return '';
        const cls = i === 0 ? 'svt-ruler-vertex svt-ruler-vertex-start' : 'svt-ruler-vertex';
        return `<circle class="${cls}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" data-i="${i}" />`;
    }).join('');

    const labels = [];
    const pushSegLabel = (a, b, meters) => {
        if (!a || !b) return;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        // Compact segment chips; dual units live on the tip card total.
        const label = formatMeasureSegment(meters);
        labels.push(
            `<text x="${mx.toFixed(1)}" y="${(my - 8).toFixed(1)}" text-anchor="middle">${label}</text>`
        );
    };
    for (let i = 1; i < pts.length; i++) {
        pushSegLabel(
            projected[i - 1],
            projected[i],
            measureGeodesicMeters(pts[i - 1].lat, pts[i - 1].lng, pts[i].lat, pts[i].lng)
        );
    }
    if (closed && pts.length >= 3) {
        pushSegLabel(
            projected[pts.length - 1],
            projected[0],
            measureGeodesicMeters(pts[pts.length - 1].lat, pts[pts.length - 1].lng, pts[0].lat, pts[0].lng)
        );
    }

    const fillPath = closed && projectedCount >= 3
    ? `<path class="svt-ruler-fill" d="${pathD.trim()}" />`
    : '';

    svg.innerHTML = `
      ${fillPath}
      <path class="svt-ruler-line" d="${pathD.trim()}" />
      ${circles}
      ${labels.join('')}
    `;

    if (bodyEl) {
        const hasPath = pts.length >= 2 || (closed && pts.length >= 3);
        if (!pts.length) {
            bodyEl.innerHTML = `<div class="svt-ruler-hint">Click on the map to trace a path you want to measure</div>`;
        } else if (!hasPath) {
            bodyEl.innerHTML = `<div class="svt-ruler-hint">Click on the map to add to your path</div>`;
        } else {
            const distLine = `<div class="svt-ruler-total">Total distance: ${formatNativeMeasureDistance(measurePathTotalMeters(pts, closed))}</div>`;
            const areaLine = (closed && pts.length >= 3)
            ? `<div class="svt-ruler-total">Total area: ${formatNativeMeasureArea(measurePolygonAreaSquareMeters(pts))}</div>`
            : '';
            bodyEl.innerHTML = `
              <div class="svt-ruler-hint">Click on the map to add to your path</div>
              ${areaLine}
              ${distLine}
            `;
        }
    }
}

function ensureMinimapMeasureOverlay() {
    const host = getStreetViewMinimapHost();
    if (!host) return null;
    const style = getComputedStyle(host);
    if (style.position === 'static') host.style.position = 'relative';
    let root = document.getElementById('svt-minimap-ruler');
    if (!root) {
        root = document.createElement('div');
        root.id = 'svt-minimap-ruler';
        root.innerHTML = `
          <svg class="svt-ruler-svg" xmlns="http://www.w3.org/2000/svg"></svg>
          <div class="svt-ruler-card v2LnVd qX9gFe" role="dialog" aria-label="Measure distance">
            <button type="button" class="svt-ruler-close" data-svt-ruler="close" aria-label="Close">
              <span aria-hidden="true">×</span>
            </button>
            <h2 class="svt-ruler-title">Measure distance</h2>
            <div class="svt-ruler-body">
              <div class="svt-ruler-hint">Click on the map to trace a path you want to measure</div>
            </div>
          </div>
        `;
        root.querySelector('.svt-ruler-card')?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-svt-ruler]');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            if (btn.dataset.svtRuler === 'close') stopMinimapDistanceMeasure();
        });
        host.appendChild(root);
    } else if (root.parentElement !== host) {
        host.appendChild(root);
    } else if (host.lastElementChild !== root) {
        host.appendChild(root);
    }
    // Drop legacy full-screen hit / body-fixed leftovers.
    root.querySelector('.svt-ruler-hit')?.remove();
    root.style.position = '';
    root.style.left = '';
    root.style.top = '';
    root.style.width = '';
    root.style.height = '';
    root.style.right = '';
    root.style.bottom = '';
    root.style.inset = '';
    minimapMeasureState.root = root;
    minimapMeasureState.host = host;
    return root;
}

function hitMinimapMeasureVertex(clientX, clientY, radiusPx = MINIMAP_MEASURE_VERTEX_HIT_PX) {
    const host = minimapMeasureState.host || getStreetViewMinimapHost();
    if (!host) return -1;
    const hostRect = host.getBoundingClientRect();
    const lx = clientX - hostRect.left;
    const ly = clientY - hostRect.top;
    const pts = minimapMeasureState.points;
    let best = -1;
    let bestDist = radiusPx * radiusPx;
    for (let i = pts.length - 1; i >= 0; i--) {
        const c = clientPointFromMinimapLatLng(pts[i].lat, pts[i].lng);
        if (!c) continue;
        const dx = (c.clientX - hostRect.left) - lx;
        const dy = (c.clientY - hostRect.top) - ly;
        const d2 = dx * dx + dy * dy;
        if (d2 <= bestDist) {
            bestDist = d2;
            best = i;
        }
    }
    return best;
}

function isNearMinimapMeasureStart(clientX, clientY) {
    if (minimapMeasureState.points.length < 3 || minimapMeasureState.closed) return false;
    return hitMinimapMeasureVertex(clientX, clientY, MINIMAP_MEASURE_CLOSE_HIT_PX) === 0;
}

function addMinimapMeasurePointAt(clientX, clientY) {
    if (minimapMeasureState.closed) return;
    if (isNearMinimapMeasureStart(clientX, clientY)) {
        minimapMeasureState.closed = true;
        redrawMinimapMeasureOverlay();
        return;
    }
    const latLng = latLngFromMinimapPointer(clientX, clientY);
    if (!latLng || !Number.isFinite(latLng.lat) || !Number.isFinite(latLng.lng)) return;
    minimapMeasureState.points.push({ lat: latLng.lat, lng: latLng.lng });
    redrawMinimapMeasureOverlay();
}

function onMinimapMeasurePointerDown(e) {
    if (!minimapMeasureState.active) return;
    if (e.button !== 0) return;
    if (e.target.closest?.('#svt-minimap-ruler .svt-ruler-card')) return;
    if (e.target.closest?.('#svt-map-ctx')) return;
    if (!isMinimapMeasureUiTarget(e.target)) return;

    minimapMeasureState.pointerDown = true;
    startMinimapMeasurePaintLoop();

    const vertexIdx = hitMinimapMeasureVertex(e.clientX, e.clientY);
    if (vertexIdx >= 0) {
        // Only block native pan while dragging / clicking a vertex.
        blockMinimapMeasureEvent(e);
        minimapMeasureState.drag = {
            idx: vertexIdx,
            startX: e.clientX,
            startY: e.clientY,
            moved: false,
            pointerId: e.pointerId,
        };
        minimapMeasureState.pendingAdd = null;
        try { e.target.setPointerCapture?.(e.pointerId); } catch (_) {}
        return;
    }

    // Let pan / zoom reach the minimap; only remember coords for a later click.
    minimapMeasureState.drag = null;
    minimapMeasureState.pendingAdd = {
        x: e.clientX,
        y: e.clientY,
        moved: false,
    };
}

function onMinimapMeasurePointerMove(e) {
    if (!minimapMeasureState.active) return;
    const drag = minimapMeasureState.drag;
    if (drag) {
        if (drag.pointerId != null && e.pointerId != null && e.pointerId !== drag.pointerId) return;
        blockMinimapMeasureEvent(e);
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (!drag.moved && (dx * dx + dy * dy) >= MINIMAP_MEASURE_DRAG_THRESHOLD_PX * MINIMAP_MEASURE_DRAG_THRESHOLD_PX) {
            drag.moved = true;
        }
        if (!drag.moved) return;
        const latLng = latLngFromMinimapPointer(e.clientX, e.clientY);
        if (!latLng || !Number.isFinite(latLng.lat) || !Number.isFinite(latLng.lng)) return;
        const pt = minimapMeasureState.points[drag.idx];
        if (!pt) return;
        pt.lat = latLng.lat;
        pt.lng = latLng.lng;
        startMinimapMeasurePaintLoop();
        return;
    }

    const pending = minimapMeasureState.pendingAdd;
    if (pending) {
        const dx = e.clientX - pending.x;
        const dy = e.clientY - pending.y;
        if (!pending.moved && (dx * dx + dy * dy) >= MINIMAP_MEASURE_DRAG_THRESHOLD_PX * MINIMAP_MEASURE_DRAG_THRESHOLD_PX) {
            pending.moved = true;
        }
        if (pending.moved) startMinimapMeasurePaintLoop();
    } else if (minimapMeasureState.pointerDown) {
        startMinimapMeasurePaintLoop();
    }
}

function onMinimapMeasureWheel(e) {
    if (!minimapMeasureState.active) return;
    if (!isMinimapMeasureUiTarget(e.target)) return;
    // Do not preventDefault — zoom must keep working; only reproject overlays.
    startMinimapMeasurePaintLoop(24);
}

function onMinimapMeasurePointerUp(e) {
    if (!minimapMeasureState.active) return;
    if (e.button !== 0 && e.type !== 'pointercancel') return;

    minimapMeasureState.pointerDown = false;
    startMinimapMeasurePaintLoop(24);

    const drag = minimapMeasureState.drag;
    if (drag) {
        blockMinimapMeasureEvent(e);
        minimapMeasureState.drag = null;
        // Native: click vertex (no drag) removes it; click start closes when open.
        // Suppress the trailing click so we do not immediately re-add a point.
        minimapMeasureState.skipNextClick = true;
        minimapMeasureState.pendingAdd = null;
        if (!drag.moved) {
            const idx = drag.idx;
            if (idx === 0 && minimapMeasureState.points.length >= 3 && !minimapMeasureState.closed) {
                minimapMeasureState.closed = true;
            } else {
                minimapMeasureState.points.splice(idx, 1);
                if (minimapMeasureState.points.length < 3) minimapMeasureState.closed = false;
            }
            redrawMinimapMeasureOverlay();
        } else {
            redrawMinimapMeasureOverlay();
        }
        return;
    }

    // Non-vertex pointerup: do not block — pan/zoom must remain usable.
    // Point placement happens on the subsequent click if this was not a drag.
}

function onMinimapMeasureClick(e) {
    if (!minimapMeasureState.active) return;
    if (e.target.closest?.('#svt-minimap-ruler .svt-ruler-card')) return;
    if (e.target.closest?.('#svt-map-ctx')) return;
    if (!isMinimapMeasureUiTarget(e.target)) return;

    const pending = minimapMeasureState.pendingAdd;
    minimapMeasureState.pendingAdd = null;

    // Always stop coverage-line navigation clicks; still allow pan via pointer drag.
    blockMinimapMeasureEvent(e);

    if (minimapMeasureState.skipNextClick) {
        minimapMeasureState.skipNextClick = false;
        return;
    }
    if (minimapMeasureState.drag) return;
    if (pending?.moved) return;
    // Native: click on an existing vertex removes/closes — handled on pointerup.
    if (hitMinimapMeasureVertex(e.clientX, e.clientY) >= 0) return;
    addMinimapMeasurePointAt(e.clientX, e.clientY);
}

function onMinimapMeasureContextMenu(e) {
    if (!minimapMeasureState.active) return;
    if (!isMinimapMeasureUiTarget(e.target)) return;
    blockMinimapMeasureEvent(e);
    openMinimapClearMeasureMenu(e.clientX, e.clientY);
}

function onMinimapMeasureKeydown(e) {
    if (!minimapMeasureState.active) return;
    if (e.key === 'Escape') {
        e.preventDefault();
        stopMinimapDistanceMeasure();
    }
}

function openMinimapClearMeasureMenu(clientX, clientY) {
    closeMinimapContextMenu();
    const menu = document.createElement('div');
    menu.id = 'svt-map-ctx';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = `
      <button type="button" role="menuitem" data-svt-ctx="clear-measure">Clear measurement</button>
    `;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    menu.style.left = `${Math.min(clientX, vw - 200)}px`;
    menu.style.top = `${Math.min(clientY, vh - 80)}px`;
    menu.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-svt-ctx]');
        if (!btn) return;
        closeMinimapContextMenu();
        if (btn.dataset.svtCtx === 'clear-measure') stopMinimapDistanceMeasure();
    });
    document.body.appendChild(menu);
    document.addEventListener('pointerdown', onMinimapContextPointerDown, true);
    document.addEventListener('keydown', onMinimapContextKeydown, true);
}

function startMinimapDistanceMeasure(seedLatLng) {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_MINIMAP_MEASURE')) {
        showToast('Measure disabled');
        return false;
    }
    ensureStreetViewMinimapExpanded();
    const host = getStreetViewMinimapHost();
    if (!host) {
        showToast('Measure Unavailable ❌');
        return false;
    }
    stopMinimapDistanceMeasure();
    minimapMeasureState.active = true;
    minimapMeasureState.points = [];
    minimapMeasureState.closed = false;
    minimapMeasureState.drag = null;
    minimapMeasureState.pendingAdd = null;
    minimapMeasureState.skipNextClick = false;
    minimapMeasureState.pointerDown = false;
    minimapMeasureState.paintUntil = 0;
    minimapMeasureState._settleLeft = 0;
    minimapMeasureState.lastRefs = null;
    if (seedLatLng && Number.isFinite(seedLatLng.lat) && Number.isFinite(seedLatLng.lng)) {
        minimapMeasureState.points.push({ lat: seedLatLng.lat, lng: seedLatLng.lng });
    }
    ensureMinimapMeasureOverlay();
    redrawMinimapMeasureOverlay();

    document.addEventListener('pointerdown', onMinimapMeasurePointerDown, true);
    document.addEventListener('pointermove', onMinimapMeasurePointerMove, true);
    document.addEventListener('pointerup', onMinimapMeasurePointerUp, true);
    document.addEventListener('pointercancel', onMinimapMeasurePointerUp, true);
    document.addEventListener('click', onMinimapMeasureClick, true);
    document.addEventListener('wheel', onMinimapMeasureWheel, true);
    document.addEventListener('contextmenu', onMinimapMeasureContextMenu, true);
    document.addEventListener('keydown', onMinimapMeasureKeydown, true);

    try {
        minimapMeasureState.observer = new MutationObserver(() => {
            if (!minimapMeasureState.active) return;
            // Single-shot redraw only — never start an unbounded paint loop here.
            if (minimapMeasureState.pointerDown || minimapMeasureState.drag) {
                startMinimapMeasurePaintLoop();
            } else {
                scheduleMinimapMeasureRedraw();
            }
        });
        minimapMeasureState.observer.observe(host, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['src', 'style', 'class'],
        });
    } catch (_) {}
    try {
        minimapMeasureState.resizeObserver = new ResizeObserver(() => {
            if (!minimapMeasureState.active) return;
            scheduleMinimapMeasureRedraw();
        });
        minimapMeasureState.resizeObserver.observe(host);
    } catch (_) {}
    return true;
}

function openMinimapContextMenu(clientX, clientY, latLng) {
    closeMinimapContextMenu();
    if (!latLng || !Number.isFinite(latLng.lat) || !Number.isFinite(latLng.lng)) return;
    const latStr = Number(latLng.lat).toFixed(6);
    const lngStr = Number(latLng.lng).toFixed(6);
    const q = `${latStr},${lngStr}`;
    const menu = document.createElement('div');
    menu.id = 'svt-map-ctx';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = `
      <button type="button" role="menuitem" data-svt-ctx="copy">${latStr}, ${lngStr}</button>
      <button type="button" role="menuitem" data-svt-ctx="measure">Measure distance</button>
    `;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    menu.style.left = `${Math.min(clientX, vw - 200)}px`;
    menu.style.top = `${Math.min(clientY, vh - 100)}px`;
    menu.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-svt-ctx]');
        if (!btn) return;
        const act = btn.dataset.svtCtx;
        closeMinimapContextMenu();
        if (act === 'copy') {
            let ok = false;
            try {
                GM_setClipboard(q);
                ok = true;
            } catch (_) {
                try {
                    navigator.clipboard?.writeText?.(q);
                    ok = true;
                } catch (err) {
                    ok = false;
                }
            }
            showSvtCopyToast(ok);
            return;
        }
        if (act === 'measure') startMinimapDistanceMeasure(latLng);
    });
    document.body.appendChild(menu);
    document.addEventListener('pointerdown', onMinimapContextPointerDown, true);
    document.addEventListener('keydown', onMinimapContextKeydown, true);
}

function isStreetViewMinimapTarget(el) {
    if (!el || !el.closest) return false;
    if (!extractParams(location.href)?.panoId && !document.querySelector(MINIMAP_HOST)) return false;
    return MINIMAP_CONTEXT_TARGETS.some((selector) => el.closest(selector));
}

function installMinimapMainContextMenu() {
    if (window.__svtMinimapCtxHooked) return;
    window.__svtMinimapCtxHooked = true;
    document.addEventListener('contextmenu', (e) => {
        if (minimapMeasureState.active) return;
        if (!isStreetViewMinimapTarget(e.target)) return;
        // Replace empty/limited minimap.mainContextMenu with the main-map style menu
        // without leaving Street View.
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const latLng = latLngFromMinimapPointer(e.clientX, e.clientY);
        openMinimapContextMenu(e.clientX, e.clientY, latLng);
    }, true);
}

installMinimapMainContextMenu();
