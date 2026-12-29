function cloneKeybind(bind, fallback) {
    const src = bind && typeof bind === 'object' ? bind : fallback;
    return {
        enabled: src.enabled !== false,
        key: String(src.key || fallback.key).toLowerCase(),
        shift: !!src.shift,
        ctrl: !!src.ctrl,
        alt: !!src.alt,
        meta: !!src.meta,
        shiftOrMeta: !!src.shiftOrMeta,
        shiftOptional: !!src.shiftOptional,
    };
}

function mergeKeybinds(saved) {
    const next = {};
    KEYBIND_ACTIONS.forEach((action) => {
        next[action.id] = cloneKeybind(saved && saved[action.id], DEFAULT_CONFIG.KEYBINDS[action.id]);
    });
    return next;
}

function formatKeybind(bind) {
    if (!bind) return 'Unset';
    const parts = [];
    if (bind.shiftOrMeta) parts.push('Shift or Meta');
    else {
        if (bind.ctrl) parts.push('Ctrl');
        if (bind.alt) parts.push('Alt');
        if (bind.shift) parts.push('Shift');
        if (bind.meta) parts.push('Meta');
    }
    const rawKey = String(bind.key || '');
    const key = rawKey.length === 1 ? rawKey.toUpperCase() : (rawKey ? rawKey.charAt(0).toUpperCase() + rawKey.slice(1) : '');
    parts.push(key || 'Unset');
    return parts.join(' + ');
}

function keybindFromEvent(e) {
    return {
        enabled: true,
        key: String(e.key || '').toLowerCase(),
        shift: !!e.shiftKey,
        ctrl: !!e.ctrlKey,
        alt: !!e.altKey,
        meta: !!e.metaKey,
        shiftOrMeta: false,
        shiftOptional: false,
    };
}

function matchKeybind(e, bind) {
    if (!bind || bind.enabled === false) return false;
    if (String(e.key || '').toLowerCase() !== String(bind.key || '').toLowerCase()) return false;
    if (!!e.ctrlKey !== !!bind.ctrl || !!e.altKey !== !!bind.alt) return false;
    if (bind.shiftOrMeta) return !!e.shiftKey || !!e.metaKey;
    if (!!e.metaKey !== !!bind.meta) return false;
    if (bind.shiftOptional) return true;
    return !!e.shiftKey === !!bind.shift;
}

function fillSettingsKeybinds(root, cfg) {
    const binds = mergeKeybinds(cfg && cfg.KEYBINDS);
    KEYBIND_ACTIONS.forEach((action) => {
        const bind = binds[action.id];
        const btn = root.querySelector('[data-bind="' + action.id + '"]');
        const toggle = root.querySelector('#svt-set-bind-' + action.id);
        if (btn) {
            btn.dataset.keybind = JSON.stringify(bind);
            btn.textContent = formatKeybind(bind);
            btn.classList.remove('is-listening');
        }
        if (toggle) toggle.checked = bind.enabled !== false;
    });
}

function readSettingsKeybinds(root) {
    const next = {};
    KEYBIND_ACTIONS.forEach((action) => {
        const btn = root.querySelector('[data-bind="' + action.id + '"]');
        const toggle = root.querySelector('#svt-set-bind-' + action.id);
        let bind = cloneKeybind(null, DEFAULT_CONFIG.KEYBINDS[action.id]);
        try {
            bind = cloneKeybind(JSON.parse(btn?.dataset.keybind || 'null'), DEFAULT_CONFIG.KEYBINDS[action.id]);
        } catch (e) {}
        bind.enabled = !!(toggle && toggle.checked);
        next[action.id] = bind;
    });
    return next;
}

const SETTINGS_SECTION_IDS = new Set([
    'core', 'chronograph', 'measure', 'data', 'animation', 'overlay', 'coverage', 'history', 'integration', 'keybinds', 'about',
]);

function readSettingsSection() {
    const saved = String(GM_getValue('SVT_SET_SECTION', 'core') || 'core');
    return SETTINGS_SECTION_IDS.has(saved) ? saved : 'core';
}

function persistSettingsSection(root) {
    if (!root) return;
    const section = root.querySelector('[data-section].is-active')?.dataset.section;
    if (section && SETTINGS_SECTION_IDS.has(section)) GM_setValue('SVT_SET_SECTION', section);
}

function closeSettingsPanel() {
    const root = document.getElementById('svt-settings');
    if (!root || root.classList.contains('is-leaving')) return;
    persistSettingsSection(root);
    root.classList.add('is-leaving');
    root.classList.remove('is-open');
    if (historyDownloadJob.running) {
        renderHistoryProgress(historyDownloadJob.done, historyDownloadJob.total, 'Downloading');
    }
    const finish = () => {
        if (!root.isConnected) return;
        persistHistoryState();
        if (typeof teardownHistoryPane === 'function') teardownHistoryPane(root);
        stopSettingsPegman(root);
        root.__svtSnailCleanup?.();
        if (typeof root.__svtDragCleanup === 'function') root.__svtDragCleanup();
        if (typeof root.__svtResizeCleanup === 'function') root.__svtResizeCleanup();
        if (root.__svtSelectDoc) {
            document.removeEventListener('pointerdown', root.__svtSelectDoc, true);
            root.__svtSelectDoc = null;
        }
        persistSettingsPanelSize(root);
        root.querySelectorAll('.svt-set-options').forEach((list) => list.remove());
        root.remove();
        document.removeEventListener('keydown', onSettingsPanelKey, true);
    };
    const shell = root.querySelector('.svt-set-shell');
    shell?.addEventListener('animationend', (e) => {
        if (e.target === shell) finish();
    }, { once: true });
    setTimeout(finish, 560);
}

function onSettingsPanelKey(e) {
    const root = document.getElementById('svt-settings');
    if (!root) return;
    if (root.__svtBindCapture) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.key === 'Escape') {
            root.__svtBindCapture = null;
            fillSettingsKeybinds(root, { KEYBINDS: readSettingsKeybinds(root) });
            return;
        }
        if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
        const action = root.__svtBindCapture;
        const btn = root.querySelector('[data-bind="' + action + '"]');
        const bind = keybindFromEvent(e);
        const toggle = root.querySelector('#svt-set-bind-' + action);
        bind.enabled = !!(toggle && toggle.checked);
        if (btn) {
            btn.dataset.keybind = JSON.stringify(bind);
            btn.textContent = formatKeybind(bind);
            btn.classList.remove('is-listening');
        }
        root.__svtBindCapture = null;
        return;
    }
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    closeSettingsPanel();
}

function fillSettingsForm(root, cfg) {
    const set = (id, value) => {
        const el = root.querySelector('#' + id);
        if (el) el.value = value;
    };
    const setCheck = (id, on) => {
        const el = root.querySelector('#' + id);
        if (el) el.checked = !!on;
    };
    set('svt-set-date', cfg.DATE_FORMAT);
    set('svt-set-time', cfg.TIME_FORMAT);
    set('svt-set-accuracy', cfg.ACCURACY);
    set('svt-set-radius', cfg.SEARCH_RADIUS);
    set('svt-set-units', cfg.LENGTH_UNITS);
    set('svt-set-api', cfg.MAP_MAKING_API_KEY);
    set('svt-set-recent', cfg.NUMBER_OF_RECENT_MAPS);
    set('svt-set-nearby', String(cfg.NEARBY_CHECK));
    set('svt-set-coverage', cfg.COVERAGE_PREFERENCE);
    setCheck('svt-set-fullcheck', cfg.FULL_CHECK);
    setCheck('svt-set-osm', cfg.OSM_ADDRESS);
    setCheck('svt-set-labels', cfg.ROAD_NAME_LABELS_VISIBILITY);
    setCheck('svt-set-labels-3d', cfg.ROAD_NAME_LABELS_3D_VISIBILITY);
    setCheck('svt-set-poi', cfg.POI_VISIBILITY);
    setCheck('svt-set-ground-arrow', cfg.GROUND_ARROW_VISIBILITY !== false);
    setCheck('svt-set-ground-cross', cfg.GROUND_CROSS_VISIBILITY !== false);
    setCheck('svt-set-pointer-box', cfg.GEOMETRY_CURSOR_VISIBILITY !== false);
    setCheck('svt-set-titlecard', cfg.TITLECARD_VISIBILITY !== false);
    setCheck('svt-set-compass', cfg.COMPASS_VISIBILITY !== false);
    setCheck('svt-set-minimap', cfg.MINIMAP_VISIBILITY !== false);
    setCheck('svt-set-search-bar', cfg.SEARCH_BAR_VISIBILITY !== false);
    setCheck('svt-set-copyright', cfg.COPYRIGHT_BAR_VISIBILITY !== false);
    setCheck('svt-set-zoom-control', cfg.ZOOM_CONTROL_VISIBILITY !== false);
    setCheck('svt-set-top-bar', cfg.TOP_BAR_VISIBILITY !== false);
    setCheck('svt-set-google-logo', cfg.GOOGLE_LOGO_VISIBILITY !== false);
    setCheck('svt-set-imagery', cfg.IMAGERY_BAR_VISIBILITY !== false);
    setCheck('svt-set-unofficial', cfg.UNOFFICIAL_COVERAGE);
    set('svt-set-filter', (cfg.COVERAGE_STYLE && cfg.COVERAGE_STYLE.filter) || 'all');
    set('svt-set-pegman', cfg.PEGMAN_STYLE || 'auto');
    set('svt-set-hist-max', cfg.HISTORY_MAX);
    set('svt-set-hist-age', String(cfg.HISTORY_MAX_AGE_DAYS));
    set('svt-set-peg-rotate', String(cfg.PEGMAN_ROTATE_SPEED));
    set('svt-set-peg-dangle', String(cfg.PEGMAN_DANGLE_SPEED));
    set('svt-set-peg-drop', String(cfg.PEGMAN_DROP_SPEED));
    set('svt-set-snail-speed', String(cfg.SNAIL_SPEED));
    setCheck('svt-set-snail-keep', cfg.SNAIL_KEEP_POSITION !== false);
    set('svt-set-meta-field', cfg.COPY_META_FIELD || DEFAULT_CONFIG.COPY_META_FIELD);
    setCheck('svt-set-core-filter', cfg.CORE_COVERAGE_FILTER !== false);
    setCheck('svt-set-core-style', cfg.CORE_COVERAGE_STYLE !== false);
    setCheck('svt-set-core-history', cfg.CORE_AUTO_HISTORY !== false);
    setCheck('svt-set-core-realtime', cfg.CORE_REALTIME_EXACT_TIME === true);
    setCheck('svt-set-core-minimap-zoom', cfg.CORE_MINIMAP_ZOOM !== false);
    setCheck('svt-set-core-minimap-cov', cfg.CORE_MINIMAP_COVERAGE !== false);
    setCheck('svt-set-core-measure', cfg.CORE_MINIMAP_MEASURE !== false);
    setCheck('svt-set-core-pegman', cfg.CORE_PEGMAN_STYLE !== false);
    setCheck('svt-set-core-overlay', cfg.CORE_STREETVIEW_OVERLAY !== false);
    setCheck('svt-set-core-compare', cfg.CORE_COMPARE !== false);
    setCheck('svt-set-core-altitude', cfg.CORE_ALTITUDE !== false);
    setCheck('svt-set-core-mma', cfg.CORE_MMA_PREFETCH !== false);
    const api = root.querySelector('#svt-set-api');
    if (api) api.type = cfg.MAP_MAKING_API_KEY === 'PASTE_YOUR_KEY_HERE' ? 'text' : 'password';
    fillSettingsKeybinds(root, cfg);
}

