const COVERAGE_LEGEND_TOGGLE = 'button[jsaction*="layer.toggleImageryCoverage"]';
const COVERAGE_LEGEND_SWITCHES = 'button[role="switch"], button[role="checkbox"][aria-checked]';
const COVERAGE_LEGEND_CARD = '.EI1DRe';
const MINIMAP_TIP_CARD = '.F5Ufre.GJgihb';
const MINIMAP_LAYER_TOGGLE = 'button[jsaction*="minimap.layerToggle"]';
const MINIMAP_LAYER_TOGGLE_FALLBACK = 'button.QhDnB.MkiBcd[jsaction*="minimap.layerToggle"]';
const MINIMAP_SPLIT = 'button[jsaction*="minimap.split"], button[aria-label="展开"], button[aria-label="最小化"], button[aria-label="Expand"], button[aria-label="Minimize"]';
const MINIMAP_SHOW_IMAGES = 'button[jsaction*="minimap.layerToggle"], button[jsaction*="layer.toggleImageryCoverage"]';
const PEGMAN_BUTTON = '.q2sIQ, button[jsaction*="runway.pegman"]';
const STREETVIEW_CLOSE = 'button[aria-label="Close"], button[aria-label="关闭"], button[jsaction*="close"], button[jsaction*="back"]';

function findImageryLegendSwitch() {
    // Locate the active Street View coverage legend toggle at bottom of 2D Maps
    const direct = document.querySelector(COVERAGE_LEGEND_TOGGLE);
    if (direct) {
        const rect = direct.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) return direct;
    }
    const fallback = document.querySelectorAll(COVERAGE_LEGEND_SWITCHES);
    for (const sw of fallback) {
        const rect = sw.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.top > window.innerHeight * 0.65 && rect.left > window.innerWidth * 0.2 && rect.right < window.innerWidth * 0.85) {
            return sw;
        }
    }
    return null;
}

function minimapCoverageCc(filter) {
    if (filter === 'off') return '!2b0';
    if (filter === 'official') return SV_CC_FILTERS.official;
    if (filter === 'unofficial') return SV_CC_FILTERS.unofficial;
    return '!1m3!1e2!2b1!3e2!1m3!1e10!2b1!3e2!1m3!1e9!2b1!3e2!2b1';
}

function encodeMinimapPb(value) {
    return String(value).replace(/\*/g, '*2A').replace(/!/g, '*21');
}

function minimapCoverageWidth(value, fallback) {
    const n = Number(value);
    if (!isFinite(n) || n <= 0) return String(fallback);
    return String(Math.round(n * 10) / 10);
}

function minimapCoverageStyleParam(cfg) {
    if (!cfg || cfg.enabled === false || cfg.preset === 'Default') return '';
    const core = String(cfg.officialCore || '#1098ad').replace('#', '');
    const halo = String(cfg.officialHalo || '#99e9f2').replace('#', '');
    const coreWidth = minimapCoverageWidth(cfg.officialCoreWidth, 1);
    const haloWidth = minimapCoverageWidth(cfg.officialHaloWidth, 3);
    return 'p.c:#' + core + ',s.e:g.f|p.c:#' + core + '|p.w:' + coreWidth + ',s.e:g.s|p.c:#' + halo + '|p.w:' + haloWidth;
}

