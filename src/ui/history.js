const historyDownloadJob = {
    running: false,
    done: 0,
    total: 0,
    cancel: false,
};

function historyPaneHtml() {
    return `
        <section class="svt-set-pane" data-pane="history">
            <h3>${settingsIcon('history')}<span>History</span></h3>
            <div class="svt-hist-tabs">
                <button type="button" class="is-active" data-hist-tab="seen">Seen</button>
                <button type="button" data-hist-tab="bookmark">Bookmark</button>
            </div>
            <label class="svt-hist-search">${historyIcon('search')}<input id="svt-hist-query" type="search" placeholder="Filter by address"></label>
            <div class="svt-hist-toolbar">
                <span class="svt-hist-count" id="svt-hist-count">0 selected</span>
                <button type="button" data-hist-act="all">Select all</button>
                <button type="button" data-hist-act="invert">Invert</button>
                <select id="svt-hist-period">
                    <option value="">Select period</option>
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="week">Last 7 days</option>
                    <option value="month">Last 30 days</option>
                </select>
                <button type="button" data-hist-act="download">Download</button>
                <button type="button" data-hist-act="upload">Upload</button>
                <button type="button" data-hist-act="copy">Copy</button>
                <button type="button" data-hist-act="bookmark">Bookmark</button>
                <button type="button" data-hist-act="delete">Delete</button>
            </div>
            <div class="svt-hist-list" id="svt-hist-list"></div>
        </section>`;
}

function historySelectedIds(root) {
    return Array.from(root.querySelectorAll('.svt-hist-row.is-selected')).map((row) => row.dataset.id);
}

function historyVisibleRows(root) {
    return Array.from(root.querySelectorAll('.svt-hist-row'));
}

function setHistoryStatus(text) {
    const status = document.querySelector('#svt-settings .svt-set-status span');
    if (status) status.textContent = text;
}

function renderHistoryProgress(done, total, title) {
    const ratio = total ? Math.round(done / total * 100) : 0;
    const label = title + ' ' + done + ' / ' + total;
    const settings = document.getElementById('svt-settings');
    if (settings) {
        setHistoryStatus(label);
        settings.classList.add('is-busy');
    }
    let toast = document.getElementById('svt-hist-progress');
    if (!settings || settings.classList.contains('is-leaving')) {
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'svt-hist-progress';
            toast.innerHTML = '<span></span><div class="svt-hist-progress-bar"><i></i></div><button type="button" aria-label="Close">×</button>';
            toast.querySelector('button').addEventListener('click', () => toast.remove());
            document.body.appendChild(toast);
        }
        toast.querySelector('span').textContent = done + ' / ' + total;
        toast.querySelector('i').style.width = ratio + '%';
        toast.hidden = false;
    } else if (toast) {
        toast.remove();
    }
}

function finishHistoryProgress(text) {
    const settings = document.getElementById('svt-settings');
    settings?.classList.remove('is-busy');
    if (settings) setHistoryStatus(text);
    const toast = document.getElementById('svt-hist-progress');
    if (toast) {
        toast.querySelector('span').textContent = text;
        toast.querySelector('i').style.width = '100%';
        setTimeout(() => toast.remove(), 2200);
    } else if (!settings) {
        showToast(text);
    }
}

function renderHistoryList(root) {
    const list = root.querySelector('#svt-hist-list');
    if (!list) return;
    const kind = root.dataset.histView || 'seen';
    const query = root.querySelector('#svt-hist-query')?.value || '';
    const rows = listHistory(kind, query);
    if (!rows.length) {
        list.innerHTML = '<p class="svt-hist-empty">No locations yet.</p>';
        syncHistorySelection(root);
        return;
    }
    const groups = [];
    let current = null;
    for (const rec of rows) {
        const stamp = kind === 'bookmark' ? rec.bookAt : rec.seenAt;
        const label = historyGroupLabel(stamp);
        if (!current || current.label !== label) {
            current = { label, rows: [] };
            groups.push(current);
        }
        current.rows.push(rec);
    }
    list.innerHTML = groups.map((group) => `
        <section class="svt-hist-group">
            <header>
                <button type="button" data-hist-group="${group.label}">${group.label}</button>
                <span>${group.rows.length}</span>
            </header>
            ${group.rows.map((rec) => historyRowHtml(rec, kind)).join('')}
        </section>`).join('');
    list.querySelectorAll('.svt-hist-thumb').forEach((img) => {
        img.addEventListener('error', () => {
            const fallback = img.dataset.fallback;
            if (fallback && img.src !== fallback) img.src = fallback;
            else img.remove();
        });
    });
    syncHistorySelection(root);
}

function syncHistorySelection(root) {
    const count = root.querySelector('#svt-hist-count');
    if (count) count.textContent = historySelectedIds(root).length + ' selected';
    root.querySelectorAll('.svt-hist-group').forEach((group) => {
        const rows = Array.from(group.querySelectorAll('.svt-hist-row'));
        const selected = rows.filter((row) => row.classList.contains('is-selected')).length;
        const all = rows.length > 0 && selected === rows.length;
        const partial = selected > 0 && !all;
        group.classList.toggle('is-selected', all);
        group.classList.toggle('is-partial', partial);
    });
}