function readSettingsForm(root) {
    const val = (id) => root.querySelector('#' + id).value;
    const checked = (id) => root.querySelector('#' + id).checked;
    const accuracy = parseInt(val('svt-set-accuracy'), 10);
    const radius = parseInt(val('svt-set-radius'), 10);
    const recentMaps = parseInt(val('svt-set-recent'), 10);
    const error = root.querySelector('.svt-set-error');
    const jump = (section) => {
        root.querySelectorAll('[data-section]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.section === section));
        root.querySelectorAll('[data-pane]').forEach((pane) => pane.classList.toggle('is-active', pane.dataset.pane === section));
    };
    if (isNaN(accuracy) || accuracy <= 0 || !Number.isInteger(accuracy)) {
        jump('chronograph');
        error.textContent = 'Accuracy must be a positive integer.';
        return null;
    }
    const histMax = parseInt(val('svt-set-hist-max'), 10);
    if (isNaN(histMax) || histMax < 10 || histMax > 5000 || !Number.isInteger(histMax)) {
        jump('data');
        error.textContent = 'History max locations must be an integer between 10 and 5000.';
        return null;
    }
    if (isNaN(recentMaps) || recentMaps <= 0 || recentMaps > 10 || !Number.isInteger(recentMaps)) {
        jump('integration');
        error.textContent = 'Recent Maps to Show must be an integer between 1 and 10.';
        return null;
    }
    const keybinds = readSettingsKeybinds(root);
    const seen = new Map();
    for (const action of KEYBIND_ACTIONS) {
        const bind = keybinds[action.id];
        if (!bind.enabled) continue;
        const stamp = [bind.key, bind.shift ? 1 : 0, bind.ctrl ? 1 : 0, bind.alt ? 1 : 0, bind.meta ? 1 : 0, bind.shiftOrMeta ? 1 : 0].join(':');
        if (seen.has(stamp)) {
            jump('keybinds');
            error.textContent = 'Each enabled shortcut must use a unique key combination.';
            return null;
        }
        seen.set(stamp, action.id);
    }
    error.textContent = '';
    return {
        DATE_FORMAT: parseInt(val('svt-set-date'), 10),
        TIME_FORMAT: parseInt(val('svt-set-time'), 10),
        ACCURACY: accuracy,
        SEARCH_RADIUS: Number.isFinite(radius) ? radius : CONFIG.SEARCH_RADIUS,
        LENGTH_UNITS: val('svt-set-units'),
        MAP_MAKING_API_KEY: val('svt-set-api').trim(),
        NUMBER_OF_RECENT_MAPS: recentMaps,
        FULL_CHECK: checked('svt-set-fullcheck'),
        NEARBY_CHECK: Number(val('svt-set-nearby')),
        ROAD_NAME_LABELS_VISIBILITY: checked('svt-set-labels'),
        ROAD_NAME_LABELS_3D_VISIBILITY: checked('svt-set-labels-3d'),
        POI_VISIBILITY: checked('svt-set-poi'),
        GROUND_ARROW_VISIBILITY: checked('svt-set-ground-arrow'),
        GROUND_CROSS_VISIBILITY: checked('svt-set-ground-cross'),
        GEOMETRY_CURSOR_VISIBILITY: checked('svt-set-pointer-box'),
        TITLECARD_VISIBILITY: checked('svt-set-titlecard'),
        COMPASS_VISIBILITY: checked('svt-set-compass'),
        MINIMAP_VISIBILITY: checked('svt-set-minimap'),
        SEARCH_BAR_VISIBILITY: checked('svt-set-search-bar'),
        COPYRIGHT_BAR_VISIBILITY: checked('svt-set-copyright'),
        ZOOM_CONTROL_VISIBILITY: checked('svt-set-zoom-control'),
        TOP_BAR_VISIBILITY: checked('svt-set-top-bar'),
        GOOGLE_LOGO_VISIBILITY: checked('svt-set-google-logo'),
        IMAGERY_BAR_VISIBILITY: checked('svt-set-imagery'),
        UNOFFICIAL_COVERAGE: checked('svt-set-unofficial'),
        COVERAGE_PREFERENCE: Number(val('svt-set-coverage')),
        OSM_ADDRESS: checked('svt-set-osm'),
        COVERAGE_STYLE: { ...DEFAULT_COVERAGE_STYLE, ...(CONFIG.COVERAGE_STYLE || {}), filter: val('svt-set-filter') },
        PEGMAN_STYLE: val('svt-set-pegman') || 'auto',
        HISTORY_MAX: histMax,
        HISTORY_MAX_AGE_DAYS: Number(val('svt-set-hist-age')),
        PEGMAN_ROTATE_SPEED: Number(val('svt-set-peg-rotate')),
        PEGMAN_DANGLE_SPEED: Number(val('svt-set-peg-dangle')),
        PEGMAN_DROP_SPEED: Number(val('svt-set-peg-drop')),
        SNAIL_SPEED: Number(val('svt-set-snail-speed')),
        SNAIL_KEEP_POSITION: checked('svt-set-snail-keep'),
        COPY_META_FIELD: val('svt-set-meta-field') || DEFAULT_CONFIG.COPY_META_FIELD,
        CORE_COVERAGE_FILTER: checked('svt-set-core-filter'),
        CORE_COVERAGE_STYLE: checked('svt-set-core-style'),
        CORE_AUTO_HISTORY: checked('svt-set-core-history'),
        CORE_REALTIME_EXACT_TIME: checked('svt-set-core-realtime'),
        CORE_MINIMAP_ZOOM: checked('svt-set-core-minimap-zoom'),
        CORE_MINIMAP_COVERAGE: checked('svt-set-core-minimap-cov'),
        CORE_MINIMAP_MEASURE: checked('svt-set-core-measure'),
        CORE_PEGMAN_STYLE: checked('svt-set-core-pegman'),
        CORE_STREETVIEW_OVERLAY: checked('svt-set-core-overlay'),
        CORE_COMPARE: checked('svt-set-core-compare'),
        CORE_ALTITUDE: checked('svt-set-core-altitude'),
        CORE_MMA_PREFETCH: checked('svt-set-core-mma'),
        KEYBINDS: keybinds,
    };
}

function enhanceSettingsSelects(root) {
    root.querySelectorAll('select:not([data-svt-custom]):not(#svt-hist-period)').forEach((select) => {
        select.dataset.svtCustom = '1';
        const wrap = document.createElement('span');
        wrap.className = 'svt-set-custom-select';
        select.parentNode.insertBefore(wrap, select);
        wrap.appendChild(select);
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'svt-set-select-trigger';
        const list = document.createElement('div');
        list.className = 'svt-set-options';
        wrap.appendChild(trigger);
        wrap.appendChild(list);
        list.hidden = true;
        const sync = () => {
            trigger.textContent = select.options[select.selectedIndex]?.text || '';
            list.innerHTML = '';
            Array.from(select.options).forEach((option) => {
                const item = document.createElement('button');
                item.type = 'button';
                item.textContent = option.parentNode && option.parentNode.tagName === 'OPTGROUP'
                    ? option.parentNode.label + ' / ' + option.text
                    : option.text;
                item.dataset.value = option.value;
                item.className = option.selected ? 'is-selected' : '';
                item.addEventListener('click', () => {
                    select.value = option.value;
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                    closeList();
                    sync();
                });
                list.appendChild(item);
            });
        };
        const closeList = () => {
            list.classList.remove('is-open', 'is-up');
            list.hidden = true;
            if (list.parentNode !== wrap) wrap.appendChild(list);
        };
        const placeList = () => {
            root.appendChild(list);
            const rect = trigger.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom - 8;
            const spaceAbove = rect.top - 8;
            list.hidden = false;
            const need = Math.min(180, list.scrollHeight || 180);
            const openUp = spaceBelow < need && spaceAbove > spaceBelow;
            list.classList.toggle('is-up', openUp);
            list.style.position = 'fixed';
            list.style.left = rect.left + 'px';
            list.style.width = Math.max(rect.width, 160) + 'px';
            list.style.maxHeight = Math.max(96, Math.min(180, openUp ? spaceAbove : spaceBelow)) + 'px';
            list.style.top = openUp ? 'auto' : (rect.bottom + 4) + 'px';
            list.style.bottom = openUp ? (window.innerHeight - rect.top + 4) + 'px' : 'auto';
            list.style.zIndex = '100060';
        };
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = !list.classList.contains('is-open');
            root.querySelectorAll('.svt-set-options.is-open').forEach((other) => {
                other.classList.remove('is-open', 'is-up');
                other.hidden = true;
            });
            if (open) {
                list.classList.add('is-open');
                placeList();
            } else closeList();
        });
        select.addEventListener('change', sync);
        wrap.__svtCloseList = closeList;
        wrap.__svtPlaceList = placeList;
        sync();
    });
    if (!root.__svtSelectDoc) {
        root.__svtSelectDoc = (e) => {
            if (e.target.closest('.svt-set-custom-select, .svt-set-options')) return;
            root.querySelectorAll('.svt-set-custom-select').forEach((wrap) => wrap.__svtCloseList?.());
        };
        document.addEventListener('pointerdown', root.__svtSelectDoc, true);
    }
}

