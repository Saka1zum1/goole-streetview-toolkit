// Pegman ids from https://codepen.io/Alynva/full/yyYZzxy (v3 + v2-only archives)
const PEGMAN_RUNWAY = '.q2sIQ';
const PEGMAN_ROTATING = '.kDiHkf';
const PEGMAN_DANGLING = '.OGIvz.kWFqK';
const PEGMAN_DROPPING_WRAP = '.Jnutzc';
const PEGMAN_PAGE_NODES = '[style*="pegman_v"], img[src*="pegman_v"], ' + PEGMAN_RUNWAY + ', ' + PEGMAN_ROTATING + ', ' + PEGMAN_DANGLING;
const PEGMAN_V2_ONLY = new Set([ 'funkytown', 'happy', 'mardigras', 'zelda']);
const PEGMAN_SKINS = [
    { id: 'auto', label: 'Auto' },
    { id: 'default', label: 'Default' },
    { id: 'area51', label: 'Area 51' },
    { id: 'benson', label: 'Benson Boone' },
    { id: 'birthday', label: 'Birthday' },
    { id: 'blackpink', label: 'BLACKPINK' },
    { id: 'blohsh', label: 'Blohsh' },
    { id: 'dualipa2', label: 'Dua Lipa' },
    { id: 'funkytown', label: 'Funky Town' },
    { id: 'happy', label: 'Happy' },
    { id: 'lochness', label: 'Loch Ness' },
    { id: 'mardigras', label: 'Mardi Gras' },
    { id: 'merman', label: 'Merman' },
    { id: 'queen', label: 'Queen' },
    { id: 'rainbolt', label: 'Rainbolt' },
    { id: 'santa', label: 'Santa' },
    { id: 'summer', label: 'Summer' },
    { id: 'wnba', label: 'WNBA' },
    { id: 'zelda', label: 'Zelda' },
];
const PEGMAN_SPRITE_URL_RE = /((?:https?:)?\/\/maps\.gstatic\.com\/tactile\/pegman_v[23]\/[^/"')\s]+\.png)/gi;
const PEGMAN_V3_LAYOUT = {
    runway: { frames: 4, fw: 28, fh: 30 },
    dangling: { frames: 18, fw: 75, fh: 75 },
    dropping: { frames: 5, fw: 75, fh: 75 },
};
const PEGMAN_V2_LAYOUT = {
    runway: { frames: 4 },
    // v2 dangling is 17 frames (52x36 / 104x72). v3 is 18 frames of 75px.
    // Maps only animates frames 0-16.
    dangling: { frames: 17 },
    dropping: { frames: 5 },
};
const pegmanResolvedUrl = new Map();
const pegmanProbePending = new Map();
let pegmanCatalogIds = [];
let pegmanObserver = null;
startPegmanObserver();

function getPegmanStyle() {
    const id = CONFIG && CONFIG.PEGMAN_STYLE;
    return id && id !== 'auto' ? id : 'auto';
}

function pegmanAssetSuffix() {
    return (window.devicePixelRatio || 1) === 1 ? '1x' : '2x';
}

function pegmanSkinFolder(id) {
    return !id || id === 'auto' ? 'default' : id;
}

function pegmanSkinVersion(id) {
    if (!id || id === 'auto' || id === 'default') return 'v3';
    return PEGMAN_V2_ONLY.has(id) ? 'v2' : 'v3';
}

function pegmanV2ActionName(name) {
    if (name === 'runway') return 'pegman-runway';
    if (name === 'dangling') return 'pegman-dangling';
    if (name === 'dropping') return 'pegman-drop';
    if (name === 'rotating') return 'pegman';
    return '';
}

function parsePegmanSpriteUrl(url) {
    const m = String(url).match(/\/tactile\/pegman_(v[23])\/([^/]+)\/([^/"')\s]+)/);
    if (!m) return null;
    const file = m[3];
    const v3 = file.match(/^(runway|dangling|dropping|rotating)-(1x|2x|3x)\.png$/);
    if (v3) return { action: v3[1], suffix: v3[2] };
    const v2named = file.match(/^(pegman-runway|pegman-dangling|pegman-drop)-(1x|2x|3x)\.png$/);
    if (v2named) {
        const map = { 'pegman-runway': 'runway', 'pegman-dangling': 'dangling', 'pegman-drop': 'dropping' };
        return { action: map[v2named[1]], suffix: v2named[2] };
    }
    const v2rot = file.match(/^pegman-(1x|2x|3x)\.png$/);
    if (v2rot) return { action: 'rotating', suffix: v2rot[1] };
    return null;
}

function pegmanSpriteUrlWithSuffix(id, name, suffix) {
    const skin = pegmanSkinFolder(id);
    if (pegmanSkinVersion(id) === 'v2') {
        const action = pegmanV2ActionName(name);
        if (!action) return pegmanSpriteUrlWithSuffix('default', name, suffix);
        if (name === 'rotating') {
            return 'https://maps.gstatic.com/tactile/pegman_v2/' + skin + '/pegman-' + suffix + '.png';
        }
        return 'https://maps.gstatic.com/tactile/pegman_v2/' + skin + '/' + action + '-' + suffix + '.png';
    }
    return 'https://maps.gstatic.com/tactile/pegman_v3/' + skin + '/' + name + '-' + suffix + '.png';
}

function pegmanResolvedIsV2(id, name) {
    return /\/pegman_v2\//.test(pegmanSpriteUrlResolved(id, name));
}

function pegmanSpriteUrl(id, name) {
    return pegmanSpriteUrlWithSuffix(id, name, pegmanAssetSuffix());
}

function pegmanResolveKey(id, name) {
    return pegmanSkinVersion(id) + ':' + pegmanSkinFolder(id) + ':' + name + ':' + pegmanAssetSuffix();
}

function pegmanSpriteUrlResolved(id, name) {
    const key = pegmanResolveKey(id, name);
    if (pegmanResolvedUrl.has(key)) return pegmanResolvedUrl.get(key);
    // Unconverted v2 sheets keep native frame heights and will show multiple
    // pegmen under Maps' v3 background-position steps.
    if (pegmanSkinVersion(id) === 'v2' && name !== 'rotating') {
        return pegmanSpriteUrl('default', name);
    }
    return pegmanSpriteUrl(id, name);
}

function fetchPegmanBlob(url) {
    const fail = () => Promise.reject(new Error('pegman fetch failed'));
    return gmRequest({ url, responseType: 'blob' }).then((res) => {
        if (res.status >= 200 && res.status < 300 && res.response) return res.response;
        return fail();
    }, () => fetch(url).then((r) => r.ok ? r.blob() : Promise.reject()).catch(fail));
}

function loadPegmanImageFromUrl(url) {
    return fetchPegmanBlob(url).then((blob) => new Promise((resolve, reject) => {
        const obj = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(obj);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(obj);
            reject(new Error('pegman image failed'));
        };
        img.src = obj;
    }));
}

function isolatePegmanFrame(img, sx, sy, sw, sh) {
    const tile = document.createElement('canvas');
    tile.width = sw;
    tile.height = sh;
    const tctx = tile.getContext('2d');
    if (!tctx) return null;
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    return tile;
}

function convertV2SpriteToV3(img, action) {
    const srcLayout = PEGMAN_V2_LAYOUT[action];
    const dstLayout = PEGMAN_V3_LAYOUT[action];
    if (!srcLayout || !dstLayout || !img || !img.naturalWidth) return '';
    // Always emit the v3 CSS-pixel sheet. A 2x canvas shown without
    // background-size 75x1350 walks across dangling frames.
    const canvas = document.createElement('canvas');
    canvas.width = dstLayout.fw;
    canvas.height = dstLayout.fh * dstLayout.frames;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.imageSmoothingEnabled = true;
    const srcFw = img.naturalWidth;
    const srcFrames = srcLayout.frames;
    const srcFh = img.naturalHeight / srcFrames;
    const dstFw = dstLayout.fw;
    const dstFh = dstLayout.fh;
    const dstFrames = dstLayout.frames;
    // Keep v2 art at its native CSS size. 2x sheets are 2x pixels, so
    // a 104x72 dangling frame becomes 52x36 inside the 75x75 v3 cell.
    const srcPixelScale = action === 'dangling'
    ? img.naturalHeight / (36 * srcFrames)
    : (img.naturalWidth / (action === 'runway' ? 22 : 52));
    let fit = (1 / srcPixelScale);
    if (action !== 'dangling') {
        fit = Math.min(dstFw / srcFw, dstFh / srcFh);
    } else {
        fit = Math.min(fit, dstFw / srcFw, dstFh / srcFh);
    }
    const dw = srcFw * fit;
    const dh = srcFh * fit;
    const paintFrame = (srcIndex, dstIndex) => {
        const sy = Math.round(srcIndex * srcFh);
        const sh = Math.max(1, Math.round((srcIndex + 1) * srcFh) - sy);
        const tile = isolatePegmanFrame(img, 0, sy, srcFw, sh);
        if (!tile) return;
        const dx = (dstFw - dw) / 2;
        const dy = dstIndex * dstFh + (dstFh - dh) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, dstIndex * dstFh, dstFw, dstFh);
        ctx.clip();
        ctx.drawImage(tile, 0, 0, srcFw, sh, dx, dy, dw, dh);
        ctx.restore();
    };
    for (let i = 0; i < srcFrames; i++) paintFrame(i, i);
    for (let i = srcFrames; i < dstFrames; i++) paintFrame(srcFrames - 1, i);
    return canvas.toDataURL('image/png');
}

function finishPegmanProbe(key, url, cbs) {
    pegmanResolvedUrl.set(key, url);
    pegmanProbePending.delete(key);
    (cbs || []).forEach((fn) => fn(url));
}

function probePegmanAsset(id, name, cb) {
    const key = pegmanResolveKey(id, name);
    if (pegmanResolvedUrl.has(key)) {
        cb(pegmanResolvedUrl.get(key));
        return;
    }
    if (pegmanProbePending.has(key)) {
        pegmanProbePending.get(key).push(cb);
        return;
    }
    pegmanProbePending.set(key, [cb]);
    const cbs = pegmanProbePending.get(key);
    const primary = pegmanSpriteUrl(id, name);
    const fallback = pegmanSpriteUrl('default', name);
    if (pegmanSkinFolder(id) === 'default') {
        finishPegmanProbe(key, primary, cbs);
        return;
    }
    const useV2Convert = pegmanSkinVersion(id) === 'v2' && name !== 'rotating';
    if (!useV2Convert) {
        const img = new Image();
        img.onload = () => finishPegmanProbe(key, primary, cbs);
        img.onerror = () => finishPegmanProbe(key, fallback, cbs);
        img.src = primary;
        return;
    }
    loadPegmanImageFromUrl(primary).then((img) => {
        const converted = convertV2SpriteToV3(img, name);
        finishPegmanProbe(key, converted || fallback, cbs);
    }).catch(() => finishPegmanProbe(key, fallback, cbs));
}

function probePegmanSkinAssets(id, cb) {
    const names = ['runway', 'dangling', 'dropping', 'rotating'];
    let left = names.length;
    const done = () => {
        left -= 1;
        if (left <= 0 && cb) cb();
    };
    names.forEach((name) => probePegmanAsset(id, name, done));
}

function pegmanLabelForId(id) {
    const found = PEGMAN_SKINS.find(s => s.id === id);
    if (found) return found.label;
    return String(id).replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function rememberPegmanCatalog(payload) {
    try {
        const rows = Array.isArray(payload) ? payload[0] : null;
        if (!Array.isArray(rows)) return;
        const ids = [];
        for (const row of rows) {
            const id = row && row[10];
            if (typeof id === 'string' && id && !ids.includes(id)) ids.push(id);
        }
        pegmanCatalogIds = ids;
    } catch (e) {}
}

function listPegmanSkins() {
    const skins = PEGMAN_SKINS.slice();
    for (const id of pegmanCatalogIds) {
        if (!skins.some(s => s.id === id)) skins.push({ id, label: pegmanLabelForId(id) });
    }
    return skins;
}

function bindPegmanPreviewFallbacks(root) {
    if (!root) return;
    root.querySelectorAll('.svt-pegman-preview').forEach((el) => {
        const id = el.closest('[data-pegman-id]')?.dataset?.pegmanId;
        if (!id || id === 'auto') return;
        probePegmanAsset(id, 'runway', (url) => {
            el.style.backgroundImage = 'url("' + url + '")';
            el.style.backgroundSize = '';
            el.style.backgroundPosition = '';
        });
    });
}

function savePegmanStyle(id) {
    CONFIG = { ...CONFIG, PEGMAN_STYLE: id || 'auto' };
    GM_setValue('PANO_DETECTIVE_CONFIG', JSON.stringify(CONFIG));
    applyPegmanStyle();
    updatePegmanBarThumb();
}

function rewritePegmanUrl(value, skin) {
    if (!value || !skin || skin === 'auto') return value;
    return String(value).replace(PEGMAN_SPRITE_URL_RE, (match) => {
        const parsed = parsePegmanSpriteUrl(match);
        if (!parsed) return match;
        const next = pegmanSpriteUrlResolved(skin, parsed.action);
        if (match.startsWith('//')) return next.replace(/^https:/, '');
        if (/^http:\/\//i.test(match)) return next.replace(/^https:/i, 'http:');
        return next;
    });
}

function isOwnPegmanUi(node) {
    return !!(node && node.closest && node.closest('#svt-cov-bar, #svt-pegman-panel, #svt-settings'));
}

function rewritePegmanNode(node, skin) {
    if (!node || node.nodeType !== 1 || !skin || skin === 'auto' || isOwnPegmanUi(node)) return;
    const style = node.style;
    if (style && style.backgroundImage && /pegman_v[23]/.test(style.backgroundImage)) {
        const next = rewritePegmanUrl(style.backgroundImage, skin);
        if (next !== style.backgroundImage) style.backgroundImage = next;
    }
    if (node.tagName === 'IMG' && node.src && /pegman_v[23]/.test(node.src)) {
        const next = rewritePegmanUrl(node.src, skin);
        if (next !== node.src) node.src = next;
    }
}

function rewritePegmanTree(root, skin) {
    if (!root || !skin || skin === 'auto') return;
    rewritePegmanNode(root, skin);
    if (!root.querySelectorAll) return;
    root.querySelectorAll(PEGMAN_PAGE_NODES).forEach(el => rewritePegmanNode(el, skin));
}

function pegmanOverrideCss(skin) {
    const runway = pegmanSpriteUrlResolved(skin, 'runway');
    const dangling = pegmanSpriteUrlResolved(skin, 'dangling');
    const dropping = pegmanSpriteUrlResolved(skin, 'dropping');
    const rotating = pegmanSpriteUrlResolved(skin, 'rotating');
    const rules = [
        PEGMAN_RUNWAY + '{background-image:url("' + runway + '") !important;background-size:28px 120px !important;}',
        PEGMAN_DANGLING + '{background-image:url("' + dangling + '") !important;background-size:75px 1350px !important;background-repeat:no-repeat !important;width:75px !important;height:75px !important;}',
        PEGMAN_DROPPING_WRAP + ' ' + PEGMAN_DANGLING + ',' + PEGMAN_DROPPING_WRAP + ' .OGIvz{background-image:url("' + dropping + '") !important;background-size:75px 375px !important;width:75px !important;height:75px !important;}',
        PEGMAN_ROTATING + '{background-image:url("' + rotating + '") !important;}',
    ];
    if (pegmanResolvedIsV2(skin, 'rotating')) {
        rules.push(
            PEGMAN_ROTATING + '{background-size:49px 832px !important;width:49px !important;height:52px !important;}'
        );
    }
    return rules.join('');
}

function applyPegmanStyle() {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_PEGMAN_STYLE')) {
        document.getElementById('svt-pegman-style')?.remove();
        return;
    }
    const skin = getPegmanStyle();
    let tag = document.getElementById('svt-pegman-style');
    if (skin === 'auto') {
        if (tag) tag.remove();
        return;
    }
    if (!document.documentElement) return;
    if (!tag) {
        tag = document.createElement('style');
        tag.id = 'svt-pegman-style';
        document.documentElement.appendChild(tag);
    }
    const applyCss = () => {
        const css = pegmanOverrideCss(skin);
        if (tag.textContent !== css) tag.textContent = css;
        rewritePegmanTree(document, skin);
        updatePegmanBarThumb();
    };
    probePegmanSkinAssets(skin, applyCss);
    applyCss();
}

function schedulePegmanApply() {
    applyPegmanStyle();
}

function startPegmanObserver() {
    if (pegmanObserver || typeof MutationObserver !== 'function') return;
    pegmanObserver = new MutationObserver(() => schedulePegmanApply());
    const start = () => {
        if (!document.documentElement) return;
        pegmanObserver.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['style', 'src', 'class'],
        });
        applyPegmanStyle();
    };
    if (document.documentElement) start();
    else document.addEventListener('DOMContentLoaded', start, { once: true });
}

function updatePegmanBarThumb(bar) {
    const root = bar || document.getElementById('svt-cov-bar');
    if (!root) return;
    const thumb = root.querySelector('[data-svt-pegman-thumb]');
    if (!thumb) return;
    const skin = getPegmanStyle();
    probePegmanAsset(skin, 'runway', (url) => {
        thumb.style.backgroundImage = 'url("' + url + '")';
        thumb.style.backgroundSize = '';
        thumb.style.backgroundPosition = '';
    });
    const btn = root.querySelector('[data-svt-pegman-btn]');
    if (btn) btn.classList.toggle('is-on', skin !== 'auto');
}

function closePegmanPicker() {
    document.getElementById('svt-pegman-panel')?.remove();
    document.removeEventListener('keydown', onPegmanPickerKeydown, true);
    document.removeEventListener('pointerdown', onPegmanPickerPointerDown, true);
}

function onPegmanPickerPointerDown(e) {
    const panel = document.getElementById('svt-pegman-panel');
    if (!panel || panel.contains(e.target)) return;
    closePegmanPicker();
}

function onPegmanPickerKeydown(e) {
    if (e.key !== 'Escape' || !document.getElementById('svt-pegman-panel')) return;
    e.preventDefault();
    e.stopPropagation();
    closePegmanPicker();
}

function enablePegmanPanelDrag(panel) {
    const head = panel.querySelector('.svt-pegman-head');
    if (!head) return;
    let dragging = false;
    let dx = 0;
    let dy = 0;
    head.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        dragging = true;
        panel.classList.add('is-dragging');
        const rect = panel.getBoundingClientRect();
        dx = e.clientX - rect.left;
        dy = e.clientY - rect.top;
        panel.style.left = `${rect.left}px`;
        panel.style.top = `${rect.top}px`;
        panel.style.bottom = 'auto';
        panel.style.transform = 'none';
        head.setPointerCapture?.(e.pointerId);
        e.preventDefault();
    });
    head.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const left = Math.min(Math.max(8, e.clientX - dx), Math.max(8, window.innerWidth - panel.offsetWidth - 8));
        const top = Math.min(Math.max(8, e.clientY - dy), Math.max(8, window.innerHeight - 48));
        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
    });
    const stop = () => {
        dragging = false;
        panel.classList.remove('is-dragging');
    };
    head.addEventListener('pointerup', stop);
    head.addEventListener('pointercancel', stop);
}