function historyRowHtml(rec, kind) {
    const address = historyAddress(rec);
    const time = formatHistoryTime(kind === 'bookmark' ? rec.bookAt : rec.seenAt);
    const starOn = rec.bookAt ? ' is-on' : '';
    const actions = kind === 'bookmark'
        ? `<button type="button" data-hist-row="enter" title="Enter">${historyIcon('enter')}</button>
           <button type="button" data-hist-row="copy" title="Copy short link">${historyIcon('copy')}</button>
           <button type="button" data-hist-row="upload" title="Upload to Map Making">${historyIcon('upload')}</button>
           <button type="button" data-hist-row="download" title="Download panorama">${historyIcon('download')}</button>
           <button type="button" data-hist-row="delete" title="Delete">${historyIcon('trash')}</button>`
        : `<button type="button" data-hist-row="enter" title="Enter">${historyIcon('enter')}</button>
           <button type="button" data-hist-row="copy" title="Copy short link">${historyIcon('copy')}</button>
           <button type="button" data-hist-row="upload" title="Upload to Map Making">${historyIcon('upload')}</button>
           <button type="button" data-hist-row="download" title="Download panorama">${historyIcon('download')}</button>
           <button type="button" data-hist-row="bookmark" class="svt-hist-star${starOn}" title="Bookmark">${historyIcon('star')}</button>
           <button type="button" data-hist-row="delete" title="Delete">${historyIcon('trash')}</button>`;
    return `<article class="svt-hist-row" data-id="${rec.id}">
        <img class="svt-hist-thumb" alt="" src="${historyThumbUrl(rec)}" data-fallback="${historyThumbUrl(rec, true)}">
        <div class="svt-hist-meta">
            <strong title="${address.replace(/"/g, '&quot;')}">${address}</strong>
            <span>${time}</span>
        </div>
        <div class="svt-hist-actions">${actions}</div>
    </article>`;
}

async function copyHistoryShortLink(rec) {
    const link = await getShortUrl(rec);
    if (!link) return;
    GM_setClipboard(link, 'text');
    showToast('Copy Succeeded ✔️');
}

async function downloadHistoryRecords(records) {
    if (!records.length) return;
    const zoom = await showSvtDownloadPanel();
    if (!zoom) return;
    historyDownloadJob.running = true;
    historyDownloadJob.cancel = false;
    historyDownloadJob.done = 0;
    historyDownloadJob.total = records.length;
    renderHistoryProgress(0, records.length, 'Downloading');
    for (const rec of records) {
        if (historyDownloadJob.cancel) break;
        const gpsTag = formatLatLng(rec.lat, rec.lng);
        const timeTag = rec.year ? rec.year + '-' + rec.month : rec.id.slice(0, 8);
        try {
            await downloadPanoramaImage(rec.id, gpsTag + '(' + timeTag + ').jpg', rec.w, rec.h, {
                zoom: parseInt(zoom, 10),
                panoType: rec.type || 2,
                saveAs: records.length === 1,
                quiet: true,
            });
        } catch (e) {}
        historyDownloadJob.done += 1;
        renderHistoryProgress(historyDownloadJob.done, historyDownloadJob.total, 'Downloading');
    }
    historyDownloadJob.running = false;
    finishHistoryProgress(historyDownloadJob.cancel ? 'Download cancelled' : 'Download completed');
}

function showHistoryUploadPanel(records) {
    return new Promise(async (resolve) => {
        if (CONFIG.MAP_MAKING_API_KEY === 'PASTE_YOUR_KEY_HERE') {
            showToast('API key required');
            resolve(false);
            return;
        }
        if (!MAP_LIST) {
            try { MAP_LIST = await getMaps(); } catch (e) { MAP_LIST = null; }
        }
        if (!MAP_LIST) {
            showToast('Could not load maps');
            resolve(false);
            return;
        }
        document.getElementById('svt-hist-upload')?.remove();
        const panel = document.createElement('div');
        panel.id = 'svt-hist-upload';
        const maps = MAP_LIST.filter((m) => !m.archivedAt);
        const tags = previousTags.slice();
        panel.innerHTML = `
            <div class="svt-hist-upload-backdrop" data-hist-upload-close></div>
            <div class="svt-hist-upload-shell" role="dialog" aria-modal="true">
                <header><strong>Upload to Map Making</strong><button type="button" data-hist-upload-close>×</button></header>
                <label>Map<select id="svt-hist-map">${maps.map((m) => `<option value="${m.id}" ${String(m.id) === String(previousMapId) ? 'selected' : ''}>${m.name}</option>`).join('')}</select></label>
                <div class="svt-hist-tags">${tags.length ? tags.map((tag) => `<button type="button" class="is-on" data-tag="${tag}">${tag}</button>`).join('') : '<span>No previous tags</span>'}</div>
                <footer>
                    <button type="button" class="ghost" data-hist-upload-close>Cancel</button>
                    <button type="button" class="primary" data-hist-upload-go>Upload ${records.length}</button>
                </footer>
            </div>`;
        document.body.appendChild(panel);
        panel.querySelectorAll('[data-tag]').forEach((btn) => {
            btn.addEventListener('click', () => btn.classList.toggle('is-on'));
        });
        const finish = (ok) => {
            panel.remove();
            resolve(ok);
        };
        panel.querySelectorAll('[data-hist-upload-close]').forEach((node) => node.addEventListener('click', () => finish(false)));
        panel.querySelector('[data-hist-upload-go]').addEventListener('click', async () => {
            const mapId = parseInt(panel.querySelector('#svt-hist-map').value, 10);
            const chosen = Array.from(panel.querySelectorAll('[data-tag].is-on')).map((btn) => btn.dataset.tag);
            previousMapId = mapId;
            GM_setValue('previousMapId', JSON.stringify(previousMapId));
            try {
                await importLocations(mapId, records.map((rec) => ({
                    id: -1,
                    location: { lat: rec.lat, lng: rec.lng },
                    panoId: rec.id,
                    heading: rec.heading ?? 0,
                    pitch: rec.pitch ?? 0,
                    zoom: rec.zoom ?? 0,
                    tags: chosen,
                    flags: rec.id ? 1 : 0,
                })));
                showToast('Import Succeeded ✔️');
                finish(true);
            } catch (e) {
                finish(false);
            }
        });
    });
}