function showSettingsPopup() {
    const existing = document.getElementById('svt-settings');
    if (existing) {
        existing.querySelector('.svt-set-shell')?.focus();
        return;
    }

    const root = document.createElement('div');
    root.id = 'svt-settings';
    root.innerHTML = `
        <div class="svt-set-backdrop" data-act="close"></div>
        <div class="svt-set-shell" role="dialog" aria-modal="true" aria-labelledby="svt-set-title" tabindex="-1">
          <div class="svt-set-surface">
            <div class="svt-set-deco" aria-hidden="true">
              <div class="svt-set-frame"><i></i><i></i><i></i><i></i></div>
              <div class="svt-set-grid"></div>
              <div class="svt-set-scan"></div>
              <div class="svt-set-beam"></div>
              <div class="svt-set-orbit"><i></i><i></i><i></i></div>
            </div>
            <header class="svt-set-head">
                <div class="svt-set-pegman-slot" aria-hidden="true"><div class="svt-set-pegman"></div></div>
                <div class="svt-set-titles">
                    <p>Google Street View Toolkit</p>
                    <h2 id="svt-set-title">Configuration</h2>
                </div>
                <div class="svt-set-status"><i></i><span>Link stable</span></div>
                <button type="button" class="svt-set-close" data-act="close" aria-label="Close settings">${svtIcon('close')}</button>
            </header>
            <div class="svt-set-body">
                <nav class="svt-set-nav" aria-label="Settings sections">
                    <label class="svt-set-find">${svtIcon('search')}<input id="svt-set-find" type="search" placeholder="Find a setting"></label>
                    <button type="button" data-section="core">${svtIcon('core')}<span>Core</span></button>
                    <button type="button" data-section="chronograph">${svtIcon('chronograph')}<span>Chronograph</span></button>
                    <button type="button" data-section="measure">${svtIcon('measure')}<span>Measure</span></button>
                    <button type="button" data-section="data">${svtIcon('data')}<span>Data</span></button>
                    <button type="button" data-section="animation">${svtIcon('animation')}<span>Animation</span></button>
                    <button type="button" data-section="overlay">${svtIcon('visibility')}<span>Visibility</span></button>
                    <button type="button" data-section="coverage">${svtIcon('coverage')}<span>Map</span></button>
                    <button type="button" data-section="history">${svtIcon('history')}<span>History</span></button>
                    <button type="button" data-section="integration">${svtIcon('integration')}<span>Integration</span></button>
                    <button type="button" data-section="keybinds">${svtIcon('keybinds')}<span>Keybinds</span></button>
                    <button type="button" data-section="about">${svtIcon('about')}<span>About</span></button>
                </nav>
                <div class="svt-set-main">
                    <section class="svt-set-pane" data-pane="chronograph">
                        <h3>${svtIcon('chronograph')}<span>Chronograph</span></h3>
                        <label>Date format<select id="svt-set-date">
                            <option value="0">Default (locale)</option>
                            <option value="1">yyyy-mm-dd</option>
                            <option value="2">yyyy/mm/dd</option>
                            <option value="3">dd/mm/yyyy</option>
                            <option value="4">mm/dd/yyyy</option>
                            <option value="5">Month dd, yyyy</option>
                            <option value="6">dd Month, yyyy</option>
                            <option value="7">Lunar</option>
                        </select></label>
                        <label>Time format<select id="svt-set-time">
                            <option value="1">24-hour (hh:mm:ss)</option>
                            <option value="2">12-hour (hh:mm:ss AM/PM)</option>
                        </select></label>
                        <label>Accuracy (seconds)<input id="svt-set-accuracy" type="number" min="1" max="60" step="1"></label>
                    </section>
                    <section class="svt-set-pane" data-pane="measure">
                        <h3>${svtIcon('measure')}<span>Measure</span></h3>
                        <label>Search radius (meters)<input id="svt-set-radius" type="number" min="5" max="200" step="1"></label>
                        <label>Length units<select id="svt-set-units">
                            <option value="METERS">Meters</option>
                            <option value="Imperial">Imperial</option>
                        </select></label>
                    </section>
                    <section class="svt-set-pane" data-pane="data">
                        <h3>${svtIcon('data')}<span>Data</span></h3>
                        <label>History max locations<input id="svt-set-hist-max" type="number" min="10" max="5000" step="1"></label>
                        <label>History max age<select id="svt-set-hist-age">
                            <option value="0">Unlimited</option>
                            <option value="7">7 days</option>
                            <option value="30">30 days</option>
                            <option value="90">90 days</option>
                            <option value="180">180 days</option>
                            <option value="365">365 days</option>
                        </select></label>
                        <label>Copy metadata field<select id="svt-set-meta-field">
                            <option value="coordinates">Coordinates (lat, lng)</option>
                            <option value="panoId">Pano ID</option>
                            <option value="countryCode">Country code</option>
                            <option value="countryName">Country name</option>
                            <option value="region">Region</option>
                            <option value="locality">Locality</option>
                            <option value="road">Road name</option>
                            <option value="date">Date</option>
                            <option value="altitude">Altitude</option>
                            <option value="generation">Generation</option>
                        </select></label>
                    </section>
                    <section class="svt-set-pane" data-pane="animation">
                        <h3>${svtIcon('animation')}<span>Animation</span></h3>
                        <label>Pegman rotate speed<select id="svt-set-peg-rotate">
                            <option value="0.5">0.5×</option>
                            <option value="1">1×</option>
                            <option value="1.5">1.5×</option>
                            <option value="2">2×</option>
                        </select></label>
                        <label>Pegman dangling speed<select id="svt-set-peg-dangle">
                            <option value="0.5">0.5×</option>
                            <option value="1">1×</option>
                            <option value="1.5">1.5×</option>
                            <option value="2">2×</option>
                        </select></label>
                        <label>Pegman dropping speed<select id="svt-set-peg-drop">
                            <option value="0.5">0.5×</option>
                            <option value="1">1×</option>
                            <option value="1.5">1.5×</option>
                            <option value="2">2×</option>
                        </select></label>
                        <label>Snail speed<select id="svt-set-snail-speed">
                            <option value="0.5">0.5×</option>
                            <option value="1">1×</option>
                            <option value="1.5">1.5×</option>
                            <option value="2">2×</option>
                        </select></label>
                        <label class="svt-set-row">Keep snail position<span class="svt-set-switch"><input id="svt-set-snail-keep" type="checkbox"><i></i></span></label>
                    </section>
                    <section class="svt-set-pane" data-pane="overlay">
                        <h3>${svtIcon('visibility')}<span>Street View overlay</span></h3>
                        <label class="svt-set-row">Road name labels<span class="svt-set-switch"><input id="svt-set-labels" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">3D road name labels<span class="svt-set-switch"><input id="svt-set-labels-3d" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Points of interest<span class="svt-set-switch"><input id="svt-set-poi" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Ground arrow<span class="svt-set-switch"><input id="svt-set-ground-arrow" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Ground cross<span class="svt-set-switch"><input id="svt-set-ground-cross" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Geometry cursor<span class="svt-set-switch"><input id="svt-set-pointer-box" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Navigation panel<span class="svt-set-switch"><input id="svt-set-titlecard" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Compass<span class="svt-set-switch"><input id="svt-set-compass" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Minimap<span class="svt-set-switch"><input id="svt-set-minimap" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Search bar<span class="svt-set-switch"><input id="svt-set-search-bar" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Copyright bar<span class="svt-set-switch"><input id="svt-set-copyright" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Zoom control<span class="svt-set-switch"><input id="svt-set-zoom-control" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Share and close button<span class="svt-set-switch"><input id="svt-set-top-bar" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Google logo<span class="svt-set-switch"><input id="svt-set-google-logo" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Imagery bar<span class="svt-set-switch"><input id="svt-set-imagery" type="checkbox"><i></i></span></label>
                    </section>
                    <section class="svt-set-pane" data-pane="coverage">
                        <h3>${svtIcon('coverage')}<span>Map overlay</span></h3>
                        <label class="svt-set-row">Unofficial coverage<span class="svt-set-switch"><input id="svt-set-unofficial" type="checkbox"><i></i></span></label>
                        <label>Coverage preference<select id="svt-set-coverage">
                            <option value="0">Default</option>
                            <option value="1">Gen 1</option>
                            <option value="2">Gen 2</option>
                            <option value="25">Gen 2/3</option>
                            <option value="3">Gen 3</option>
                            <option value="4">Gen 4</option>
                            <option value="5">BadCam</option>
                            <option value="6">Exclude BadCam and Gen 1</option>
                        </select></label>
                        <label>Coverage filter<select id="svt-set-filter">
                            <option value="all">All</option>
                            <option value="official">Official</option>
                            <option value="unofficial">Unofficial</option>
                            <option value="off">Off</option>
                        </select></label>
                        <label>Pegman<select id="svt-set-pegman"></select></label>
                    </section>
                    <section class="svt-set-pane" data-pane="core">
                        <h3>${svtIcon('core')}<span>Core</span></h3>
                        <p class="svt-set-core-note">Turn off services that wrap map workers, poll every panorama, or keep extra viewers alive. Changes apply after Save.</p>
                        <label class="svt-set-row">Coverage line filter<span class="svt-set-switch"><input id="svt-set-core-filter" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Coverage line style customizer<span class="svt-set-switch"><input id="svt-set-core-style" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Auto history<span class="svt-set-switch"><input id="svt-set-core-history" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Realtime exact time<span class="svt-set-switch"><input id="svt-set-core-realtime" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Minimap zoom unlock<span class="svt-set-switch"><input id="svt-set-core-minimap-zoom" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Minimap coverage tiles<span class="svt-set-switch"><input id="svt-set-core-minimap-cov" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Minimap measure<span class="svt-set-switch"><input id="svt-set-core-measure" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Pegman style replacement<span class="svt-set-switch"><input id="svt-set-core-pegman" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Street View overlay hooks<span class="svt-set-switch"><input id="svt-set-core-overlay" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">History compare<span class="svt-set-switch"><input id="svt-set-core-compare" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Altitude and generation<span class="svt-set-switch"><input id="svt-set-core-altitude" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">MMA map prefetch<span class="svt-set-switch"><input id="svt-set-core-mma" type="checkbox"><i></i></span></label>
                    </section>
                    ${historyPaneHtml()}
                    <section class="svt-set-pane" data-pane="integration">
                        <h3>${svtIcon('integration')}<span>Integration</span></h3>
                        <label>MapMaking API key<span class="svt-set-api-field"><input id="svt-set-api" type="password" autocomplete="off" placeholder="Enter your API key"><button type="button" class="svt-set-api-toggle" aria-label="Show API key" aria-pressed="false">${svtIcon('eyeClosed')}</button></span></label>
                        <label>Recent maps to show<input id="svt-set-recent" type="number" min="1" max="10" step="1"></label>
                        <label class="svt-set-row">Full update types check<span class="svt-set-switch"><input id="svt-set-fullcheck" type="checkbox"><i></i></span></label>
                        <label>Nearby update check<select id="svt-set-nearby">
                            <option value="0">Disabled</option>
                            <option value="5">Up to 5 km</option>
                            <option value="10">Up to 10 km</option>
                            <option value="15">Up to 15 km</option>
                            <option value="20">Up to 20 km</option>
                            <option value="40">Up to 40 km</option>
                            <option value="50">Up to 50 km</option>
                            <option value="100">Up to 100 km</option>
                        </select></label>
                        <label class="svt-set-row">Fallback to OSM address<span class="svt-set-switch"><input id="svt-set-osm" type="checkbox"><i></i></span></label>
                    </section>
                    <section class="svt-set-pane" data-pane="keybinds">
                        <h3>${svtIcon('keybinds')}<span>Keybinds</span></h3>
                        ${KEYBIND_ACTIONS.map((action) => `
                        <label class="svt-set-row svt-set-bindrow">${action.label}
                            <span class="svt-set-bind">
                                <button type="button" class="svt-set-key" data-bind="${action.id}">Unset</button>
                                <span class="svt-set-switch"><input id="svt-set-bind-${action.id}" type="checkbox"><i></i></span>
                            </span>
                        </label>`).join('')}
                    </section>
                    <section class="svt-set-pane" data-pane="about">
                        <h3>${svtIcon('about')}<span>About</span></h3>
                        <article class="svt-set-about-card">
                            <span class="svt-set-about-logo">${svtIcon('magnifier')}</span>
                            <div class="svt-set-about-title">Google Street View Toolkit</div>
                            <div class="svt-set-about-version">Version ${(typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) || '3.0.3.1'}</div>
                            <div class="svt-set-about-desc">Tools for exploring and enhancing Google Street View.</div>
                            <div class="svt-set-about-divider"></div>
                            <dl class="svt-set-about-info">
                                <div><dt>Author</dt><dd>KaKa</dd></div>
                                <div><dt>License</dt><dd>MIT</dd></div>
                                <div><dt>Platform</dt><dd>Tampermonkey / Violentmonkey</dd></div>
                            </dl>
                            <div class="svt-set-about-divider"></div>
                            <div class="svt-set-about-links">
                                <a href="https://github.com/Saka1zum1/goole-streetview-toolkit/" target="_blank" rel="noopener noreferrer">${svtIcon('github')}<span>GitHub</span></a>
                                <a href="https://greasyfork.org/users/en/scripts/497741" target="_blank" rel="noopener noreferrer">${svtIcon('greasyfork')}<span>Greasy Fork</span></a>
                                <a href="https://discord.gg/KBr4aJCaFe" target="_blank" rel="noopener noreferrer">${svtIcon('discord')}<span>Discord</span></a>
                            </div>
                            <div class="svt-set-about-footer">Made for the Virtual Streets community</div>
                        </article>
                        <h3>${svtIcon('tools')}<span>Useful tools &amp; sites</span></h3>
                        ${[
                            ['https://github.com/Saka1zum1/mma','https://raw.githubusercontent.com/Saka1zum1/mma/master/app/src-tauri/icons/32x32.png','Local Map Making App','A local-first desktop alternative to map-making.app.'],
                            ['https://various-map-gen.vercel.app/','https://various-map-gen.vercel.app/favicon.ico','Various Map Generator','GeoGuessr map generator. Supports almost every mainstream Street View provider.'],
                            ['https://vs-update-map.netlify.app/','https://vs-update-map.netlify.app/favicon.ico','VirtualStreets Updates Map','Interactive map tracking Google Street View updates, car spottings, and peak locations.'],
                            ['https://greasyfork.org/en/scripts/563091-geoguessr-better-breakdown','https://www.geoguessr.com/favicon.ico','GeoGuessr Better Breakdown','Built-in Street View window to see where you guessed versus the correct location, with a richer round breakdown on GeoGuessr.'],
                            ['https://greasyfork.org/en/scripts/502985-geoguessr-custom-maps','https://www.openstreetmap.org/favicon.ico','GeoGuessr Custom Maps','Switch basemaps and overlays in GeoGuessr with hotkeys—Google coverage and labels, OSM, Bing, Yandex, Petal, Carto, and more.'],
                            ['https://greasyfork.org/en/scripts/574850-baidu-streetview-enhancer-panorama-downloader','https://map.baidu.com/favicon.ico','Baidu StreetView Enhancer','Enhanced Baidu map Street View on map.baidu.com—copy short links and download full panoramas.'],
                            ['https://greasyfork.org/en/scripts/577797-yandex-streetview-helper-panorama-downloader','https://yandex.com/favicon.ico','Yandex StreetView Helper','Enhanced Yandex Maps panoramas—hotkey short-link copy and high-resolution panorama download.']
                        ].map(([url, logo, title, desc]) => `
                        <article class="svt-set-promo-card">
                            <div class="svt-set-promo-head"><img src="${logo}" alt="" width="24" height="24"><a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a></div>
                            <p>${desc}</p>
                        </article>`).join('')}
                    </section>
                </div>
            </div>
            <footer class="svt-set-foot">
                <p class="svt-set-error" role="alert"></p>
                <button type="button" class="svt-set-btn ghost" data-act="reset">Restore section</button>
                <button type="button" class="svt-set-btn primary" data-act="save">Save configuration</button>
            </footer>
          </div>
          <i class="svt-set-resize" data-resize="e" aria-hidden="true"></i>
          <i class="svt-set-resize" data-resize="s" aria-hidden="true"></i>
          <i class="svt-set-resize" data-resize="se" aria-hidden="true"></i>
          <button type="button" class="svt-set-snail" aria-label="Pause snail">
            <img src="https://cdn.discordapp.com/emojis/985679874909962331.webp" alt="" draggable="false">
          </button>
        </div>`;

    document.body.appendChild(root);
    const pegmanSelect = root.querySelector('#svt-set-pegman');
    if (pegmanSelect) {
        pegmanSelect.innerHTML = listPegmanSkins().map((skin) => `<option value="${skin.id}">${skin.label}</option>`).join('');
    }
    fillSettingsForm(root, CONFIG);
    enhanceSettingsSelects(root);
    bindSettingsFieldReset(root);
    bindSettingsFind(root);
    restoreSettingsPanelSize(root);
    root.dataset.pegmanPreview = pegmanSelect?.value || CONFIG.PEGMAN_STYLE || 'auto';
    pegmanSelect?.addEventListener('change', () => {
        requestPegmanPreviewChange(root, pegmanSelect.value || 'auto');
    });
    const apiInput = root.querySelector('#svt-set-api');
    const apiToggle = root.querySelector('.svt-set-api-toggle');
    if (apiInput && apiToggle) {
        apiToggle.addEventListener('click', () => {
            const show = apiInput.type === 'password';
            apiInput.type = show ? 'text' : 'password';
            apiToggle.setAttribute('aria-pressed', show ? 'true' : 'false');
            apiToggle.setAttribute('aria-label', show ? 'Hide API key' : 'Show API key');
            apiToggle.innerHTML = svtIcon(show ? 'eyeOpen' : 'eyeClosed');
        });
    }
    startSettingsPegman(root);
    startSettingsSnail(root);
    enableSettingsDrag(root);
    bindHistoryPane(root);
    activateSettingsSection(root, readSettingsSection());
    if (typeof prefetchHistoryMetadata === 'function') prefetchHistoryMetadata();
    document.addEventListener('keydown', onSettingsPanelKey, true);
    requestAnimationFrame(() => root.classList.add('is-open'));
    root.querySelector('.svt-set-shell').focus();

    root.addEventListener('click', (e) => {
        const bindBtn = e.target.closest('[data-bind]');
        if (bindBtn) {
            root.querySelectorAll('[data-bind]').forEach((btn) => btn.classList.toggle('is-listening', btn === bindBtn));
            bindBtn.textContent = 'Press keys';
            root.__svtBindCapture = bindBtn.dataset.bind;
            return;
        }
        const nav = e.target.closest('[data-section]');
        if (nav) {
            activateSettingsSection(root, nav.dataset.section);
            return;
        }
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (act === 'close') closeSettingsPanel();
        else if (act === 'save') {
            const next = readSettingsForm(root);
            if (!next) return;
            const prevStyleKey = sxformsStyleKey(getCoverageStyleConfig());
            GM_setValue('PANO_DETECTIVE_CONFIG', JSON.stringify(next));
            CONFIG = next;
            applyCoverageRuntime(next.COVERAGE_STYLE, prevStyleKey);
            applyStreetViewChromeVisibility();
            savePegmanStyle(next.PEGMAN_STYLE);
            pruneHistoryState();
            persistHistoryState();
            scheduleMinimapMeasureRedraw();
            root.classList.add('is-saved');
            root.querySelector('.svt-set-status span').textContent = 'Configuration saved';
            const shell = root.querySelector('.svt-set-shell');
            const onSavedAnim = (e) => {
                if (e.target !== shell || e.animationName !== 'svt-set-commit') return;
                root.classList.remove('is-saved');
                shell.removeEventListener('animationend', onSavedAnim);
            };
            shell?.addEventListener('animationend', onSavedAnim);
        } else if (act === 'reset') {
            restoreSettingsSection(root);
        } else if (e.target.closest('[data-reset-field]')) {
            resetSettingsField(root, e.target.closest('[data-reset-field]').dataset.resetField);
        }
    });
}