function encodeMinimapStyle(style) {
    return style.replace(/#/g, '%23').replace(/\|/g, '%7C').replace(/:/g, '%3A').replace(/,/g, '%2C');
}

function publishMinimapCoverageConfig() {
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const cfg = getCoverageStyleConfig();
    page.__svtMinimapCfg = {
        cc: encodeMinimapPb(minimapCoverageCc(cfg.filter || 'all')),
        style: minimapCoverageStyleParam(cfg),
    };
}

function minimapTilePageHook() {
    if (window.__svtMinimapTileHooked === 6) return;
    window.__svtMinimapTileHooked = 6;
    function encodeStyle(style) {
        return style.replace(/#/g, '%23').replace(/\|/g, '%7C').replace(/:/g, '%3A').replace(/,/g, '%2C');
    }
    function clearStack(el) {
        if (!el) return;
        el.style.backgroundImage = '';
        el.style.backgroundRepeat = '';
        el.style.backgroundSize = '';
        const extra = el.nextElementSibling;
        if (extra && extra.classList && extra.classList.contains('svt-cov-labels') && extra.parentNode) {
            extra.parentNode.removeChild(extra);
        }
        delete el.dataset.svtLabels;
        delete el.dataset.svtOrig;
    }
    function templateUrls(url, cfg) {
        const coord = url.match(/!1i(\d+)!2i(\d+)!3i(\d+)/);
        if (!coord) return null;
        const loc = url.match(/!2s([^!]+)!3s([^!]+)!5e/);
        const lang = loc ? loc[1] : 'en';
        const region = loc ? loc[2] : 'US';
        const size = (url.match(/!4i(\d+)/) || [0, '128'])[1];
        const tile = '!1m5!1m4!1i' + coord[1] + '!2i' + coord[2] + '!3i' + coord[3] + '!4i' + size;
        const basemap = '!12m4!1e68!2m2!1sset!2sRoadmap!12m3!1e37!2m1!1ssmartmaps!12m4!1e26!2m2!1sstyles!2s';
        return {
            base: 'https://maps.googleapis.com/maps/vt?pb=' + tile + '!2m2!1e0!2sm!3m17!2s' + lang + '!3s' + region
            + '!5e1105' + basemap + encodeStyle('s.e:l|p.v:off,s.t:1|s.e:g.s|p.v:off') + '!5m1!5f1',
            labels: 'https://maps.googleapis.com/maps/vt?pb=' + tile + '!2m2!1e0!2sm!3m17!2s' + lang + '!3s' + region
            + '!5e1105' + basemap + encodeStyle('s.e:g|p.v:off,s.t:1|s.e:g.s|p.v:on,s.e:l|p.v:on') + '!5m1!5f1',
            coverage: 'https://maps.googleapis.com/maps/vt?pb=' + tile
            + '!2m8!1e2!2ssvv!4m2!1scc!2s' + cfg.cc + '!4m2!1ssvl!2s*212b1!3m16!2s' + lang + '!3s' + region
            + basemap + encodeStyle(cfg.style) + '!5m1!5f1',
        };
    }
    function stackUrls(url, cfg) {
        if (url.indexOf('2ssvv') < 0 || url.indexOf('2sRoadmap') < 0 || !cfg.style) return null;
        if (url.indexOf('!4i') >= 0) return templateUrls(url, cfg);
        const cut = url.indexOf('!4e0');
        if (cut < 0) return null;
        const head = url.slice(0, cut);
        const tail = url.slice(cut);
        const svvRe = /!2m\d+!1e2!2ssvv!4m2!1scc!2s[^!]*!4m2!1ssvl!2s[^!]*/;
        if (!svvRe.test(head)) return null;
        const roadmapStyle = '!12m4!1e68!2m2!1sset!2sRoadmap';
        const baseHead = head.replace(svvRe, '').replace(/!3m(\d+)!/, function(_, n) {
            return '!3m' + (Number(n) + 2) + '!';
        });
        let cov = head.replace(/!2m3!1e0!2sm!3i\d+/, '').replace(/!2m2!1e0!2sm(?=!)/, '');
        cov = cov.replace(svvRe, '!2m8!1e2!2ssvv!4m2!1scc!2s' + cfg.cc + '!4m2!1ssvl!2s*211b0*212b1');
        const hadSet = cov.indexOf(roadmapStyle) >= 0;
        cov = cov.replace(roadmapStyle, '');
        cov = cov.replace(/!3m(\d+)!/, function(_, n) {
            return '!3m' + (Number(n) - (hadSet ? 5 : 0) + 7) + '!';
        });
        return {
            base: baseHead + '!12m1!1e3' + tail,
            labels: baseHead + '!12m1!1e15' + tail,
            coverage: cov + '!12m1!1e68!12m4!1e26!2m2!1sstyles!2s' + encodeStyle(cfg.style) + tail,
        };
    }
    function paint(el, url) {
        const cfg = window.__svtMinimapCfg;
        if (!cfg || typeof url !== 'string' || !el) return url;
        if (el.dataset.svtLabels && url === el.dataset.svtLabels) return url;
        if (!cfg.style || url.indexOf('2sRoadmap') < 0) {
            if (url.indexOf('2ssvv') < 0 || !cfg.style) clearStack(el);
            if (cfg.cc && url.indexOf('2ssvv') >= 0 && url.indexOf('2sRoadmap') >= 0 && url.indexOf('1sstyles') < 0) {
                return url.replace(/!4m2!1scc!2s[^!]*/, '!4m2!1scc!2s' + cfg.cc);
            }
            return url;
        }
        const parts = stackUrls(url, cfg);
        if (!parts) return url;
        el.dataset.svtOrig = url;
        el.dataset.svtLabels = parts.labels;
        el.style.backgroundImage = 'url("' + parts.coverage + '"),url("' + parts.base + '")';
        el.style.backgroundRepeat = 'no-repeat';
        el.style.backgroundSize = '100% 100%';
        return parts.labels;
    }
    const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    const origSet = desc && desc.set;
    if (origSet) {
        Object.defineProperty(HTMLImageElement.prototype, 'src', {
            configurable: true,
            enumerable: desc.enumerable,
            get: desc.get,
            set(value) {
                let next = value;
                try { next = paint(this, String(value)); } catch (e) {}
                return origSet.call(this, next);
            },
        });
    }
    const origAttr = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function(name, value) {
        if (String(name).toLowerCase() === 'src' && this instanceof HTMLImageElement) {
            try { value = paint(this, String(value)); } catch (e) {}
        }
        return origAttr.call(this, name, value);
    };
}

function installMinimapCoverageTileHook() {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_MINIMAP_COVERAGE')) return false;
    publishMinimapCoverageConfig();
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    if (page.__svtMinimapTileHooked === 6) return true;
    try {
        injectPageScript('(' + minimapTilePageHook.toString() + ')();');
    } catch (e) {}
    return !!page.__svtMinimapTileHooked;
}

function minimapTemplateUrls(url, style, cc) {
    const coord = url.match(/!1i(\d+)!2i(\d+)!3i(\d+)/);
    if (!coord) return null;
    const loc = url.match(/!2s([^!]+)!3s([^!]+)!5e/);
    const lang = loc ? loc[1] : 'en';
    const region = loc ? loc[2] : 'US';
    const size = (url.match(/!4i(\d+)/) || [0, '128'])[1];
    const tile = '!1m5!1m4!1i' + coord[1] + '!2i' + coord[2] + '!3i' + coord[3] + '!4i' + size;
    const basemap = '!12m4!1e68!2m2!1sset!2sRoadmap!12m3!1e37!2m1!1ssmartmaps!12m4!1e26!2m2!1sstyles!2s';
    return {
        base: 'https://maps.googleapis.com/maps/vt?pb=' + tile + '!2m2!1e0!2sm!3m17!2s' + lang + '!3s' + region
        + '!5e1105' + basemap + encodeMinimapStyle('s.e:l|p.v:off,s.t:1|s.e:g.s|p.v:off') + '!5m1!5f1',
        labels: 'https://maps.googleapis.com/maps/vt?pb=' + tile + '!2m2!1e0!2sm!3m17!2s' + lang + '!3s' + region
        + '!5e1105' + basemap + encodeMinimapStyle('s.e:g|p.v:off,s.t:1|s.e:g.s|p.v:on,s.e:l|p.v:on') + '!5m1!5f1',
        coverage: 'https://maps.googleapis.com/maps/vt?pb=' + tile
        + '!2m8!1e2!2ssvv!4m2!1scc!2s' + cc + '!4m2!1ssvl!2s*212b1!3m16!2s' + lang + '!3s' + region
        + basemap + encodeMinimapStyle(style) + '!5m1!5f1',
    };
}

function minimapStackUrls(url) {
    const cfg = getCoverageStyleConfig();
    const style = minimapCoverageStyleParam(cfg);
    if (!style || url.indexOf('2ssvv') < 0 || url.indexOf('2sRoadmap') < 0) return null;
    if (url.indexOf('!4i') >= 0) {
        return minimapTemplateUrls(url, style, encodeMinimapPb(minimapCoverageCc(cfg.filter || 'all')));
    }
    const cut = url.indexOf('!4e0');
    if (cut < 0) return null;
    const head = url.slice(0, cut);
    const tail = url.slice(cut);
    const svvRe = /!2m\d+!1e2!2ssvv!4m2!1scc!2s[^!]*!4m2!1ssvl!2s[^!]*/;
    if (!svvRe.test(head)) return null;
    const roadmapStyle = '!12m4!1e68!2m2!1sset!2sRoadmap';
    const cc = encodeMinimapPb(minimapCoverageCc(cfg.filter || 'all'));
    const baseHead = head.replace(svvRe, '').replace(/!3m(\d+)!/, (_, n) => '!3m' + (Number(n) + 2) + '!');
    let cov = head.replace(/!2m3!1e0!2sm!3i\d+/, '').replace(/!2m2!1e0!2sm(?=!)/, '');
    cov = cov.replace(svvRe, '!2m8!1e2!2ssvv!4m2!1scc!2s' + cc + '!4m2!1ssvl!2s*211b0*212b1');
    const hadSet = cov.indexOf(roadmapStyle) >= 0;
    cov = cov.replace(roadmapStyle, '');
    cov = cov.replace(/!3m(\d+)!/, (_, n) => '!3m' + (Number(n) - (hadSet ? 5 : 0) + 7) + '!');
    return {
        base: baseHead + '!12m1!1e3' + tail,
        labels: baseHead + '!12m1!1e15' + tail,
        coverage: cov + '!12m1!1e68!12m4!1e26!2m2!1sstyles!2s' + encodeMinimapStyle(style) + tail,
    };
}

function refreshMinimapCoverageTiles() {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_MINIMAP_COVERAGE')) return;
    installMinimapCoverageTileHook();
    document.querySelectorAll('img.svt-cov-labels').forEach((node) => {
        if (node.parentNode) node.parentNode.removeChild(node);
    });
    const style = minimapCoverageStyleParam(getCoverageStyleConfig());
    document.querySelectorAll(style ? 'img' : 'img[data-svt-orig]').forEach((img) => {
        const orig = img.dataset.svtOrig || '';
        const src = img.currentSrc || img.src || '';
        const composite = orig.indexOf('2ssvv') >= 0 && orig.indexOf('2sRoadmap') >= 0
        ? orig
        : (src.indexOf('2ssvv') >= 0 && src.indexOf('2sRoadmap') >= 0 ? src : '');
        if (!style) {
            if (!orig) return;
            img.style.backgroundImage = '';
            img.style.backgroundRepeat = '';
            img.style.backgroundSize = '';
            delete img.dataset.svtLabels;
            delete img.dataset.svtOrig;
            if (img.src !== orig) img.src = orig;
            return;
        }
        if (!composite) return;
        const parts = minimapStackUrls(composite);
        if (!parts) return;
        img.dataset.svtOrig = composite;
        img.dataset.svtLabels = parts.labels;
        img.style.backgroundImage = 'url("' + parts.coverage + '"),url("' + parts.base + '")';
        img.style.backgroundRepeat = 'no-repeat';
        img.style.backgroundSize = '100% 100%';
        if (img.src !== parts.labels) img.src = parts.labels;
    });
}

function refreshStreetViewCoverageLayer() {
    const sw = findImageryLegendSwitch();
    if (!sw) return false;
    const isOn = sw.getAttribute('aria-checked') === 'true';
    if (!isOn) return false;
    // Toggle off -> wait until aria-checked flips to false -> toggle back on so Maps re-runs Pzb
    sw.click();
    let tries = 0;
    const waitOff = setInterval(() => {
        tries++;
        const cur = findImageryLegendSwitch();
        if (!cur || tries > 15) {
            clearInterval(waitOff);
            return;
        }
        if (cur.getAttribute('aria-checked') === 'false') {
            clearInterval(waitOff);
            setTimeout(() => {
                const sw2 = findImageryLegendSwitch();
                if (sw2 && sw2.getAttribute('aria-checked') !== 'true') sw2.click();
            }, 60);
        }
    }, 50);
    return true;
}

function updateCoverageBarState() {
    const bar = document.getElementById('svt-cov-bar');
    if (!bar) return;
    const cfg = getCoverageStyleConfig();
    const filterOn = typeof coreServiceOn !== 'function' || coreServiceOn('CORE_COVERAGE_FILTER');
    const styleOn = typeof coreServiceOn !== 'function' || coreServiceOn('CORE_COVERAGE_STYLE');
    bar.querySelectorAll('[data-svt-filter]').forEach(btn => {
        btn.style.display = filterOn ? '' : 'none';
        btn.classList.toggle('is-active', btn.dataset.svtFilter === cfg.filter);
    });
    const styleBtn = bar.querySelector('[data-svt-style-btn]');
    if (styleBtn) {
        styleBtn.style.display = styleOn ? '' : 'none';
        styleBtn.classList.toggle('is-on', !!cfg.enabled);
    }
    updatePegmanBarThumb(bar);
}

function findStreetViewMinimapTipCard() {
    // Expanded Street View minimap tip: "街景 / 沿途照片 / 360..." (.F5Ufre.GJgihb).
    const tip = document.querySelector(MINIMAP_TIP_CARD);
    if (!tip) return null;
    const rect = tip.getBoundingClientRect();
    if (rect.width < 80 || rect.height < 20 || rect.bottom < window.innerHeight * 0.4) return null;
    return tip;
}

function findMinimapShowImagesToggle(tip) {
    const root = tip || document;
    return root.querySelector?.(MINIMAP_LAYER_TOGGLE)
    || document.querySelector(MINIMAP_TIP_CARD + ' ' + MINIMAP_LAYER_TOGGLE)
    || document.querySelector(MINIMAP_LAYER_TOGGLE_FALLBACK);
}

function isShowImagesToggleOn(toggle) {
    if (!toggle) return false;
    return toggle.getAttribute('aria-checked') === 'true';
}

function findCoverageLegendCard() {
    // Prefer expanded Street View minimap tip so the bar stays usable in split view.
    const tip = findStreetViewMinimapTipCard();
    if (tip) return tip;
    // Pegman turns on the bottom imagery legend (.EI1DRe). That card is the anchor.
    // Do not use streetViewOpen() here: the 2D map canvas lives in .D21QYe / .UL7Qtf
    // even when no panorama is open, so that check hides the bar on the consumer map.
    if (extractParams(location.href)?.panoId) return null;
    const cards = document.querySelectorAll(COVERAGE_LEGEND_CARD);
    for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if (rect.width > 80 && rect.height > 24 && rect.top > window.innerHeight * 0.45) return card;
    }
    const sw = findImageryLegendSwitch();
    if (!sw) return null;
    let node = sw.parentElement;
    for (let i = 0; i < 6 && node && node !== document.body; i++) {
        const rect = node.getBoundingClientRect();
        if (rect.width > 180 && rect.height > 40 && rect.height < 200 && rect.top > window.innerHeight * 0.45) {
            return node;
        }
        node = node.parentElement;
    }
    return null;
}

function ensureCoverageBar() {
    let bar = document.getElementById('svt-cov-bar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'svt-cov-bar';
    bar.innerHTML = `
      <button type="button" data-svt-filter="all" title="Show all Street View coverage">All</button>
      <button type="button" data-svt-filter="official" title="Official Google Street View only">Official</button>
      <button type="button" data-svt-filter="unofficial" title="Unofficial coverage only">Unofficial</button>
      <button type="button" data-svt-filter="off" title="Hide coverage lines">Off</button>
      <span class="svt-cov-sep"></span>
      <button type="button" data-svt-style-btn title="Customize native mapcore coverage colors & widths">🎨 Style</button>
      <span class="svt-cov-sep"></span>
      <button type="button" data-svt-pegman-btn title="Change default Pegman">
        <span class="svt-pegman-thumb" data-svt-pegman-thumb></span>
        <span>Pegman</span>
      </button>
    `;
    bar.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.dataset.svtFilter) {
            const nextFilter = btn.dataset.svtFilter;
            const cfg = getCoverageStyleConfig();
            if (cfg.filter === nextFilter) return;
            saveCoverageStyleConfig({ ...cfg, filter: nextFilter });
            tryInstallCoverageLayerFilterHook();
            installCoverageStyleWorkerHook();
            refreshStreetViewCoverageLayer();
            refreshMinimapCoverageTiles();
        } else if (btn.hasAttribute('data-svt-style-btn')) {
            showCoverageStylePopup();
        } else if (btn.hasAttribute('data-svt-pegman-btn')) {
            showPegmanPicker();
        }
    });
    document.body.appendChild(bar);
    return bar;
}