function showPegmanPicker() {
    closePegmanPicker();
    closeCoverageStylePopup();
    const current = getPegmanStyle();
    const panel = document.createElement('div');
    panel.id = 'svt-pegman-panel';
    const skins = listPegmanSkins();
    panel.innerHTML = `
      <div class="svt-pegman-sheet" role="dialog" aria-label="Pegman style">
        <div class="svt-pegman-head">
          <strong>Pegman</strong>
          <button type="button" data-act="close" aria-label="Close">×</button>
        </div>
        <div class="svt-pegman-grid">
          ${skins.map(skin => `
            <button type="button" class="svt-pegman-card${skin.id === current ? ' is-active' : ''}" data-pegman-id="${skin.id}" title="${skin.label}">
              <span class="svt-pegman-preview" style="background-image:url('${pegmanSpriteUrl(skin.id, 'runway')}')"></span>
              <span class="svt-pegman-name">${skin.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    panel.addEventListener('click', (e) => {
        if (e.target.closest('[data-act="close"]')) {
            closePegmanPicker();
            return;
        }
        const card = e.target.closest('[data-pegman-id]');
        if (!card) return;
        savePegmanStyle(card.dataset.pegmanId);
        closePegmanPicker();
    });
    document.body.appendChild(panel);
    enablePegmanPanelDrag(panel);
    placePanelAboveCoverageBar(panel);
    document.addEventListener('keydown', onPegmanPickerKeydown, true);
    document.addEventListener('pointerdown', onPegmanPickerPointerDown, true);
    bindPegmanPreviewFallbacks(panel);
    refreshPegmanCatalog();
    requestAnimationFrame(() => placePanelAboveCoverageBar(panel));
}

function renderPegmanPickerGrid(panel) {
    const grid = panel && panel.querySelector('.svt-pegman-grid');
    if (!grid) return;
    const current = getPegmanStyle();
    grid.innerHTML = listPegmanSkins().map(skin => `
        <button type="button" class="svt-pegman-card${skin.id === current ? ' is-active' : ''}" data-pegman-id="${skin.id}" title="${skin.label}">
          <span class="svt-pegman-preview" style="background-image:url('${pegmanSpriteUrl(skin.id, 'runway')}')"></span>
          <span class="svt-pegman-name">${skin.label}</span>
        </button>
    `).join('');
    bindPegmanPreviewFallbacks(panel);
}

function refreshPegmanCatalog() {
    if (refreshPegmanCatalog.pending) return;
    refreshPegmanCatalog.pending = true;
    const seen = performance.getEntriesByType('resource').map(e => e.name).find(u => u.includes('/maps/preview/pegman'));
    const url = seen || ('/maps/preview/pegman?authuser=0&hl=' + encodeURIComponent(document.documentElement.lang || 'en')
                         + '&pb=!1e1!3s' + encodeURIComponent(new Date().toISOString()) + '!7e81');
    fetch(url, { credentials: 'include' }).then(r => r.text()).then(text => {
        const parsed = JSON.parse(String(text).replace(/^\)\]\}'\n?/, ''));
        rememberPegmanCatalog(parsed);
        renderPegmanPickerGrid(document.getElementById('svt-pegman-panel'));
    }).catch(() => {}).finally(() => {
        refreshPegmanCatalog.pending = false;
    });
}