const SETTINGS_SECTION_FIELDS = {
    chronograph: ['svt-set-date', 'svt-set-time', 'svt-set-accuracy'],
    measure: ['svt-set-radius', 'svt-set-units'],
    data: ['svt-set-hist-max', 'svt-set-hist-age', 'svt-set-meta-field'],
    animation: ['svt-set-peg-rotate', 'svt-set-peg-dangle', 'svt-set-peg-drop', 'svt-set-snail-speed', 'svt-set-snail-keep'],
    overlay: ['svt-set-labels', 'svt-set-labels-3d', 'svt-set-poi', 'svt-set-ground-arrow', 'svt-set-ground-cross', 'svt-set-pointer-box', 'svt-set-titlecard', 'svt-set-compass', 'svt-set-minimap', 'svt-set-search-bar', 'svt-set-copyright', 'svt-set-zoom-control', 'svt-set-top-bar', 'svt-set-google-logo', 'svt-set-imagery'],
    coverage: ['svt-set-unofficial', 'svt-set-coverage', 'svt-set-filter', 'svt-set-pegman'],
    core: ['svt-set-core-filter', 'svt-set-core-style', 'svt-set-core-history', 'svt-set-core-realtime', 'svt-set-core-minimap-zoom', 'svt-set-core-minimap-cov', 'svt-set-core-measure', 'svt-set-core-pegman', 'svt-set-core-overlay', 'svt-set-core-compare', 'svt-set-core-altitude', 'svt-set-core-mma'],
    integration: ['svt-set-api', 'svt-set-recent', 'svt-set-fullcheck', 'svt-set-nearby', 'svt-set-osm'],
};

function settingsFieldValue(el) {
    if (!el) return '';
    return el.type === 'checkbox' ? el.checked : String(el.value);
}

function bindSettingsFieldReset(root) {
    root.__svtFieldBaseline = {};
    root.querySelectorAll('.svt-set-pane input, .svt-set-pane select').forEach((el) => {
        if (!el.id || el.id === 'svt-hist-query' || el.id === 'svt-set-find') return;
        root.__svtFieldBaseline[el.id] = settingsFieldValue(el);
        const host = el.closest('label') || el.parentElement;
        if (!host || host.querySelector('[data-reset-field="' + el.id + '"]')) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'svt-set-field-reset';
        btn.dataset.resetField = el.id;
        btn.hidden = true;
        btn.title = 'Reset';
        btn.innerHTML = svtIcon('reload');
        host.appendChild(btn);
    });
    const sync = () => {
        root.querySelectorAll('[data-reset-field]').forEach((btn) => {
            const el = root.querySelector('#' + btn.dataset.resetField);
            btn.hidden = !el || settingsFieldValue(el) === root.__svtFieldBaseline[btn.dataset.resetField];
        });
        root.querySelectorAll('.svt-set-custom-select').forEach((wrap) => {
            const select = wrap.querySelector('select');
            const btn = wrap.parentElement?.querySelector('[data-reset-field="' + select?.id + '"]');
            if (btn && select) btn.hidden = settingsFieldValue(select) === root.__svtFieldBaseline[select.id];
        });
    };
    root.addEventListener('input', sync);
    root.addEventListener('change', sync);
    root.__svtSyncFieldReset = sync;
}

