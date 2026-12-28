function showToast(title, timer = 1500) {
    const existing = document.getElementById('svt-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'svt-toast';
    toast.className = 'svt-toast';
    toast.textContent = title;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    setTimeout(() => {
        toast.classList.remove('is-visible');
        setTimeout(() => toast.remove(), 220);
    }, timer);
}

function svtDialog(options = {}) {
    return new Promise((resolve) => {
        if (options.loading) {
            const loading = document.createElement('div');
            loading.className = 'svt-dialog svt-dialog-loading';
            loading.innerHTML = `<div class="svt-dialog-shell"><div class="svt-dialog-spinner"></div><div class="svt-dialog-title">${options.title || 'Loading...'}</div></div>`;
            document.body.appendChild(loading);
            if (typeof options.didOpen === 'function') options.didOpen();
            resolve({ value: null, dismiss: null, element: loading });
            return;
        }
        const block = options.layout === 'block';
        const confirmText = options.confirmButtonText;
        const dialog = document.createElement('div');
        dialog.className = 'svt-dialog' + (block ? ' svt-dialog-block' : '');
        const actions = confirmText
            ? `<div class="svt-dialog-actions"><button type="button" class="svt-dialog-confirm">${confirmText}</button></div>`
            : '';
        dialog.innerHTML = `<div class="svt-dialog-backdrop"></div><div class="svt-dialog-shell" role="dialog" aria-modal="true">
            <div class="svt-dialog-stack">
            <div class="svt-dialog-title">${options.title || ''}</div>
            <div class="svt-dialog-content">${options.html || ''}</div>
            ${actions}
            </div>
        </div>`;
        document.body.appendChild(dialog);
        const finish = (value, dismiss) => {
            if (dialog.classList.contains('is-leaving')) return;
            dialog.classList.add('is-leaving');
            setTimeout(() => {
                dialog.remove();
                resolve({ value, dismiss });
            }, 220);
        };
        dialog.querySelector('.svt-dialog-backdrop')?.addEventListener('click', () => {
            if (options.allowOutsideClick !== false) finish(null, 'backdrop');
        });
        dialog.querySelector('.svt-dialog-confirm')?.addEventListener('click', () => finish(true, 'confirm'));
        const lifetime = options.timer != null ? options.timer : (confirmText ? 0 : 3500);
        if (lifetime > 0) setTimeout(() => finish(null, 'timer'), lifetime);
        dialog.querySelectorAll('select').forEach((select) => {
            select.addEventListener('change', () => finish(select.value, null));
        });
        if (typeof options.didOpen === 'function') options.didOpen();
    });
}

const osmAddressCache = new Map();

async function getAddressFromOSM(lat, lng) {
    const latN = Number(lat);
    const lngN = Number(lng);
    if (!Number.isFinite(latN) || !Number.isFinite(lngN)) return null;
    const key = latN.toFixed(5) + '_' + lngN.toFixed(5);
    if (osmAddressCache.has(key)) return osmAddressCache.get(key);
  let result = null;
    try {
        const url = 'https://nominatim.openstreetmap.org/reverse?format=json&lat=' + latN + '&lon=' + lngN + '&accept-language=en';
        const response = await fetch(url);
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        result = data && data.address && typeof data.address === 'object' ? data.address : null;
    } catch (e) {
        console.error('Error fetching address from OSM:', e);
        result = null;
    }
    osmAddressCache.set(key, result);
    return result;
}

function applyOsmAddressToTarget(target, osm) {
    if (!target || !osm || typeof osm !== 'object') return target;
    if (!target.country) {
        const code = osm.country_code ? String(osm.country_code).toUpperCase() : '';
        target.country = code || target.country;
    }
    if (!target.region) {
        target.region = osm.state || osm.region || osm.province || osm.territory || osm.county || target.region;
    }
    if (!target.locality) {
        target.locality = osm.city || osm.city_district || osm.town || osm.village || osm.hamlet || target.locality;
    }
    if (!target.road) target.road = osm.road || osm.street || osm.pedestrian || target.road;
    return target;
}

function needsOsmAddressFallback(target) {
    if (!CONFIG || !CONFIG.OSM_ADDRESS || !target) return false;
    if (!target.lat || !target.lng) return false;
    const missing = !target.country || !target.region || !target.locality;
    if (!missing) return false;
    const id = target.panoId || target.id;
    if (id && isThirdPartyPanoid(id)) return true;
    if (target.generation === 'ari') return true;
    return false;
}

async function fillOsmAddressIfNeeded(target) {
    if (!needsOsmAddressFallback(target)) return target;
    const osm = await getAddressFromOSM(target.lat, target.lng);
    applyOsmAddressToTarget(target, osm);
    return target;
}

function mmaApiKeyDialogHtml() {
    return `To save locations to <strong>Map Making App</strong>, configure your API key in Settings → Integration.<br><br>
    Create a key <a href="https://map-making.app/keys" target="_blank" rel="noopener noreferrer">on map-making.app</a>, then paste it into the <strong>MapMaking API key</strong> field.`;
}

async function promptMmaApiKeyDialog() {
    await svtDialog({
        title: 'API Key Required',
        layout: 'block',
        html: mmaApiKeyDialogHtml(),
        confirmButtonText: 'Got it',
        timer: 0,
        allowOutsideClick: true,
    });
}

function svtCloseDialogs() {
    document.querySelectorAll('.svt-dialog').forEach((dialog) => dialog.remove());
}

function gmRequest(options) {
    return new Promise((resolve, reject) => {
        try {
            GM_xmlhttpRequest({
                method: options.method || 'GET',
                url: options.url,
                responseType: options.responseType,
                onload: (res) => resolve(res),
                onerror: (err) => reject(err),
            });
        } catch (e) {
            reject(e);
        }
    });
}

function isThirdPartyPanoid(panoid) {
    const id = String(panoid || '');
    if (!id) return false;
    if (id.startsWith('CIHM0og')) return true;
    if (id.startsWith('AF1Q')) return true;
    if (id.startsWith('CAoS')) return true;
    return id.length > 22;
}

function panoMapsFrontend(panoid) {
    return isThirdPartyPanoid(panoid) ? 10 : 2;
}

function panoMetadataLooksValid(data, panoId) {
    const entry = data && data[1] && data[1][0];
    const id = entry && entry[1] && entry[1][1];
    if (!id || !Array.isArray(entry)) return false;
    if (panoId && String(id) !== String(panoId)) return false;
    return entry.length >= 10;
}

function placePanelAboveCoverageBar(panel) {
    if (!panel) return;
    const width = panel.offsetWidth || 420;
    const height = panel.offsetHeight || 240;
    const bar = document.getElementById('svt-cov-bar');
    const barRect = bar && bar.style.display !== 'none' ? bar.getBoundingClientRect() : null;
    let left = barRect ? barRect.left + barRect.width / 2 - width / 2 : (window.innerWidth - width) / 2;
    let top = barRect ? barRect.top - height - 8 : window.innerHeight - height - 86;
    left = Math.min(Math.max(8, left), Math.max(8, window.innerWidth - width - 8));
    top = Math.min(Math.max(8, top), Math.max(8, window.innerHeight - height - 8));
    panel.style.left = left + 'px';
    panel.style.top = top + 'px';
    panel.style.bottom = 'auto';
    panel.style.transform = 'none';
}
