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
    const key = String(bind.key || '').length === 1 ? String(bind.key).toUpperCase() : String(bind.key || '');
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

function closeSettingsPanel() {
    const root = document.getElementById('svt-settings');
    if (!root || root.classList.contains('is-leaving')) return;
    root.classList.add('is-leaving');
    root.classList.remove('is-open');
    const finish = () => {
        if (!root.isConnected) return;
        stopSettingsPegman(root);
        if (root.__svtSnailRaf) cancelAnimationFrame(root.__svtSnailRaf);
        if (typeof root.__svtDragCleanup === 'function') root.__svtDragCleanup();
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

function settingsIcon(name) {
    const icons = {
        chrono: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
        measure: '<path d="M4 16l6-6 3 3 7-7"/><path d="M14 6h6v6"/>',
        integration: '<path d="M8 7h3v3H8z"/><path d="M13 14h3v3h-3z"/><path d="M11 8.5h4V12"/><path d="M9 12v3.5h4"/>',
        coverage: '<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
        overlay: '<path d="M4 16c4-8 12-8 16 0"/><circle cx="12" cy="16" r="2"/>',
        keybinds: '<rect x="3" y="7" width="18" height="11" rx="2"/><path d="M7 11h.01M11 11h.01M15 11h.01M8 14h8"/>',
        promotion: '<path d="M4 10h16v10H4z"/><path d="M3 7h18v3H3z"/><path d="M12 7v13"/><path d="M12 7H8.5a2.5 2.5 0 1 1 2.5-2.5C11 5.8 12 7 12 7z"/><path d="M12 7h3.5A2.5 2.5 0 1 0 13 4.5C13 5.8 12 7 12 7z"/>',
        about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
        close: '<path d="M7 7l10 10M17 7L7 17"/>',
        eyeOpen: '<path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5z"/><circle cx="12" cy="12" r="2.5"/>',
        eyeClosed: '<path d="M3 3l18 18"/><path d="M10.7 7.2A10.7 10.7 0 0 1 12 7c6 0 9.5 5 9.5 5a16 16 0 0 1-2.2 2.5"/><path d="M14.2 14.2A3 3 0 0 1 9.8 9.8"/><path d="M6.3 8.1A16 16 0 0 0 2.5 12S6 17 12 17c1.1 0 2.1-.2 3-.5"/>',
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;
}

function aboutIconSvg(name) {
    const icons = {
        magnifier: '<svg xmlns="http://www.w3.org/2000/svg" fill="#000000" viewBox="0 0 32 32" aria-hidden="true"><title>magnifier</title><path d="M29.156 29.961l-0.709 0.709c-0.785 0.784-2.055 0.784-2.838 0l-5.676-5.674c-0.656-0.658-0.729-1.644-0.281-2.412l-3.104-3.102c-1.669 1.238-3.728 1.979-5.965 1.979-5.54 0-10.031-4.491-10.031-10.031s4.491-10.032 10.031-10.032c5.541 0 10.031 4.491 10.031 10.032 0 2.579-0.98 4.923-2.58 6.7l3.035 3.035c0.768-0.447 1.754-0.375 2.41 0.283l5.676 5.674c0.784 0.785 0.784 2.056 0.001 2.839zM18.088 11.389c0-4.155-3.369-7.523-7.524-7.523s-7.524 3.367-7.524 7.523 3.368 7.523 7.523 7.523 7.525-3.368 7.525-7.523z"/></svg>',
        github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.41-4.04-1.41-.55-1.39-1.34-1.76-1.34-1.76-1.1-.75.08-.74.08-.74 1.21.08 1.85 1.25 1.85 1.25 1.08 1.84 2.84 1.31 3.53 1 .11-.78.42-1.31.76-1.61-2.66-.31-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.55.12-3.22 0 0 1.01-.32 3.3 1.23a11.4 11.4 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.67 1.67.25 2.92.13 3.22.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.47 5.92.43.37.81 1.08.81 2.18v3.24c0 .32.21.69.82.57A12 12 0 0 0 12 .5z"/></svg>',
        discord: '<svg fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.942 5.556a16.299 16.299 0 0 0-4.126-1.297c-.178.321-.385.754-.529 1.097a15.175 15.175 0 0 0-4.573 0 11.583 11.583 0 0 0-.535-1.097 16.274 16.274 0 0 0-4.129 1.3c-2.611 3.946-3.319 7.794-2.965 11.587a16.494 16.494 0 0 0 5.061 2.593 12.65 12.65 0 0 0 1.084-1.785 10.689 10.689 0 0 1-1.707-.831c.143-.106.283-.217.418-.331 3.291 1.539 6.866 1.539 10.118 0 .137.114.277.225.418.331-.541.326-1.114.606-1.71.832a12.52 12.52 0 0 0 1.084 1.785 16.46 16.46 0 0 0 5.064-2.595c.415-4.396-.709-8.209-2.973-11.589zM8.678 14.813c-.988 0-1.798-.922-1.798-2.045s.793-2.047 1.798-2.047 1.815.922 1.798 2.047c.001 1.123-.793 2.045-1.798 2.045zm6.644 0c-.988 0-1.798-.922-1.798-2.045s.793-2.047 1.798-2.047 1.815.922 1.798 2.047c0 1.123-.793 2.045-1.798 2.045z"/></svg>',
        greasyfork: '<svg viewBox="0 0 96 96" aria-hidden="true"><path fill="currentColor" stroke="#000" stroke-width="4" d="M44 29a6.364 6.364 0 0 1 0 9l36 36a3.25 3.25 0 0 1-6.5 6.5l-36-36a6.364 6.364 0 0 1-9 0l-19-19a1.768 1.768 0 0 1 0-2.5l13-13a1.768 1.768 0 0 1 2.5 0z"/></svg>',
    };
    return icons[name] || '';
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
    setCheck('svt-set-unofficial', cfg.UNOFFICIAL_COVERAGE);
    set('svt-set-filter', (cfg.COVERAGE_STYLE && cfg.COVERAGE_STYLE.filter) || 'all');
    set('svt-set-pegman', cfg.PEGMAN_STYLE || 'auto');
    fillCoverageStyleForm(root, { ...DEFAULT_COVERAGE_STYLE, ...(cfg.COVERAGE_STYLE || {}) });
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
        jump('measure');
        error.textContent = 'Accuracy must be a positive integer.';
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
        UNOFFICIAL_COVERAGE: checked('svt-set-unofficial'),
        COVERAGE_PREFERENCE: Number(val('svt-set-coverage')),
        OSM_ADDRESS: checked('svt-set-osm'),
        COVERAGE_STYLE: readCoverageStyleForm(root, true, val('svt-set-filter')),
        PEGMAN_STYLE: val('svt-set-pegman') || 'auto',
        KEYBINDS: keybinds,
    };
}

function enhanceSettingsSelects(root) {
    root.querySelectorAll('select:not([data-svt-custom])').forEach((select) => {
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
                    list.classList.remove('is-open');
                    sync();
                });
                list.appendChild(item);
            });
        };
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            root.querySelectorAll('.svt-set-options.is-open').forEach((open) => { if (open !== list) open.classList.remove('is-open'); });
            list.classList.toggle('is-open');
        });
        select.addEventListener('change', sync);
        sync();
    });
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
            <div class="svt-set-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            <div class="svt-set-grid" aria-hidden="true"></div>
            <div class="svt-set-scan" aria-hidden="true"></div>
            <div class="svt-set-beam" aria-hidden="true"></div>
            <div class="svt-set-orbit" aria-hidden="true"><i></i><i></i><i></i></div>
            <div class="svt-set-pegman" aria-hidden="true"></div>
            <header class="svt-set-head">
                <div class="svt-set-compass" aria-hidden="true">
                    <span></span><span></span><em></em><b></b>
                </div>
                <div class="svt-set-titles">
                    <p>Google Street View Toolkit</p>
                    <h2 id="svt-set-title">Configuration</h2>
                </div>
                <div class="svt-set-status"><i></i><span>Link stable</span></div>
                <button type="button" class="svt-set-close" data-act="close" aria-label="Close settings">${settingsIcon('close')}</button>
            </header>
            <div class="svt-set-body">
                <nav class="svt-set-nav" aria-label="Settings sections">
                    <button type="button" class="is-active" data-section="chrono">${settingsIcon('chrono')}<span>Chronograph</span></button>
                    <button type="button" data-section="measure">${settingsIcon('measure')}<span>Measure</span></button>
                    <button type="button" data-section="integration">${settingsIcon('integration')}<span>Integration</span></button>
                    <button type="button" data-section="overlay">${settingsIcon('overlay')}<span>Overlay</span></button>
                    <button type="button" data-section="coverage">${settingsIcon('coverage')}<span>Coverage</span></button>
                    <button type="button" data-section="keybinds">${settingsIcon('keybinds')}<span>Keybinds</span></button>
                    <button type="button" data-section="promotion">${settingsIcon('promotion')}<span>Promotion</span></button>
                    <button type="button" data-section="about">${settingsIcon('about')}<span>About</span></button>
                </nav>
                <div class="svt-set-main">
                    <section class="svt-set-pane is-active" data-pane="chrono">
                        <h3>${settingsIcon('chrono')}<span>Time imprint</span></h3>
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
                    </section>
                    <section class="svt-set-pane" data-pane="measure">
                        <h3>${settingsIcon('measure')}<span>Measure</span></h3>
                        <label>Accuracy (seconds)<input id="svt-set-accuracy" type="number" min="1" max="60" step="1"></label>
                        <label>Search radius (meters)<input id="svt-set-radius" type="number" min="5" max="200" step="1"></label>
                        <label>Length units<select id="svt-set-units">
                            <option value="METERS">Meters</option>
                            <option value="Imperial">Imperial</option>
                        </select></label>
                    </section>
                    <section class="svt-set-pane" data-pane="integration">
                        <h3>${settingsIcon('integration')}<span>Integration</span></h3>
                        <label>MapMaking API key<span class="svt-set-api-field"><input id="svt-set-api" type="password" autocomplete="off" placeholder="Enter your API key"><button type="button" class="svt-set-api-toggle" aria-label="Show API key" aria-pressed="false">${settingsIcon('eyeClosed')}</button></span></label>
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
                    <section class="svt-set-pane" data-pane="overlay">
                        <h3>${settingsIcon('overlay')}<span>Scene overlay</span></h3>
                        <label class="svt-set-row">Road name labels<span class="svt-set-switch"><input id="svt-set-labels" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">3D road name labels<span class="svt-set-switch"><input id="svt-set-labels-3d" type="checkbox"><i></i></span></label>
                        <label class="svt-set-row">Points of interest<span class="svt-set-switch"><input id="svt-set-poi" type="checkbox"><i></i></span></label>
                    </section>
                    <section class="svt-set-pane" data-pane="coverage">
                        <h3>${settingsIcon('coverage')}<span>Imagery coverage</span></h3>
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
                    <section class="svt-set-pane" data-pane="keybinds">
                        <h3>${settingsIcon('keybinds')}<span>Keybinds</span></h3>
                        ${KEYBIND_ACTIONS.map((action) => `
                        <label class="svt-set-row svt-set-bindrow">${action.label}
                            <span class="svt-set-bind">
                                <button type="button" class="svt-set-key" data-bind="${action.id}">Unset</button>
                                <span class="svt-set-switch"><input id="svt-set-bind-${action.id}" type="checkbox"><i></i></span>
                            </span>
                        </label>`).join('')}
                    </section>
                    <section class="svt-set-pane" data-pane="promotion">
                        <h3>${settingsIcon('promotion')}<span>Useful tools &amp; sites</span></h3>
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
                    <section class="svt-set-pane" data-pane="about">
                        <h3>${settingsIcon('about')}<span>About</span></h3>
                        <article class="svt-set-about-card">
                            <span class="svt-set-about-logo">${aboutIconSvg('magnifier')}</span>
                            <div class="svt-set-about-title">Google Street View Toolkit</div>
                            <div class="svt-set-about-version">Version 3.0.1</div>
                            <div class="svt-set-about-desc">Tools for exploring and enhancing Google Street View.</div>
                            <div class="svt-set-about-divider"></div>
                            <dl class="svt-set-about-info">
                                <div><dt>Author</dt><dd>KaKa</dd></div>
                                <div><dt>License</dt><dd>MIT</dd></div>
                                <div><dt>Platform</dt><dd>Tampermonkey / Violentmonkey</dd></div>
                            </dl>
                            <div class="svt-set-about-divider"></div>
                            <div class="svt-set-about-links">
                                <a href="https://github.com/Saka1zum1/goole-streetview-toolkit/" target="_blank" rel="noopener noreferrer">${aboutIconSvg('github')}<span>GitHub</span></a>
                                <a href="https://greasyfork.org/users/1179204" target="_blank" rel="noopener noreferrer">${aboutIconSvg('greasyfork')}<span>Greasy Fork</span></a>
                                <a href="https://discord.com/channels/867130388777926687/867130389222916158" target="_blank" rel="noopener noreferrer">${aboutIconSvg('discord')}<span>Discord</span></a>
                            </div>
                            <div class="svt-set-about-footer">Made for the Virtual Streets community</div>
                        </article>
                    </section>
                </div>
            </div>
            <footer class="svt-set-foot">
                <p class="svt-set-error" role="alert"></p>
                <button type="button" class="svt-set-btn ghost" data-act="reset">Restore defaults</button>
                <button type="button" class="svt-set-btn primary" data-act="save">Save configuration</button>
            </footer>
        </div>`;

    document.body.appendChild(root);
    const pegmanSelect = root.querySelector('#svt-set-pegman');
    if (pegmanSelect) {
        pegmanSelect.innerHTML = listPegmanSkins().map((skin) => `<option value="${skin.id}">${skin.label}</option>`).join('');
    }
    fillSettingsForm(root, CONFIG);
    enhanceSettingsSelects(root);
    pegmanSelect?.addEventListener('change', () => {
        root.dataset.pegmanPreview = pegmanSelect.value || 'auto';
        startSettingsPegman(root);
    });
    const apiInput = root.querySelector('#svt-set-api');
    const apiToggle = root.querySelector('.svt-set-api-toggle');
    if (apiInput && apiToggle) {
        apiToggle.addEventListener('click', () => {
            const show = apiInput.type === 'password';
            apiInput.type = show ? 'text' : 'password';
            apiToggle.setAttribute('aria-pressed', show ? 'true' : 'false');
            apiToggle.setAttribute('aria-label', show ? 'Hide API key' : 'Show API key');
            apiToggle.innerHTML = settingsIcon(show ? 'eyeOpen' : 'eyeClosed');
        });
    }
    bindCoverageStyleForm(root, getCoverageStyleConfig());
    startSettingsPegman(root);
    enableSettingsDrag(root);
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
            root.querySelectorAll('[data-section]').forEach((btn) => btn.classList.toggle('is-active', btn === nav));
            root.querySelectorAll('[data-pane]').forEach((pane) => pane.classList.toggle('is-active', pane.dataset.pane === nav.dataset.section));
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
            savePegmanStyle(next.PEGMAN_STYLE);
            scheduleMinimapMeasureRedraw();
            root.classList.add('is-saved');
            root.querySelector('.svt-set-status span').textContent = 'Configuration saved';
            setTimeout(closeSettingsPanel, 720);
        } else if (act === 'reset') {
            const resetConfig = { ...DEFAULT_CONFIG, COVERAGE_STYLE: { ...DEFAULT_COVERAGE_STYLE }, KEYBINDS: mergeKeybinds(DEFAULT_CONFIG.KEYBINDS) };
            GM_setValue('PANO_DETECTIVE_CONFIG', JSON.stringify(resetConfig));
            CONFIG = resetConfig;
            applyCoverageRuntime(resetConfig.COVERAGE_STYLE);
            savePegmanStyle(resetConfig.PEGMAN_STYLE || 'auto');
            scheduleMinimapMeasureRedraw();
            fillSettingsForm(root, CONFIG);
            startSettingsPegman(root);
            root.querySelector('.svt-set-error').textContent = '';
            root.querySelector('.svt-set-status span').textContent = 'Defaults restored';
        }
    });
}

function startSettingsSnail(root) {
    const snail = root.querySelector('.svt-set-snail');
    const shell = root.querySelector('.svt-set-shell');
    if (!snail || !shell) return;
    snail.style.left = '-9999px';
    snail.style.top = '-9999px';
    snail.style.opacity = '1';
    snail.style.visibility = 'visible';
    const started = performance.now();
    const duration = 96000;
    const halfSize = snail.offsetWidth ? snail.offsetWidth / 2 : 14;
    const tick = (now) => {
        if (!root.isConnected) return;
        const rect = shell.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
            root.__svtSnailRaf = requestAnimationFrame(tick);
            return;
        }
        const perimeter = 2 * (rect.width + rect.height);
        let distance = ((now - started) % duration) / duration * perimeter;
        let x, y, rotation;
        if (distance <= rect.width) {
            x = rect.right - distance;
            y = rect.top;
            rotation = 0;
        } else {
            distance -= rect.width;
            if (distance <= rect.height) {
                x = rect.left;
                y = rect.top + distance;
                rotation = 90;
            } else {
                distance -= rect.height;
                if (distance <= rect.width) {
                    x = rect.left + distance;
                    y = rect.bottom;
                    rotation = 180;
                } else {
                    distance -= rect.width;
                    x = rect.right;
                    y = rect.bottom - distance;
                    rotation = 270;
                }
            }
        }
        if (x === undefined || y === undefined) return;
        snail.style.position = 'fixed';
        snail.style.left = (x - halfSize) + 'px';
        snail.style.top = (y - halfSize) + 'px';
        snail.style.transform = 'rotate(' + rotation + 'deg)';
        root.__svtSnailRaf = requestAnimationFrame(tick);
    };
    root.__svtSnailRaf = requestAnimationFrame(tick);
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
    root.__svtPegmanToken = (root.__svtPegmanToken || 0) + 1;
}

function settingsPegmanSkin(root) {
    const id = root?.dataset?.pegmanPreview || (CONFIG && CONFIG.PEGMAN_STYLE);
    return !id || id === 'auto' ? 'default' : id;
}

function settingsPegmanMetrics(action, skin, url) {
    if (action === 'rotating') {
        if (/\/pegman_v2\//.test(url) || pegmanResolvedIsV2(skin, 'rotating')) {
            return { frames: 16, fw: 49, fh: 52, delay: 150 };
        }
        return { frames: 16, fw: 60, fh: 60, delay: 150 };
    }
    const layout = PEGMAN_V3_LAYOUT[action] || PEGMAN_V3_LAYOUT.dangling;
    const delay = action === 'dangling' ? 64 : 180;
    return { frames: layout.frames, fw: layout.fw, fh: layout.fh, delay };
}

function startSettingsPegman(root) {
    const el = root && root.querySelector('.svt-set-pegman');
    if (!el) return;
    stopSettingsPegman(root);
    const boot = root.__svtPegmanToken;
    const skin = settingsPegmanSkin(root);
    const box = 68;

    const home = { left: 50, bottom: 62, fall: 58 };
    const paint = (action, url, frame, metrics, lift) => {
        const scale = Math.min(box / metrics.fw, box / metrics.fh);
        const w = Math.round(metrics.fw * scale);
        const h = Math.round(metrics.fh * scale);
        let left = home.left;
        let bottom = home.bottom;
        if (action !== 'rotating' && metrics.fw === 75 && metrics.fh === 75) {
            const dropFoot = h * (1 - 123 / 150);
            const dropCx = w * (((45 + 83) / 2) / 150);
            const rotH = box;
            const rotFoot = rotH * (1 - 85 / 120);
            const rotCx = rotH * (((43 + 76) / 2) / 120);
            bottom = home.bottom + rotFoot - dropFoot;
            left = home.left + rotCx - dropCx;
        }
        el.style.width = w + 'px';
        el.style.height = h + 'px';
        el.style.left = left + 'px';
        el.style.bottom = bottom + 'px';
        el.style.backgroundImage = 'url("' + url + '")';
        el.style.backgroundRepeat = 'no-repeat';
        el.style.backgroundSize = w + 'px ' + (h * metrics.frames) + 'px';
        el.style.backgroundPosition = '0 ' + (-frame * h) + 'px';
        el.style.transform = lift ? 'translateY(' + (-lift) + 'px)' : 'none';
        el.dataset.action = action;
    };

    const beginSequence = (mode, horizontalDelta = 0, movementDistance = 0) => {
        stopSettingsPegman(root);
        const seq = root.__svtPegmanToken;
        const playFrames = (action, loop, done, lift) => {
            probePegmanAsset(skin, action, (url) => {
                if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                const metrics = settingsPegmanMetrics(action, skin, url);
                let frame = 0;
                const tick = () => {
                    if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                    paint(action, url, frame, metrics, lift || 0);
                    frame += 1;
                    if (frame < metrics.frames) {
                        root.__svtPegmanTimer = setTimeout(tick, metrics.delay);
                    } else if (loop) {
                        frame = 0;
                        root.__svtPegmanTimer = setTimeout(tick, metrics.delay);
                    } else {
                        root.__svtPegmanTimer = setTimeout(() => {
                            if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                            if (action === 'dangling') {
                                const middle = Math.floor((metrics.frames - 1) / 2);
                                let reverseFrame = metrics.frames - 1;
                                const reverse = () => {
                                    if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                                    paint(action, url, reverseFrame, metrics, lift || 0);
                                    if (reverseFrame > middle) {
                                        reverseFrame -= 1;
                                        root.__svtPegmanTimer = setTimeout(reverse, metrics.delay);
                                    }
                                };
                                reverse();
                                return;
                            }
                            if (done) done();
                        }, metrics.delay);
                    }
                };
                tick();
            });
        };
        const playDrop = (done) => {
            probePegmanAsset(skin, 'dropping', (url) => {
                if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                const metrics = settingsPegmanMetrics('dropping', skin, url);
                const duration = metrics.frames * metrics.delay;
                const started = performance.now();
                const tick = (now) => {
                    if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                    const elapsed = Math.min(duration, now - started);
                    const t = duration ? elapsed / duration : 1;
                    const eased = t * t;
                    const frame = Math.min(metrics.frames - 1, Math.floor(elapsed / metrics.delay));
                    paint('dropping', url, frame, metrics, home.fall * (1 - eased));
                    if (elapsed < duration) {
                        root.__svtPegmanRaf = requestAnimationFrame(tick);
                    } else {
                        root.__svtPegmanRaf = 0;
                        paint('dropping', url, metrics.frames - 1, metrics, 0);
                        if (done) done();
                    }
                };
                root.__svtPegmanRaf = requestAnimationFrame(tick);
            });
        };
        const playDanglingRoundTrip = (deltaX, distance) => {
            probePegmanAsset(skin, 'dangling', (url) => {
                if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                const metrics = settingsPegmanMetrics('dangling', skin, url);
                const middle = Math.floor((metrics.frames - 1) / 2);
                const lastPlayable = metrics.frames - 2;
                const frameDirection = deltaX < 0 ? 1 : deltaX > 0 ? -1 : 0;
                if (!frameDirection) return;
                const available = frameDirection > 0 ? lastPlayable - middle : middle;
                const requestedFrames = Math.max(1, Math.min(available, Math.round(distance / 2)));
                paint('dangling', url, middle, metrics, home.fall);

                const playSegment = (direction, steps, done) => {
                    const start = middle;
                    const limit = direction > 0
                        ? Math.min(lastPlayable, middle + steps)
                        : Math.max(0, middle - steps);
                    let frame = start;
                    const outward = () => {
                        if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                        paint('dangling', url, frame, metrics, home.fall);
                        if ((direction > 0 && frame < limit) || (direction < 0 && frame > limit)) {
                            frame += direction;
                            root.__svtPegmanTimer = setTimeout(outward, metrics.delay);
                        } else {
                            root.__svtPegmanTimer = setTimeout(returnMiddle, metrics.delay);
                        }
                    };
                    const returnMiddle = () => {
                        if (!root.isConnected || root.__svtPegmanToken !== seq) return;
                        paint('dangling', url, frame, metrics, home.fall);
                        if (frame !== middle) {
                            frame += frame > middle ? -1 : 1;
                            root.__svtPegmanTimer = setTimeout(returnMiddle, metrics.delay);
                        } else if (done) {
                            done();
                        }
                    };
                    outward();
                };

                playSegment(frameDirection, requestedFrames, () => {
                    playSegment(-frameDirection, requestedFrames, null);
                });
            });
        };
        const playRotate = () => playFrames('rotating', true, null, 0);
        if (mode === 'dangling') playDanglingRoundTrip(horizontalDelta, movementDistance);
        else if (mode === 'dropping') playDrop(playRotate);
        else playRotate();
    };

    root.__svtPegmanDragStart = (deltaX, distance) => beginSequence('dangling', deltaX, distance);
    root.__svtPegmanDragEnd = () => beginSequence('dropping');
    probePegmanSkinAssets(skin, () => {
        if (!root.isConnected || root.__svtPegmanToken !== boot) return;
        beginSequence('rotating');
    });
}

function enableSettingsDrag(root) {
    const shell = root.querySelector('.svt-set-shell');
    const head = root.querySelector('.svt-set-head');
    if (!shell || !head) return;
    let drag = null;
    const startDrag = (e) => {
        if (e.button !== 0 || e.target.closest('button, input, select, a')) return;
        const rect = shell.getBoundingClientRect();
        drag = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        drag.lastDanglingAt = 0;
        shell.style.position = 'fixed';
        shell.style.left = rect.left + 'px';
        shell.style.top = rect.top + 'px';
        shell.style.margin = '0';
        shell.style.transform = 'none';
        root.classList.add('is-dragging');
        if (typeof root.__svtPegmanDragStart === 'function') root.__svtPegmanDragStart();
        e.preventDefault();
    };
    const moveDrag = (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.lastX;
        const dy = e.clientY - drag.lastY;
        const moved = Math.hypot(dx, dy);
        if (moved >= 2) {
            drag.lastX = e.clientX;
            drag.lastY = e.clientY;
            const now = performance.now();
            if (now - drag.lastDanglingAt >= 30) {
                drag.lastDanglingAt = now;
                if (typeof root.__svtPegmanDragStart === 'function') root.__svtPegmanDragStart(dx, moved);
            }
        }
        const maxL = Math.max(8, window.innerWidth - shell.offsetWidth - 8);
        const maxT = Math.max(8, window.innerHeight - shell.offsetHeight - 8);
        const left = Math.min(maxL, Math.max(8, e.clientX - drag.dx));
        const top = Math.min(maxT, Math.max(8, e.clientY - drag.dy));
        shell.style.left = left + 'px';
        shell.style.top = top + 'px';
    };
    const endDrag = () => {
        if (!drag) return;
        drag = null;
        root.classList.remove('is-dragging');
        if (typeof root.__svtPegmanDragEnd === 'function') root.__svtPegmanDragEnd();
    };
    head.addEventListener('pointerdown', startDrag);
    window.addEventListener('pointermove', moveDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    root.__svtDragCleanup = () => {
        window.removeEventListener('pointermove', moveDrag);
        window.removeEventListener('pointerup', endDrag);
        window.removeEventListener('pointercancel', endDrag);
        root.__svtDragCleanup = null;
    };
}