function resetSettingsField(root, id) {
    const el = root.querySelector('#' + id);
    if (!el || !root.__svtFieldBaseline) return;
    const value = root.__svtFieldBaseline[id];
    if (el.type === 'checkbox') el.checked = !!value;
    else el.value = value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    root.__svtSyncFieldReset?.();
}

function restoreSettingsSection(root) {
    const section = root.querySelector('[data-section].is-active')?.dataset.section;
    if (section === 'keybinds') {
        fillSettingsKeybinds(root, DEFAULT_CONFIG);
    } else {
        const fields = SETTINGS_SECTION_FIELDS[section] || [];
        const current = readSettingsForm(root) || { ...CONFIG };
        const next = { ...current };
        const defaults = {
            DATE_FORMAT: DEFAULT_CONFIG.DATE_FORMAT,
            TIME_FORMAT: DEFAULT_CONFIG.TIME_FORMAT,
            ACCURACY: DEFAULT_CONFIG.ACCURACY,
            SEARCH_RADIUS: DEFAULT_CONFIG.SEARCH_RADIUS,
            LENGTH_UNITS: DEFAULT_CONFIG.LENGTH_UNITS,
            HISTORY_MAX: DEFAULT_CONFIG.HISTORY_MAX,
            HISTORY_MAX_AGE_DAYS: DEFAULT_CONFIG.HISTORY_MAX_AGE_DAYS,
            PEGMAN_ROTATE_SPEED: DEFAULT_CONFIG.PEGMAN_ROTATE_SPEED,
            PEGMAN_DANGLE_SPEED: DEFAULT_CONFIG.PEGMAN_DANGLE_SPEED,
            PEGMAN_DROP_SPEED: DEFAULT_CONFIG.PEGMAN_DROP_SPEED,
            SNAIL_SPEED: DEFAULT_CONFIG.SNAIL_SPEED,
            SNAIL_KEEP_POSITION: DEFAULT_CONFIG.SNAIL_KEEP_POSITION,
            MAP_MAKING_API_KEY: DEFAULT_CONFIG.MAP_MAKING_API_KEY,
            NUMBER_OF_RECENT_MAPS: DEFAULT_CONFIG.NUMBER_OF_RECENT_MAPS,
            FULL_CHECK: DEFAULT_CONFIG.FULL_CHECK,
            NEARBY_CHECK: DEFAULT_CONFIG.NEARBY_CHECK,
            OSM_ADDRESS: DEFAULT_CONFIG.OSM_ADDRESS,
            ROAD_NAME_LABELS_VISIBILITY: DEFAULT_CONFIG.ROAD_NAME_LABELS_VISIBILITY,
            ROAD_NAME_LABELS_3D_VISIBILITY: DEFAULT_CONFIG.ROAD_NAME_LABELS_3D_VISIBILITY,
            POI_VISIBILITY: DEFAULT_CONFIG.POI_VISIBILITY,
            GROUND_ARROW_VISIBILITY: DEFAULT_CONFIG.GROUND_ARROW_VISIBILITY,
            GROUND_CROSS_VISIBILITY: DEFAULT_CONFIG.GROUND_CROSS_VISIBILITY,
            GEOMETRY_CURSOR_VISIBILITY: DEFAULT_CONFIG.GEOMETRY_CURSOR_VISIBILITY,
            TITLECARD_VISIBILITY: DEFAULT_CONFIG.TITLECARD_VISIBILITY,
            COMPASS_VISIBILITY: DEFAULT_CONFIG.COMPASS_VISIBILITY,
            MINIMAP_VISIBILITY: DEFAULT_CONFIG.MINIMAP_VISIBILITY,
            SEARCH_BAR_VISIBILITY: DEFAULT_CONFIG.SEARCH_BAR_VISIBILITY,
            COPYRIGHT_BAR_VISIBILITY: DEFAULT_CONFIG.COPYRIGHT_BAR_VISIBILITY,
            ZOOM_CONTROL_VISIBILITY: DEFAULT_CONFIG.ZOOM_CONTROL_VISIBILITY,
            TOP_BAR_VISIBILITY: DEFAULT_CONFIG.TOP_BAR_VISIBILITY,
            GOOGLE_LOGO_VISIBILITY: DEFAULT_CONFIG.GOOGLE_LOGO_VISIBILITY,
            IMAGERY_BAR_VISIBILITY: DEFAULT_CONFIG.IMAGERY_BAR_VISIBILITY,
            UNOFFICIAL_COVERAGE: DEFAULT_CONFIG.UNOFFICIAL_COVERAGE,
            COVERAGE_PREFERENCE: DEFAULT_CONFIG.COVERAGE_PREFERENCE,
            COVERAGE_STYLE: { ...CONFIG.COVERAGE_STYLE, filter: DEFAULT_CONFIG.COVERAGE_STYLE.filter },
            PEGMAN_STYLE: DEFAULT_CONFIG.PEGMAN_STYLE,
            CORE_COVERAGE_FILTER: DEFAULT_CONFIG.CORE_COVERAGE_FILTER,
            CORE_COVERAGE_STYLE: DEFAULT_CONFIG.CORE_COVERAGE_STYLE,
            CORE_AUTO_HISTORY: DEFAULT_CONFIG.CORE_AUTO_HISTORY,
            CORE_REALTIME_EXACT_TIME: DEFAULT_CONFIG.CORE_REALTIME_EXACT_TIME,
            CORE_MINIMAP_ZOOM: DEFAULT_CONFIG.CORE_MINIMAP_ZOOM,
            CORE_MINIMAP_COVERAGE: DEFAULT_CONFIG.CORE_MINIMAP_COVERAGE,
            CORE_MINIMAP_MEASURE: DEFAULT_CONFIG.CORE_MINIMAP_MEASURE,
            CORE_PEGMAN_STYLE: DEFAULT_CONFIG.CORE_PEGMAN_STYLE,
            CORE_STREETVIEW_OVERLAY: DEFAULT_CONFIG.CORE_STREETVIEW_OVERLAY,
            CORE_COMPARE: DEFAULT_CONFIG.CORE_COMPARE,
            CORE_ALTITUDE: DEFAULT_CONFIG.CORE_ALTITUDE,
            CORE_MMA_PREFETCH: DEFAULT_CONFIG.CORE_MMA_PREFETCH,
        };
        fillSettingsForm(root, { ...CONFIG, ...current, ...pickSectionDefaults(section, defaults) });
        root.querySelectorAll('select').forEach((select) => select.dispatchEvent(new Event('change', { bubbles: true })));
        void fields;
        void next;
    }
    root.querySelector('.svt-set-error').textContent = '';
    root.querySelector('.svt-set-status span').textContent = 'Section defaults restored';
    root.__svtSyncFieldReset?.();
    if (section === 'animation' || section === 'coverage') startSettingsPegman(root);
}

function pickSectionDefaults(section, defaults) {
    if (section === 'chronograph') {
        return {
            DATE_FORMAT: defaults.DATE_FORMAT,
            TIME_FORMAT: defaults.TIME_FORMAT,
            ACCURACY: defaults.ACCURACY,
        };
    }
    if (section === 'measure') {
        return {
            SEARCH_RADIUS: defaults.SEARCH_RADIUS,
            LENGTH_UNITS: defaults.LENGTH_UNITS,
        };
    }
    if (section === 'data') {
        return {
            HISTORY_MAX: defaults.HISTORY_MAX,
            HISTORY_MAX_AGE_DAYS: defaults.HISTORY_MAX_AGE_DAYS,
            COPY_META_FIELD: DEFAULT_CONFIG.COPY_META_FIELD,
        };
    }
    if (section === 'animation') {
        return {
            PEGMAN_ROTATE_SPEED: defaults.PEGMAN_ROTATE_SPEED,
            PEGMAN_DANGLE_SPEED: defaults.PEGMAN_DANGLE_SPEED,
            PEGMAN_DROP_SPEED: defaults.PEGMAN_DROP_SPEED,
            SNAIL_SPEED: defaults.SNAIL_SPEED,
            SNAIL_KEEP_POSITION: defaults.SNAIL_KEEP_POSITION,
        };
    }
    if (section === 'overlay') {
        return {
            ROAD_NAME_LABELS_VISIBILITY: defaults.ROAD_NAME_LABELS_VISIBILITY,
            ROAD_NAME_LABELS_3D_VISIBILITY: defaults.ROAD_NAME_LABELS_3D_VISIBILITY,
            POI_VISIBILITY: defaults.POI_VISIBILITY,
            GROUND_ARROW_VISIBILITY: defaults.GROUND_ARROW_VISIBILITY,
            GROUND_CROSS_VISIBILITY: defaults.GROUND_CROSS_VISIBILITY,
            GEOMETRY_CURSOR_VISIBILITY: defaults.GEOMETRY_CURSOR_VISIBILITY,
            TITLECARD_VISIBILITY: defaults.TITLECARD_VISIBILITY,
            COMPASS_VISIBILITY: defaults.COMPASS_VISIBILITY,
            MINIMAP_VISIBILITY: defaults.MINIMAP_VISIBILITY,
            SEARCH_BAR_VISIBILITY: defaults.SEARCH_BAR_VISIBILITY,
            COPYRIGHT_BAR_VISIBILITY: defaults.COPYRIGHT_BAR_VISIBILITY,
            ZOOM_CONTROL_VISIBILITY: defaults.ZOOM_CONTROL_VISIBILITY,
            TOP_BAR_VISIBILITY: defaults.TOP_BAR_VISIBILITY,
            GOOGLE_LOGO_VISIBILITY: defaults.GOOGLE_LOGO_VISIBILITY,
            IMAGERY_BAR_VISIBILITY: defaults.IMAGERY_BAR_VISIBILITY,
        };
    }
    if (section === 'coverage') {
        return {
            UNOFFICIAL_COVERAGE: defaults.UNOFFICIAL_COVERAGE,
            COVERAGE_PREFERENCE: defaults.COVERAGE_PREFERENCE,
            COVERAGE_STYLE: defaults.COVERAGE_STYLE,
            PEGMAN_STYLE: defaults.PEGMAN_STYLE,
        };
    }
    if (section === 'core') {
        return {
            CORE_COVERAGE_FILTER: defaults.CORE_COVERAGE_FILTER,
            CORE_COVERAGE_STYLE: defaults.CORE_COVERAGE_STYLE,
            CORE_AUTO_HISTORY: defaults.CORE_AUTO_HISTORY,
            CORE_REALTIME_EXACT_TIME: defaults.CORE_REALTIME_EXACT_TIME,
            CORE_MINIMAP_ZOOM: defaults.CORE_MINIMAP_ZOOM,
            CORE_MINIMAP_COVERAGE: defaults.CORE_MINIMAP_COVERAGE,
            CORE_MINIMAP_MEASURE: defaults.CORE_MINIMAP_MEASURE,
            CORE_PEGMAN_STYLE: defaults.CORE_PEGMAN_STYLE,
            CORE_STREETVIEW_OVERLAY: defaults.CORE_STREETVIEW_OVERLAY,
            CORE_COMPARE: defaults.CORE_COMPARE,
            CORE_ALTITUDE: defaults.CORE_ALTITUDE,
            CORE_MMA_PREFETCH: defaults.CORE_MMA_PREFETCH,
        };
    }
    if (section === 'integration') {
        return {
            MAP_MAKING_API_KEY: defaults.MAP_MAKING_API_KEY, NUMBER_OF_RECENT_MAPS: defaults.NUMBER_OF_RECENT_MAPS,
            FULL_CHECK: defaults.FULL_CHECK, NEARBY_CHECK: defaults.NEARBY_CHECK, OSM_ADDRESS: defaults.OSM_ADDRESS,
        };
    }
    return {};
}