function syncCoverageBarVisibility() {
    const card = findCoverageLegendCard();
    const bar = card ? ensureCoverageBar() : document.getElementById('svt-cov-bar');
    if (!card || !bar) {
        if (bar) bar.style.display = 'none';
        return;
    }
    // Follow native "Show images" toggle on the Street View tip card.
    const tip = findStreetViewMinimapTipCard();
    if (tip) {
        const toggle = findMinimapShowImagesToggle(tip);
        if (!isShowImagesToggleOn(toggle)) {
            bar.style.display = 'none';
            return;
        }
    } else {
        const sw = findImageryLegendSwitch();
        if (sw && sw.getAttribute('aria-checked') === 'false') {
            bar.style.display = 'none';
            return;
        }
    }
    const rect = card.getBoundingClientRect();
    bar.style.display = 'flex';
    bar.style.left = `${Math.round(rect.left + rect.width / 2)}px`;
    bar.style.bottom = `${Math.max(8, Math.round(window.innerHeight - rect.top + 8))}px`;
    updateCoverageBarState();
}

document.addEventListener('click', (e) => {
    const peg = e.target.closest?.(PEGMAN_BUTTON);
    const split = e.target.closest?.(MINIMAP_SPLIT);
    const showImages = e.target.closest?.(MINIMAP_SHOW_IMAGES);
    const closeSv = e.target.closest?.(STREETVIEW_CLOSE);
    if (!peg && !split && !showImages && !closeSv) return;
    // Legend / minimap tip card is inserted shortly after Pegman or split expand.
    setTimeout(syncCoverageBarVisibility, 120);
    setTimeout(syncCoverageBarVisibility, 450);
    setTimeout(syncCoverageBarVisibility, 900);
    if (split || closeSv) {
        setTimeout(syncMinimapMeasureLifecycle, 120);
        setTimeout(syncMinimapMeasureLifecycle, 450);
        setTimeout(syncMinimapMeasureLifecycle, 900);
    }
}, true);