function bindHistoryPane(root) {
    root.dataset.histView = 'seen';
    renderHistoryList(root);
    root.querySelector('#svt-hist-query')?.addEventListener('input', () => renderHistoryList(root));
    root.querySelector('#svt-hist-period')?.addEventListener('change', (e) => {
        const period = e.target.value;
        if (!period) return;
        const [from, to] = historyPeriodRange(period);
        const kind = root.dataset.histView || 'seen';
        historyVisibleRows(root).forEach((row) => {
            const rec = getHistoryRecord(row.dataset.id);
            const stamp = kind === 'bookmark' ? rec?.bookAt : rec?.seenAt;
            row.classList.toggle('is-selected', stamp >= from && stamp < to);
        });
        syncHistorySelection(root);
        e.target.value = '';
    });
    root.addEventListener('click', async (e) => {
        const tab = e.target.closest('button[data-hist-tab]');
        if (tab) {
            root.dataset.histView = tab.dataset.histTab;
            root.querySelectorAll('button[data-hist-tab]').forEach((btn) => btn.classList.toggle('is-active', btn === tab));
            renderHistoryList(root);
            return;
        }
        const group = e.target.closest('button[data-hist-group]');
        if (group) {
            const rows = Array.from(group.closest('.svt-hist-group')?.querySelectorAll('.svt-hist-row') || []);
            const on = rows.some((row) => !row.classList.contains('is-selected'));
            rows.forEach((row) => row.classList.toggle('is-selected', on));
            syncHistorySelection(root);
            return;
        }
        const rowAct = e.target.closest('[data-hist-row]')?.dataset.histRow;
        const row = e.target.closest('.svt-hist-row');
        if (row && rowAct) {
            const rec = getHistoryRecord(row.dataset.id);
            if (!rec) return;
            if (rowAct === 'enter') window.location.href = historyMapsUrl(rec);
            else if (rowAct === 'copy') copyHistoryShortLink(rec);
            else if (rowAct === 'bookmark') {
                setHistoryBookmark([rec.id], !rec.bookAt);
                renderHistoryList(root);
            } else if (rowAct === 'delete') {
                deleteHistoryRecords([rec.id], root.dataset.histView);
                renderHistoryList(root);
            } else if (rowAct === 'download') downloadHistoryRecords([rec]);
            else if (rowAct === 'upload') showHistoryUploadPanel([rec]);
            return;
        }
        if (row) {
            row.classList.toggle('is-selected');
            syncHistorySelection(root);
            return;
        }
        const act = e.target.closest('[data-hist-act]')?.dataset.histAct;
        if (!act) return;
        const visible = historyVisibleRows(root);
        if (act === 'all') {
            visible.forEach((item) => item.classList.add('is-selected'));
            syncHistorySelection(root);
            return;
        }
        if (act === 'invert') {
            visible.forEach((item) => {
                const on = !item.classList.contains('is-selected');
                item.classList.toggle('is-selected', on);
            });
            syncHistorySelection(root);
            return;
        }
        const ids = historySelectedIds(root);
        const records = ids.map(getHistoryRecord).filter(Boolean);
        if (!records.length) {
            showToast('Select locations first');
            return;
        }
        if (act === 'copy') {
            GM_setClipboard(JSON.stringify(records.map(historyExportItem)), 'text');
            showToast('Copy Succeeded ✔️');
        } else if (act === 'delete') {
            deleteHistoryRecords(ids, root.dataset.histView);
            renderHistoryList(root);
        } else if (act === 'bookmark') {
            setHistoryBookmark(ids, true);
            renderHistoryList(root);
        } else if (act === 'download') downloadHistoryRecords(records);
        else if (act === 'upload') showHistoryUploadPanel(records);
    });
}