function settingsFindSection(root, q) {
    if (!q) return null;
    for (const btn of root.querySelectorAll('[data-section]')) {
        const section = btn.dataset.section;
        const navLabel = (btn.querySelector('span')?.textContent || '').trim().toLowerCase();
        const pane = root.querySelector('[data-pane="' + section + '"]');
        const paneLabel = (pane?.querySelector('h3 span')?.textContent || '').trim().toLowerCase();
        const names = [section, navLabel, paneLabel].filter(Boolean);
        if (names.some((name) => name === q || name.includes(q))) return section;
    }
    return null;
}

function activateSettingsSection(root, section) {
    root.querySelectorAll('[data-section]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.section === section));
    root.querySelectorAll('[data-pane]').forEach((pane) => pane.classList.toggle('is-active', pane.dataset.pane === section));
    if (section === 'history') renderHistoryList(root);
}

function bindSettingsFind(root) {
    const input = root.querySelector('#svt-set-find');
    if (!input) return;
    input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        const sectionHit = settingsFindSection(root, q);
        if (sectionHit) {
            activateSettingsSection(root, sectionHit);
            const pane = root.querySelector('[data-pane="' + sectionHit + '"]');
            pane?.querySelectorAll('label, h3, h4, .svt-set-bindrow, .svt-set-about-card, .svt-set-promo-card').forEach((node) => {
                node.classList.remove('is-miss');
            });
            return;
        }
        root.querySelectorAll('.svt-set-pane label, .svt-set-pane h3, .svt-set-pane h4, .svt-set-bindrow').forEach((node) => {
            node.classList.toggle('is-miss', !!q && !node.textContent.toLowerCase().includes(q));
        });
        if (!q) return;
        const hit = Array.from(root.querySelectorAll('.svt-set-pane')).find((pane) =>
            pane.textContent.toLowerCase().includes(q)
        );
        if (!hit) return;
        activateSettingsSection(root, hit.dataset.pane);
        hit.querySelector('label:not(.is-miss)')?.scrollIntoView({ block: 'nearest' });
    });
}

function persistSettingsPanelSize(root) {
    const shell = root.querySelector('.svt-set-shell');
    if (!shell || !root.classList.contains('has-resized')) return;
    GM_setValue('SVT_SET_SIZE', JSON.stringify({ w: shell.offsetWidth, h: shell.offsetHeight }));
}

function restoreSettingsPanelSize(root) {
    let saved = null;
    try { saved = JSON.parse(GM_getValue('SVT_SET_SIZE', 'null')); } catch (e) {}
    if (!saved || !saved.w || !saved.h) {
        enableSettingsResize(root);
        return;
    }
    const shell = root.querySelector('.svt-set-shell');
    const inset = parseFloat(getComputedStyle(root).paddingLeft) || 32;
    shell.style.width = Math.min(saved.w, window.innerWidth - inset * 2) + 'px';
    shell.style.height = Math.min(saved.h, window.innerHeight - inset * 2) + 'px';
    root.classList.add('has-resized');
    enableSettingsResize(root);
}

function enableSettingsResize(root) {
    const shell = root.querySelector('.svt-set-shell');
    if (!shell) return;
    let resize = null;
    const onMove = (e) => {
        if (!resize || e.pointerId !== resize.id) return;
        const inset = parseFloat(getComputedStyle(root).paddingLeft) || 32;
        const maxW = window.innerWidth - inset * 2;
        const maxH = window.innerHeight - inset * 2;
        let w = resize.w;
        let h = resize.h;
        if (resize.dir.includes('e')) w = resize.w + (e.clientX - resize.x);
        if (resize.dir.includes('s')) h = resize.h + (e.clientY - resize.y);
        shell.style.width = Math.max(520, Math.min(maxW, w)) + 'px';
        shell.style.height = Math.max(420, Math.min(maxH, h)) + 'px';
        root.classList.add('has-resized', 'has-dragged');
        if (shell.style.position !== 'fixed') {
            const rect = shell.getBoundingClientRect();
            shell.style.position = 'fixed';
            shell.style.left = rect.left + 'px';
            shell.style.top = rect.top + 'px';
            shell.style.margin = '0';
        }
    };
    const onUp = (e) => {
        if (!resize || (e.pointerId && e.pointerId !== resize.id)) return;
        resize = null;
        persistSettingsPanelSize(root);
    };
    const onDown = (e) => {
        const handle = e.target.closest('[data-resize]');
        if (!handle || e.button !== 0) return;
        const rect = shell.getBoundingClientRect();
        resize = { id: e.pointerId, dir: handle.dataset.resize, x: e.clientX, y: e.clientY, w: rect.width, h: rect.height };
        handle.setPointerCapture?.(e.pointerId);
        e.preventDefault();
        e.stopPropagation();
    };
    shell.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    root.__svtResizeCleanup = () => {
        shell.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        root.__svtResizeCleanup = null;
    };
}

const SVT_SNAIL_IMAGE_DEFAULT = 'https://cdn.discordapp.com/emojis/985679874909962331.webp';
const SVT_SNAIL_IMAGE_SMALLCAM = 'https://cdn.discordapp.com/emojis/1586396255192485961.webp';
const SVT_SNAIL_IMAGE_GEN4TREKKER = 'https://cdn.discordapp.com/emojis/1586397102882295850.webp';
const SVT_SNAIL_IMAGE_BADCAM = 'https://cdn.discordapp.com/emojis/1586409600952049765.webp';
const SVT_SNAIL_IMAGE_GEN3 = 'https://cdn.discordapp.com/emojis/1586409645302612128.webp';
const SVT_SNAIL_IMAGE_GEN2 = 'https://cdn.discordapp.com/emojis/1586576048026288322.webp';
const SVT_SNAIL_IMAGE_GEN1 = 'https://cdn.discordapp.com/emojis/1586576098223718513.webp';

function settingsSnailImageUrl(camera) {
    if (camera === 'smallcam') return SVT_SNAIL_IMAGE_SMALLCAM;
    if (camera === 'gen4trekker') return SVT_SNAIL_IMAGE_GEN4TREKKER;
    if (camera === 'BadCam') return SVT_SNAIL_IMAGE_BADCAM;
    if (camera === 'Gen3') return SVT_SNAIL_IMAGE_GEN3;
    if (camera === 'Gen2') return SVT_SNAIL_IMAGE_GEN2;
    if (camera === 'Gen1') return SVT_SNAIL_IMAGE_GEN1;
    return SVT_SNAIL_IMAGE_DEFAULT;
}

function syncSettingsSnailImage(root) {
    const img = root?.querySelector('.svt-set-snail img');
    if (!img) return;
    const camera = LOCATION && LOCATION.camera;
    img.src = settingsSnailImageUrl(camera);
}

function startSettingsSnail(root) {
    const snail = root.querySelector('.svt-set-snail');
    const shell = root.querySelector('.svt-set-shell');
    if (!snail || !shell) return;
    root.__svtSnailCleanup?.();
    syncSettingsSnailImage(root);

    // Shell-local coordinates follow a drag even when playback is paused.
    // Expand the corner radii too, keeping the image tangent to the outside.
    const fitTrack = () => {
        const style = getComputedStyle(shell);
        const w = parseFloat(style.width);
        const h = parseFloat(style.height);
        const r = parseFloat(style.borderTopLeftRadius);
        const d = snail.offsetWidth / 2;
        const arc = `A ${r + d} ${r + d} 0 0 0`;
        const path = [
            `M ${w - r} ${-d}`,
            `H ${r} ${arc} ${-d} ${r}`,
            `V ${h - r} ${arc} ${r} ${h + d}`,
            `H ${w - r} ${arc} ${w + d} ${h - r}`,
            `V ${r} ${arc} ${w - r} ${-d} Z`,
        ];
        snail.style.offsetPath = `path("${path.join(' ')}")`;
    };
    fitTrack();
    const observer = new ResizeObserver(fitTrack);
    observer.observe(shell);
    observer.observe(snail);

    // Percentage distance keeps phase and automatically scales px/s with the track.
    const crawl = snail.animate({ offsetDistance: ['0%', '100%'] }, {
        duration: Math.round(96000 / animSpeed('SNAIL_SPEED')), iterations: Infinity, easing: 'linear',
    });
    if (CONFIG.SNAIL_KEEP_POSITION) {
        const saved = readSnailPersist();
        if (saved && Number.isFinite(saved.time)) crawl.currentTime = saved.time;
        if (saved && saved.paused) crawl.pause();
    }
    let boostFrame = 0;
    let lastTap = -Infinity;
    const setPaused = paused => {
        if (paused) crawl.pause();
        else crawl.play();
        const action = paused ? 'Resume snail' : 'Pause snail';
        snail.setAttribute('aria-label', action);
        snail.title = action + ' · Double-click to speed up';
        snail.classList.toggle('is-paused', paused);
    };
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    snail.addEventListener('click', e => {
        e.stopPropagation();
        cancelAnimationFrame(boostFrame);
        crawl.updatePlaybackRate(1);
        // Stop on the first click so the moving target stays under the pointer.
        const doubleTap = e.timeStamp - lastTap <= 320;
        lastTap = doubleTap ? -Infinity : e.timeStamp;
        if (!doubleTap) {
            setPaused(crawl.playState !== 'paused');
            return;
        }
        setPaused(false);
        const start = performance.now();
        const decay = now => {
            const remaining = Math.max(0, 1 - Math.max(0, now - start) / 1000);
            crawl.updatePlaybackRate(1 + 7 * remaining ** 2);
            if (remaining > 0) boostFrame = requestAnimationFrame(decay);
        };
        decay(start);
    });
    snail.addEventListener('dblclick', e => e.stopPropagation());
    root.__svtSnailCleanup = () => {
        if (CONFIG.SNAIL_KEEP_POSITION) {
            writeSnailPersist({
                time: crawl.currentTime || 0,
                paused: crawl.playState === 'paused',
            });
        }
        observer.disconnect();
        cancelAnimationFrame(boostFrame);
        crawl.cancel();
    };
}

