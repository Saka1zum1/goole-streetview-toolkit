function showCoverageReloadToast() {
    let toast = document.getElementById('svt-cov-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'svt-cov-toast';
        toast.innerHTML = '<span>Style saved. Reload the map to apply it.</span><button type="button" data-act="reload">Reload</button><button type="button" data-act="dismiss">Later</button>';
        toast.addEventListener('click', (e) => {
            const act = e.target.closest('button')?.dataset.act;
            if (act === 'reload') location.reload();
            else if (act === 'dismiss') toast.remove();
        });
        document.body.appendChild(toast);
    }
}

function closeCoverageStylePopup() {
    document.getElementById('svt-cov-panel')?.remove();
    document.removeEventListener('keydown', onCoverageStyleKeydown, true);
    document.removeEventListener('pointerdown', onCoverageStylePointerDown, true);
}

function onCoverageStylePointerDown(e) {
    const panel = document.getElementById('svt-cov-panel');
    if (!panel || panel.contains(e.target)) return;
    closeCoverageStylePopup();
}

function enableCoveragePanelDrag(panel) {
    const head = panel.querySelector('.svt-cov-head');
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

function onCoverageStyleKeydown(e) {
    if (e.key !== 'Escape' || !document.getElementById('svt-cov-panel')) return;
    e.preventDefault();
    e.stopPropagation();
    closeCoverageStylePopup();
}

function coverageStyleFormHtml() {
    return `
<label class="svt-cov-preset-row">Preset
  <select data-cov-preset>
    <option value="Default">Default (Google cyan)</option>
    <option value="SplitOfficialUnofficial">Split (blue / orange)</option>
    <option value="HighContrast">High contrast</option>
    <option value="Custom">Custom</option>
    <optgroup label="Color scheme">
      ${Object.keys(COVERAGE_COLOR_SCHEMES).map((name) => `<option value="scheme:${name}">${name.replace(/_/g, ' ')}</option>`).join('')}
    </optgroup>
  </select>
</label>
<div class="svt-cov-preview">
  <svg width="100%" height="36" viewBox="0 0 460 36">
    <line data-pv="off-halo" x1="12" y1="14" x2="150" y2="14" stroke-linecap="round"></line>
    <line data-pv="off-core" x1="12" y1="14" x2="150" y2="14" stroke-linecap="round"></line>
    <text x="81" y="32" text-anchor="middle" font-size="10" fill="#8eacb8">Coverage line</text>
    <line data-pv="un-halo" x1="168" y1="14" x2="306" y2="14" stroke-linecap="round"></line>
    <line data-pv="un-core" x1="168" y1="14" x2="306" y2="14" stroke-linecap="round"></line>
    <text x="237" y="32" text-anchor="middle" font-size="10" fill="#8eacb8">Photo path</text>
    <circle cx="400" cy="12" r="8" fill="#ffffff"></circle>
    <circle data-pv="dot-ring" cx="400" cy="12" r="6.5"></circle>
    <circle data-pv="dot-fill" cx="400" cy="12" r="3.5"></circle>
    <text x="400" y="32" text-anchor="middle" font-size="10" fill="#8eacb8">Photosphere</text>
  </svg>
</div>
<div class="svt-cov-cols">
  <section>
    <div class="svt-cov-title">Coverage line</div>
    <label>Core <input type="color" data-cov="officialCore"></label>
    <label>Halo <input type="color" data-cov="officialHalo"></label>
    <label>Core px <input type="number" data-cov="officialCoreWidth" min="0.5" max="12" step="0.5"></label>
    <label>Halo px <input type="number" data-cov="officialHaloWidth" min="0" max="16" step="0.5"></label>
    <label>Opacity <input type="number" data-cov="officialOpacity" min="0.1" max="1" step="0.05"></label>
  </section>
  <section>
    <div class="svt-cov-title">Photo path</div>
    <label>Core <input type="color" data-cov="unofficialCore"></label>
    <label>Halo <input type="color" data-cov="unofficialHalo"></label>
    <label>Core px <input type="number" data-cov="unofficialCoreWidth" min="0.5" max="10" step="0.5"></label>
    <label>Halo px <input type="number" data-cov="unofficialHaloWidth" min="0" max="14" step="0.5"></label>
    <label class="svt-cov-check"><input type="checkbox" data-cov="unofficialDashed"> Dashed</label>
  </section>
</div>
<div class="svt-cov-cols">
  <section>
    <div class="svt-cov-title">Photosphere</div>
    <label>Ring <input type="color" data-cov="photosphereRing"></label>
    <label>Fill <input type="color" data-cov="photosphereFill"></label>
  </section>
  <section>
    <div class="svt-cov-title">Low-zoom area</div>
    <label>Fill <input type="color" data-cov="areaColor"></label>
    <label>Opacity <input type="number" data-cov="areaOpacity" min="0" max="1" step="0.05"></label>
  </section>
</div>
<div class="svt-cov-checks">
  <label class="svt-cov-check"><input type="checkbox" data-cov="applyToAllThemes"> Satellite &amp; dark</label>
  <label class="svt-cov-check"><input type="checkbox" data-cov="blobbyLowZoom"> Blobby low zoom</label>
</div>`;
}

function coverageStyleField(root, name) {
    return root.querySelector('[data-cov="' + name + '"]');
}

function fillCoverageStyleForm(root, cfg) {
    const set = (name, value) => {
        const el = coverageStyleField(root, name);
        if (!el) return;
        if (el.type === 'checkbox') el.checked = !!value;
        else el.value = value;
    };
    const preset = root.querySelector('[data-cov-preset]');
    if (preset) {
        preset.value = (cfg.preset && (cfg.preset.indexOf('scheme:') === 0 || COVERAGE_STYLE_PRESETS[cfg.preset])) ? cfg.preset : 'Custom';
    }
    set('officialCore', cfg.officialCore);
    set('officialHalo', cfg.officialHalo);
    set('officialCoreWidth', cfg.officialCoreWidth);
    set('officialHaloWidth', cfg.officialHaloWidth);
    set('officialOpacity', cfg.officialOpacity);
    set('unofficialCore', cfg.unofficialCore);
    set('unofficialHalo', cfg.unofficialHalo);
    set('unofficialCoreWidth', cfg.unofficialCoreWidth);
    set('unofficialHaloWidth', cfg.unofficialHaloWidth);
    set('unofficialDashed', cfg.unofficialDashed !== false);
    set('photosphereRing', cfg.photosphereRing);
    set('photosphereFill', cfg.photosphereFill);
    set('areaColor', cfg.areaColor);
    set('areaOpacity', cfg.areaOpacity);
    set('blobbyLowZoom', !!cfg.blobbyLowZoom);
    set('applyToAllThemes', cfg.applyToAllThemes !== false);
    refreshCoverageStylePreview(root);
}

function refreshCoverageStylePreview(root) {
    const val = (name) => coverageStyleField(root, name)?.value;
    const op = Math.max(0.1, Math.min(1, Number(val('officialOpacity')) || 1));
    const paint = (halo, core, hColor, cColor, hWidth, cWidth, dashed) => {
        if (!halo || !core) return;
        halo.setAttribute('stroke', hColor);
        halo.setAttribute('stroke-width', String(Math.max(0, Number(hWidth) || 0)));
        halo.setAttribute('stroke-opacity', String(op));
        core.setAttribute('stroke', cColor);
        core.setAttribute('stroke-width', String(Math.max(0.5, Number(cWidth) || 1)));
        core.setAttribute('stroke-opacity', String(op));
        core.setAttribute('stroke-dasharray', dashed ? '4 6' : '');
    };
    paint(root.querySelector('[data-pv="off-halo"]'), root.querySelector('[data-pv="off-core"]'), val('officialHalo'), val('officialCore'), val('officialHaloWidth'), val('officialCoreWidth'), false);
    paint(root.querySelector('[data-pv="un-halo"]'), root.querySelector('[data-pv="un-core"]'), val('unofficialHalo'), val('unofficialCore'), val('unofficialHaloWidth'), val('unofficialCoreWidth'), coverageStyleField(root, 'unofficialDashed')?.checked);
    root.querySelector('[data-pv="dot-ring"]')?.setAttribute('fill', val('photosphereRing'));
    root.querySelector('[data-pv="dot-fill"]')?.setAttribute('fill', val('photosphereFill'));
}

function readCoverageStyleForm(root, enabled, filter) {
    const val = (name) => coverageStyleField(root, name)?.value;
    const checked = (name) => !!coverageStyleField(root, name)?.checked;
    return {
        enabled,
        filter: filter || getCoverageStyleConfig().filter,
        preset: root.querySelector('[data-cov-preset]')?.value || 'Custom',
        officialCore: val('officialCore'),
        officialHalo: val('officialHalo'),
        officialCoreWidth: Math.max(0.5, Math.min(12, Number(val('officialCoreWidth')) || 3)),
        officialHaloWidth: Math.max(0, Math.min(16, Number(val('officialHaloWidth')) || 0)),
        officialOpacity: Math.max(0.1, Math.min(1, Number(val('officialOpacity')) || 1)),
        unofficialCore: val('unofficialCore'),
        unofficialHalo: val('unofficialHalo'),
        unofficialCoreWidth: Math.max(0.5, Math.min(10, Number(val('unofficialCoreWidth')) || 2)),
        unofficialHaloWidth: Math.max(0, Math.min(14, Number(val('unofficialHaloWidth')) || 0)),
        unofficialDashed: checked('unofficialDashed'),
        photosphereRing: val('photosphereRing'),
        photosphereFill: val('photosphereFill'),
        areaColor: val('areaColor'),
        areaOpacity: Math.max(0, Math.min(1, Number(val('areaOpacity')) || 0.5)),
        applyToAllThemes: checked('applyToAllThemes'),
        blobbyLowZoom: checked('blobbyLowZoom'),
    };
}

function bindCoverageStyleForm(root, current) {
    const preset = root.querySelector('[data-cov-preset]');
    preset?.addEventListener('change', (e) => {
        const value = e.target.value;
        if (value.indexOf('scheme:') === 0) {
            const scheme = coverageSchemeStyle(value.slice(7));
            if (!scheme) return;
            fillCoverageStyleForm(root, { ...current, ...scheme, filter: current.filter, applyToAllThemes: current.applyToAllThemes });
        } else {
            const next = COVERAGE_STYLE_PRESETS[value];
            if (!next) return;
            fillCoverageStyleForm(root, { ...current, ...next, preset: value, applyToAllThemes: current.applyToAllThemes });
        }
    });
    root.addEventListener('input', (e) => {
        if (!e.target.closest('[data-cov], [data-cov-preset]')) return;
        if (preset && e.target !== preset) preset.value = 'Custom';
        refreshCoverageStylePreview(root);
    });
}

function applyCoverageRuntime(nextStyle, prevStyleKey) {
    saveCoverageStyleConfig(nextStyle);
    tryInstallCoverageLayerFilterHook();
    installCoverageStyleWorkerHook();
    refreshStreetViewCoverageLayer();
    refreshMinimapCoverageTiles();
    if (prevStyleKey && sxformsStyleKey(nextStyle) !== prevStyleKey) showCoverageReloadToast();
}

function showCoverageStylePopup() {
    const cur = getCoverageStyleConfig();
    const prevStyleKey = sxformsStyleKey(cur);
    closeCoverageStylePopup();
    closePegmanPicker();

    const root = document.createElement('div');
    root.id = 'svt-cov-panel';
    root.innerHTML = `
<div class="svt-cov-sheet" role="dialog" aria-label="Street View coverage style">
  <div class="svt-cov-head">
    <strong>Coverage line style</strong>
    <button type="button" data-act="close" aria-label="Close">×</button>
  </div>
  <div class="svt-cov-body">
    ${coverageStyleFormHtml()}
  </div>
  <div class="svt-cov-foot">
    <button type="button" data-act="save">Save</button>
    <button type="button" data-act="reset">Reset</button>
  </div>
</div>`;
    document.body.appendChild(root);
    fillCoverageStyleForm(root, cur);
    bindCoverageStyleForm(root, cur);
    enableCoveragePanelDrag(root);
    placePanelAboveCoverageBar(root);
    requestAnimationFrame(() => placePanelAboveCoverageBar(root));
    document.addEventListener('keydown', onCoverageStyleKeydown, true);
    document.addEventListener('pointerdown', onCoverageStylePointerDown, true);

    root.addEventListener('click', (e) => {
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (act === 'close') closeCoverageStylePopup();
        else if (act === 'save') {
            applyCoverageRuntime(readCoverageStyleForm(root, true, cur.filter), prevStyleKey);
            closeCoverageStylePopup();
        } else if (act === 'reset') {
            applyCoverageRuntime({ ...DEFAULT_COVERAGE_STYLE, filter: cur.filter }, prevStyleKey);
            closeCoverageStylePopup();
        }
    });
}

try {
    if (typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand('🗺️ Coverage Layer Style & Filter', () => showCoverageStylePopup());
        GM_registerMenuCommand('Toolkit Settings', () => showSettingsPopup());
    }
} catch (e) {}
