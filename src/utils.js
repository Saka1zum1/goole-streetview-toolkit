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
        const dialog = document.createElement('div');
        dialog.className = 'svt-dialog';
        dialog.innerHTML = `<div class="svt-dialog-backdrop"></div><div class="svt-dialog-shell" role="dialog" aria-modal="true">
            <div class="svt-dialog-title">${options.title || ''}</div>
            <div class="svt-dialog-content">${options.html || ''}</div>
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
        const lifetime = options.timer ?? 3500;
        if (lifetime > 0) setTimeout(() => finish(null, 'timer'), lifetime);
        dialog.querySelectorAll('select').forEach((select) => {
            select.addEventListener('change', () => finish(select.value, null));
        });
        if (typeof options.didOpen === 'function') options.didOpen();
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