function stopSettingsPegman(root) {
    if (!root) return;
    if (root.__svtPegmanTimer) {
        clearTimeout(root.__svtPegmanTimer);
        root.__svtPegmanTimer = 0;
    }
    if (root.__svtPegmanRaf) {
        cancelAnimationFrame(root.__svtPegmanRaf);
        root.__svtPegmanRaf = 0;
    }
    root.classList.remove('is-pegman-live');
    root.querySelector('.svt-set-pegman')?.classList.remove('is-dropping');
    document.querySelectorAll('.svt-set-pegman-fly').forEach((node) => node.remove());
    root.__svtPegmanDragMove = null;
    root.__svtPegmanSwap = null;
    root.__svtPegmanToken = (root.__svtPegmanToken || 0) + 1;
}

function clearSettingsPegmanTimers(root) {
    if (root.__svtPegmanTimer) {
        clearTimeout(root.__svtPegmanTimer);
        root.__svtPegmanTimer = 0;
    }
    if (root.__svtPegmanRaf) {
        cancelAnimationFrame(root.__svtPegmanRaf);
        root.__svtPegmanRaf = 0;
    }
}

function settingsPegmanSkin(root) {
    const id = root?.dataset?.pegmanPreview || (CONFIG && CONFIG.PEGMAN_STYLE);
    return settingsPegmanPreviewId(id);
}

function settingsPegmanPreviewId(preview) {
    const id = preview == null || preview === '' ? 'auto' : String(preview);
    return id === 'auto' ? 'default' : id;
}

function settingsPegmanPreparePlaceholder(el, box = 52) {
    el.style.width = box + 'px';
    el.style.height = box + 'px';
    el.style.transform = 'translate(-50%, -50%)';
    el.classList.add('is-dropping');
}

function settingsPegmanDropLayout(skin, url) {
    const box = 52;
    const metrics = settingsPegmanMetrics('dropping', skin, url);
    const scale = Math.min(box / metrics.fw, box / metrics.fh) * settingsPegmanAnimScale('dropping', skin, url);
    const w = Math.round(metrics.fw * scale);
    const h = Math.round(metrics.fh * scale);
    return { metrics, w, h, frames: PEGMAN_V3_LAYOUT.dropping.frames };
}

function settingsPegmanMountFlyer(skin, url, w, h, metrics, left, top) {
    const flyer = document.createElement('div');
    flyer.className = 'svt-set-pegman svt-set-pegman-fly';
    flyer.dataset.action = 'dropping';
    flyer.style.width = w + 'px';
    flyer.style.height = h + 'px';
    flyer.style.left = left + 'px';
    flyer.style.top = top + 'px';
    flyer.style.backgroundImage = 'url("' + url + '")';
    flyer.style.backgroundRepeat = 'no-repeat';
    flyer.style.backgroundSize = w + 'px ' + (h * metrics.frames) + 'px';
    document.body.appendChild(flyer);
    return {
        flyer,
        paint: (frame) => { flyer.style.backgroundPosition = '0 ' + (-frame * h) + 'px'; },
    };
}

function settingsPegmanAnimateFall(root, token, flyer, paint, anim, frames, onDone) {
    const speed = animSpeed('PEGMAN_DROP_SPEED');
    if (anim.startTop == null) anim.startTop = parseFloat(flyer.style.top) || 0;
    if (anim.started == null) anim.started = performance.now();
    anim.redirectThrough = () => {
        anim.startTop = flyer.getBoundingClientRect().top;
        anim.endTop = window.innerHeight;
        anim.started = performance.now();
        anim.through = true;
    };
    const tick = (now) => {
        if (!root.isConnected || root.__svtPegmanToken !== token) {
            flyer.remove();
            return;
        }
        const startTop = anim.startTop;
        const endTop = anim.endTop;
        const dist = Math.abs(endTop - startTop);
        const fallMs = Math.max(220, (280 + dist * 1.15) / speed);
        const elapsed = now - anim.started;
        if (elapsed >= fallMs) {
            flyer.remove();
            root.__svtPegmanRaf = 0;
            onDone?.(anim);
            return;
        }
        const t = elapsed / fallMs;
        paint(Math.min(frames - 1, Math.floor(t * frames)));
        flyer.style.top = (startTop + (endTop - startTop) * t * t) + 'px';
        root.__svtPegmanRaf = requestAnimationFrame(tick);
    };
    tick(performance.now());
}

function settingsPegmanExitToBottom(root, token, skin, rect, onDone) {
    probePegmanAsset(skin, 'dropping', (url) => {
        if (!root.isConnected || root.__svtPegmanToken !== token) return onDone?.();
        const { metrics, w, h, frames } = settingsPegmanDropLayout(skin, url);
        const flyLeft = rect.left + (rect.width - w) / 2;
        const flyTop = rect.top + (rect.height - h) / 2;
        const { flyer, paint } = settingsPegmanMountFlyer(skin, url, w, h, metrics, flyLeft, flyTop);
        const anim = { startTop: flyTop, endTop: window.innerHeight };
        settingsPegmanAnimateFall(root, token, flyer, paint, anim, frames, () => onDone?.());
    });
}

function settingsPegmanMakePaint(el, skin, action, url) {
    const box = 52;
    const metrics = settingsPegmanMetrics(action, skin, url);
    const scale = Math.min(box / metrics.fw, box / metrics.fh) * settingsPegmanAnimScale(action, skin, url);
    const w = Math.round(metrics.fw * scale);
    const h = Math.round(metrics.fh * scale);
    const cellW = Math.max(box, w);
    const cellH = Math.max(box, h);
    const offX = Math.round((cellW - w) / 2);
    const offY = Math.round((cellH - h) / 2);
    el.style.width = cellW + 'px';
    el.style.height = cellH + 'px';
    el.style.backgroundImage = 'url("' + url + '")';
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundSize = w + 'px ' + (h * metrics.frames) + 'px';
    el.dataset.action = action;
    const paint = (frame, lift = 0) => {
        el.style.backgroundPosition = offX + 'px ' + (offY - frame * h) + 'px';
        const liftY = lift ? -lift : 0;
        el.style.transform = liftY ? `translate(-50%, calc(-50% + ${liftY}px))` : 'translate(-50%, -50%)';
    };
    return { paint, metrics };
}

function settingsPegmanStartRotate(root, token, skin) {
    const el = root.querySelector('.svt-set-pegman');
    if (!el) return;
    clearSettingsPegmanTimers(root);
    el.style.backgroundImage = 'none';
    el.classList.add('is-dropping');
    probePegmanAsset(skin, 'rotating', (url) => {
        if (!root.isConnected || root.__svtPegmanToken !== token) return;
        const { paint, metrics } = settingsPegmanMakePaint(el, skin, 'rotating', url);
        paint(0);
        el.classList.remove('is-dropping');
        let frame = 0;
        const tick = () => {
            if (!root.isConnected || root.__svtPegmanToken !== token) return;
            paint(frame);
            frame = (frame + 1) % metrics.frames;
            root.__svtPegmanTimer = setTimeout(tick, metrics.delay);
        };
        tick();
    });
}

function runPegmanSwapEnter(root) {
    const swap = root.__svtPegmanSwap;
    const slot = root.querySelector('.svt-set-pegman-slot');
    if (!swap || swap.token !== root.__svtPegmanToken || !slot) return;
    swap.phase = 'enter-pending';
    swap.enterGen = (swap.enterGen || 0) + 1;
    const enterGen = swap.enterGen;
    const skin = settingsPegmanPreviewId(swap.targetPreview);
    probePegmanAsset(skin, 'dropping', (url) => {
        const live = root.__svtPegmanSwap;
        if (!live || live.token !== root.__svtPegmanToken || live.enterGen !== enterGen) return;
        const skinNow = settingsPegmanPreviewId(live.targetPreview);
        if (skinNow !== skin) {
            runPegmanSwapEnter(root);
            return;
        }
        live.phase = 'entering';
        const { metrics, w, h, frames } = settingsPegmanDropLayout(skinNow, url);
        const target = slot.getBoundingClientRect();
        const flyLeft = target.left + (target.width - w) / 2;
        const flyTop = target.top + (target.height - h) / 2;
        const { flyer, paint } = settingsPegmanMountFlyer(skinNow, url, w, h, metrics, flyLeft, -h);
        const anim = { startTop: -h, endTop: flyTop, through: false };
        live.enterAnim = anim;
        settingsPegmanAnimateFall(root, live.token, flyer, paint, anim, frames, (doneAnim) => {
            const s = root.__svtPegmanSwap;
            if (!s || s.token !== root.__svtPegmanToken) return;
            s.enterAnim = null;
            if (doneAnim.through) {
                s.phase = 'enter-pending';
                runPegmanSwapEnter(root);
                return;
            }
            finishPegmanSwapHandoff(root, s.targetPreview);
        });
    });
}

function finishPegmanSwapHandoff(root, targetPreview) {
    const token = root.__svtPegmanToken;
    const skin = settingsPegmanPreviewId(targetPreview);
    root.__svtPegmanSwap = null;
    settingsPegmanStartRotate(root, token, skin);
    root.classList.remove('is-pegman-live');
    startSettingsPegman(root, { skipRotate: true });
}

function beginPegmanPreviewSwap(root, prevPreview, targetPreview, skipExit = false) {
    const el = root.querySelector('.svt-set-pegman');
    const slot = root.querySelector('.svt-set-pegman-slot');
    if (!el || !slot) {
        startSettingsPegman(root);
        return;
    }
    const exitSkin = settingsPegmanPreviewId(prevPreview);
    const startRect = el.getBoundingClientRect();
    stopSettingsPegman(root);
    root.classList.add('is-pegman-live');
    const token = root.__svtPegmanToken;
    settingsPegmanPreparePlaceholder(el);
    root.__svtPegmanSwap = {
        token,
        phase: skipExit ? 'enter-pending' : 'exiting',
        targetPreview,
        enterAnim: null,
    };
    if (skipExit) runPegmanSwapEnter(root);
    else settingsPegmanExitToBottom(root, token, exitSkin, startRect, () => runPegmanSwapEnter(root));
}

function requestPegmanPreviewChange(root, nextPreview) {
    const swap = root.__svtPegmanSwap;
    if (swap && swap.token === root.__svtPegmanToken) {
        swap.targetPreview = nextPreview;
        root.dataset.pegmanPreview = nextPreview;
        if (swap.phase === 'exiting' || swap.phase === 'enter-pending') return;
        if (swap.phase === 'entering' && swap.enterAnim && !swap.enterAnim.through) {
            swap.phase = 'enter-through';
            swap.enterAnim.redirectThrough();
        }
        return;
    }
    const prevPreview = root.dataset.pegmanPreview ?? nextPreview;
    if (prevPreview === nextPreview) return;
    root.dataset.pegmanPreview = nextPreview;
    beginPegmanPreviewSwap(root, prevPreview, nextPreview);
}

function animSpeed(key) {
    const n = Number(CONFIG && CONFIG[key]);
    return Number.isFinite(n) && n > 0 ? n : 1;
}

function settingsPegmanIsV3(skin, action, url) {
    if (url && /\/pegman_v2\//.test(url)) return false;
    if (typeof pegmanSkinVersion === 'function' && pegmanSkinVersion(skin) === 'v2') return false;
    if (url && /\/pegman_v3\//.test(url)) return true;
    return typeof pegmanSkinVersion !== 'function' || pegmanSkinVersion(skin) === 'v3';
}

function settingsPegmanAnimScale(action, skin, url) {
    return (action === 'dangling' || action === 'dropping') && settingsPegmanIsV3(skin, action, url) ? 1.5 : 1;
}

function settingsPegmanMetrics(action, skin, url) {
    if (action === 'rotating') {
        const delay = Math.max(40, Math.round(150 / animSpeed('PEGMAN_ROTATE_SPEED')));
        if (/\/pegman_v2\//.test(url) || pegmanResolvedIsV2(skin, 'rotating')) {
            return { frames: 16, fw: 49, fh: 52, delay };
        }
        return { frames: 16, fw: 60, fh: 60, delay };
    }
    return PEGMAN_V3_LAYOUT[action];
}

function startSettingsPegmanSwing(root, render) {
    // Maps stores horizontal lag in CSS pixels and velocity in px/ms.
    // Pointer moves displace the pivot, not the mass; keep velocity on reversal.
    const step = Math.max(4, Math.round(10 / animSpeed('PEGMAN_DANGLE_SPEED')));
    const clamp = x => Math.max(-20, Math.min(20, x));
    let lag = 0;
    let velocity = 0;
    let edge = 0;
    let drive = 0;
    let frame = 8;
    render(frame);

    const update = () => {
        // Both v3 and converted v2 sheets use poses 0..16, never row 17.
        const next = Math.round(8 + lag / 2.5);
        if (next !== frame) {
            frame = next;
            render(frame);
        }
        const moving = edge || Math.abs(lag) > 1 || Math.abs(velocity) > 0.05;
        if (moving && !root.__svtPegmanTimer) {
            root.__svtPegmanTimer = setTimeout(tick, step);
        } else if (!moving && root.__svtPegmanTimer) {
            clearTimeout(root.__svtPegmanTimer);
            root.__svtPegmanTimer = 0;
        }
    };
    const tick = () => {
        root.__svtPegmanTimer = 0;
        if (!root.isConnected) return;
        if (edge) {
            // On the map the pointer can keep pulling while the viewport pans.
            if (lag * edge > 18) drive = -edge;
            else if (lag * edge < 13) drive = edge;
            velocity = Math.max(-0.05, Math.min(0.05, velocity + drive * 0.01));
        } else {
            velocity -= (0.0045 * velocity + 0.009 ** 2 * lag) * step;
        }
        lag = clamp(lag + velocity * step);
        update();
    };
    root.__svtPegmanDragMove = (dx, pull) => {
        lag = clamp(lag - dx);
        edge = pull;
        update();
    };
}

function startSettingsPegman(root, opts = {}) {
    const el = root && root.querySelector('.svt-set-pegman');
    if (!el) return;
    const skin = settingsPegmanSkin(root);
    const box = 52;

    const home = { fall: 16 };
    const setSheet = (action, url, metrics = settingsPegmanMetrics(action, skin, url)) => {
        const scale = Math.min(box / metrics.fw, box / metrics.fh) * settingsPegmanAnimScale(action, skin, url);
        const w = Math.round(metrics.fw * scale);
        const h = Math.round(metrics.fh * scale);
        const cellW = Math.max(box, w);
        const cellH = Math.max(box, h);
        const offX = Math.round((cellW - w) / 2);
        const offY = Math.round((cellH - h) / 2);
        el.style.width = cellW + 'px';
        el.style.height = cellH + 'px';
        el.style.backgroundImage = 'url("' + url + '")';
        el.style.backgroundRepeat = 'no-repeat';
        el.style.backgroundSize = w + 'px ' + (h * metrics.frames) + 'px';
        el.dataset.action = action;
        return (frame, lift = 0) => {
            el.style.backgroundPosition = offX + 'px ' + (offY - frame * h) + 'px';
            const liftY = lift ? -lift : 0;
            el.style.transform = liftY ? `translate(-50%, calc(-50% + ${liftY}px))` : 'translate(-50%, -50%)';
        };
    };

    const playRotate = () => {
        stopSettingsPegman(root);
        settingsPegmanStartRotate(root, root.__svtPegmanToken, settingsPegmanSkin(root));
    };

    root.__svtPegmanDragStart = () => {
        stopSettingsPegman(root);
        root.classList.add('is-pegman-live');
        const seq = root.__svtPegmanToken;
        let currentFrame;
        let paint;
        // Accumulate movement even if a custom skin is still being converted.
        startSettingsPegmanSwing(root, frame => {
            currentFrame = frame;
            if (paint) paint(frame, home.fall);
        });
        probePegmanAsset(skin, 'dangling', url => {
            if (!root.isConnected || root.__svtPegmanToken !== seq) return;
            paint = setSheet('dangling', url);
            paint(currentFrame, home.fall);
        });
    };
    root.__svtPegmanDragEnd = () => {
        stopSettingsPegman(root);
        root.classList.add('is-pegman-live');
        const seq = root.__svtPegmanToken;
        probePegmanAsset(skin, 'dropping', url => {
            if (!root.isConnected || root.__svtPegmanToken !== seq) return;
            const metrics = settingsPegmanMetrics('dropping', skin, url);
            const scale = Math.min(box / metrics.fw, box / metrics.fh) * settingsPegmanAnimScale('dropping', skin, url);
            const w = Math.round(metrics.fw * scale);
            const h = Math.round(metrics.fh * scale);
            const start = el.getBoundingClientRect();
            el.style.width = box + 'px';
            el.style.height = box + 'px';
            el.style.transform = 'translate(-50%, -50%)';
            el.classList.add('is-dropping');
            const flyer = document.createElement('div');
            flyer.className = 'svt-set-pegman svt-set-pegman-fly';
            flyer.dataset.action = 'dropping';
            flyer.style.width = w + 'px';
            flyer.style.height = h + 'px';
            const flyLeft = start.left + (start.width - w) / 2;
            const flyTop = start.top + (start.height - h) / 2;
            flyer.style.left = flyLeft + 'px';
            flyer.style.top = flyTop + 'px';
            flyer.style.backgroundImage = 'url("' + url + '")';
            flyer.style.backgroundRepeat = 'no-repeat';
            flyer.style.backgroundSize = w + 'px ' + (h * metrics.frames) + 'px';
            document.body.appendChild(flyer);
            const paint = (frame) => {
                flyer.style.backgroundPosition = '0 ' + (-frame * h) + 'px';
            };
            const speed = animSpeed('PEGMAN_DROP_SPEED');
            const fallDist = Math.max(24, window.innerHeight - flyTop);
            const returnDist = flyTop + h;
            const fallMs = Math.max(220, (280 + fallDist * 1.15) / speed);
            const returnMs = Math.max(220, (280 + returnDist * 1.15) / speed);
            const frames = PEGMAN_V3_LAYOUT.dropping.frames;
            const started = performance.now();
            const tick = (now) => {
                if (!root.isConnected || root.__svtPegmanToken !== seq) {
                    flyer.remove();
                    return;
                }
                const elapsed = now - started;
                if (elapsed < fallMs) {
                    const t = elapsed / fallMs;
                    paint(Math.min(frames - 1, Math.floor(t * frames)));
                    flyer.style.top = (flyTop + fallDist * t * t) + 'px';
                    root.__svtPegmanRaf = requestAnimationFrame(tick);
                    return;
                }
                if (elapsed < fallMs + returnMs) {
                    const t = (elapsed - fallMs) / returnMs;
                    paint(Math.min(frames - 1, Math.floor(t * frames)));
                    flyer.style.top = (-h + returnDist * t * t) + 'px';
                    root.__svtPegmanRaf = requestAnimationFrame(tick);
                    return;
                }
                flyer.remove();
                el.classList.remove('is-dropping');
                playRotate();
            };
            tick(started);
        });
    };

    // Default URLs resolve synchronously without loading the sheet.
    for (const action of ['dangling', 'dropping']) {
        probePegmanAsset(skin, action, url => { new Image().src = url; });
    }
    if (!opts.skipRotate) playRotate();
}

function enableSettingsDrag(root) {
    const shell = root.querySelector('.svt-set-shell');
    const head = root.querySelector('.svt-set-head');
    if (!shell || !head) return;
    let drag = null;
    const place = (x, y) => {
        const inset = parseFloat(getComputedStyle(root).paddingLeft);
        const maxL = window.innerWidth - shell.offsetWidth - inset;
        const maxT = window.innerHeight - shell.offsetHeight - inset;
        shell.style.left = Math.max(inset, Math.min(maxL, x)) + 'px';
        shell.style.top = Math.max(inset, Math.min(maxT, y)) + 'px';
    };
    const onResize = () => {
        if (root.classList.contains('has-dragged')) place(shell.offsetLeft, shell.offsetTop);
    };
    const startDrag = (e) => {
        if (drag || e.button !== 0 || e.target.closest('button, input, select, a')) return;
        const rect = shell.getBoundingClientRect();
        drag = {
            id: e.pointerId, startX: e.clientX, lastX: e.clientX,
            dx: e.clientX - rect.left, dy: e.clientY - rect.top,
        };
        if (e.isTrusted) head.setPointerCapture(e.pointerId);
        shell.style.position = 'fixed';
        shell.style.left = rect.left + 'px';
        shell.style.top = rect.top + 'px';
        shell.style.margin = '0';
        shell.style.transform = 'none';
        root.classList.add('is-dragging', 'has-dragged');
        root.__svtPegmanDragStart?.();
        e.preventDefault();
    };
    const moveDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.lastX;
        drag.lastX = e.clientX;
        const nearEdge = e.clientX < 50 ? 1 : e.clientX > window.innerWidth - 50 ? -1 : 0;
        const pull = Math.abs(e.clientX - drag.startX) > 50 ? nearEdge : 0;
        root.__svtPegmanDragMove?.(dx, pull);
        place(e.clientX - drag.dx, e.clientY - drag.dy);
    };
    const endDrag = (e) => {
        if (!drag || (e.type !== 'blur' && e.pointerId !== drag.id)) return;
        drag = null;
        root.classList.remove('is-dragging');
        root.__svtPegmanDragEnd?.();
    };
    head.addEventListener('pointerdown', startDrag);
    head.addEventListener('lostpointercapture', endDrag);
    window.addEventListener('pointermove', moveDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('blur', endDrag);
    window.addEventListener('resize', onResize);
    root.__svtDragCleanup = () => {
        head.removeEventListener('pointerdown', startDrag);
        head.removeEventListener('lostpointercapture', endDrag);
        window.removeEventListener('pointermove', moveDrag);
        window.removeEventListener('pointerup', endDrag);
        window.removeEventListener('pointercancel', endDrag);
        window.removeEventListener('blur', endDrag);
        window.removeEventListener('resize', onResize);
        root.__svtDragCleanup = null;
    };
}
