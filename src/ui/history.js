const historyDownloadJob = {
    running: false,
    done: 0,
    total: 0,
    cancel: false,
};

const HISTORY_SEARCH_PAGE = 10;
const HISTORY_SEARCH_DEBOUNCE = 280;
const HISTORY_SEARCH_THROTTLE = 600;

function historyPaneHtml() {
    return `
        <section class="svt-set-pane" data-pane="history">
            <h3>${svtIcon('history')}<span>History</span></h3>
            <div class="svt-hist-tabs">
                <button type="button" class="is-active" data-hist-tab="seen">Seen</button>
                <button type="button" data-hist-tab="bookmark">Bookmark</button>
            </div>
            <label class="svt-hist-search">${svtIcon('search')}<input id="svt-hist-query" type="search" placeholder="Filter by address"></label>
            <div class="svt-hist-selection"><span class="svt-hist-count" id="svt-hist-count">0 selected</span></div>
            <div class="svt-hist-toolbar">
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

function historyUi(root) {
    if (!root.__svtHist) {
        root.__svtHist = {
            selected: new Set(),
            rows: [],
            rendered: 0,
            query: '',
            filling: false,
            fillViewport: false,
            searchArmed: false,
            searchTimer: 0,
            searchLast: 0,
            observer: null,
            thumbObserver: null,
        };
    }
    return root.__svtHist;
}

function historySelectedIds(root) {
    return Array.from(historyUi(root).selected);
}

function historyFilteredRows(root) {
    const kind = root.dataset.histView || 'seen';
    const query = historyUi(root).query;
    return listHistory(kind, query);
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

function historyPageSize(root) {
    const ui = historyUi(root);
    if (ui.query) return HISTORY_SEARCH_PAGE;
    const scroller = root.querySelector('.svt-set-main');
    const height = scroller?.clientHeight || 480;
    return Math.max(4, Math.ceil(height / 76) + 2);
}

function historyScroller(root) {
    return root.querySelector('.svt-set-main');
}

function bindHistoryThumb(img) {
    if (!img || img.dataset.bound) return;
    img.dataset.bound = '1';
    img.addEventListener('error', () => {
        const fallback = img.dataset.fallback;
        const alt = img.dataset.altthumb;
        if (fallback && img.src !== fallback) img.src = fallback;
        else if (alt && img.src !== alt) img.src = alt;
        else img.remove();
    });
}

function observeHistoryThumb(root, img) {
    const ui = historyUi(root);
    if (!ui.thumbObserver) {
        bindHistoryThumb(img);
        if (img.dataset.src) img.src = img.dataset.src;
        return;
    }
    ui.thumbObserver.observe(img);
}

function ensureHistoryObservers(root) {
    const ui = historyUi(root);
    const scroller = historyScroller(root);
    if (!ui.observer) {
        ui.observer = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            if (ui.query && !ui.searchArmed) return;
            ui.fillViewport = false;
            appendHistoryRows(root);
        }, { root: scroller, rootMargin: '160px 0px' });
    }
    if (!ui.thumbObserver) {
        ui.thumbObserver = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                const img = entry.target;
                if (entry.isIntersecting) {
                    bindHistoryThumb(img);
                    if (img.dataset.src && img.getAttribute('src') !== img.dataset.src) img.src = img.dataset.src;
                } else if (img.getAttribute('src')) {
                    img.removeAttribute('src');
                }
            }
        }, { root: scroller, rootMargin: '240px 0px' });
    }
}

function historySentinel(list) {
    let sentinel = list.querySelector('.svt-hist-sentinel');
    if (!sentinel) {
        sentinel = document.createElement('div');
        sentinel.className = 'svt-hist-sentinel';
        sentinel.setAttribute('aria-hidden', 'true');
    }
    list.appendChild(sentinel);
    return sentinel;
}

function renderHistoryList(root) {
    const list = root.querySelector('#svt-hist-list');
    if (!list) return;
    const ui = historyUi(root);
    ui.query = String(root.querySelector('#svt-hist-query')?.value || '').trim();
    ui.rows = historyFilteredRows(root);
    ui.rendered = 0;
    ui.filling = false;
    ui.fillViewport = true;
    ui.searchArmed = false;
    const scroller = historyScroller(root);
    if (scroller) scroller.scrollTop = 0;
    list.innerHTML = '';
    if (!ui.rows.length) {
        list.innerHTML = '<p class="svt-hist-empty">No locations yet.</p>';
        syncHistorySelection(root);
        return;
    }
    ensureHistoryObservers(root);
    appendHistoryRows(root, true);
}

function appendHistoryRows(root, reset) {
    const list = root.querySelector('#svt-hist-list');
    const ui = historyUi(root);
    if (!list || ui.filling) return;
    if (!reset && ui.rendered >= ui.rows.length) return;
    ui.filling = true;
    const page = historyPageSize(root);
    const next = Math.min(ui.rows.length, ui.rendered + page);
    const slice = ui.rows.slice(ui.rendered, next);
    const kind = root.dataset.histView || 'seen';
    const frag = document.createDocumentFragment();
    let group = list.querySelector('.svt-hist-group:last-of-type');
    for (const rec of slice) {
        const stamp = kind === 'bookmark' ? rec.bookAt : rec.seenAt;
        const label = historyGroupLabel(stamp);
        if (!group || group.dataset.label !== label) {
            group = document.createElement('section');
            group.className = 'svt-hist-group';
            group.dataset.label = label;
            const total = ui.rows.filter((item) => historyGroupLabel(kind === 'bookmark' ? item.bookAt : item.seenAt) === label).length;
            group.innerHTML = `<header><button type="button" data-hist-group="${label}">${label}</button><span>${total}</span></header>`;
            frag.appendChild(group);
        }
        group.insertAdjacentHTML('beforeend', historyRowHtml(rec, kind, ui.selected.has(rec.id)));
    }
    list.appendChild(frag);
    ui.rendered = next;
    list.querySelectorAll('.svt-hist-thumb').forEach((img) => observeHistoryThumb(root, img));
    const sentinel = historySentinel(list);
    if (ui.observer) {
        ui.observer.disconnect();
        if (ui.rendered < ui.rows.length) ui.observer.observe(sentinel);
        else sentinel.remove();
    }
    ui.filling = false;
    syncHistorySelection(root);
    const scroller = historyScroller(root);
    const sentinelVisible = scroller && sentinel.isConnected
        && sentinel.getBoundingClientRect().top < scroller.getBoundingClientRect().bottom + 160;
    const searchNeedsScroll = ui.query && scroller && scroller.scrollHeight <= scroller.clientHeight + 8;
    if (ui.rendered < ui.rows.length && ((ui.fillViewport && sentinelVisible) || searchNeedsScroll)) {
        appendHistoryRows(root);
        return;
    }
    ui.fillViewport = false;
}

function refreshHistoryMetaUi() {
    const root = document.getElementById('svt-settings');
    if (!root || !root.querySelector('[data-pane="history"]')?.classList.contains('is-active')) return;
    const ui = historyUi(root);
    if (ui.query) {
        renderHistoryList(root);
        return;
    }
    ui.rows = historyFilteredRows(root);
    root.querySelectorAll('.svt-hist-row').forEach((row) => {
        const rec = getHistoryRecord(row.dataset.id);
        if (!rec) return;
        const address = historyAddress(rec);
        const strong = row.querySelector('.svt-hist-meta strong');
        if (strong) {
            strong.textContent = address;
            strong.title = address;
        }
        const img = row.querySelector('.svt-hist-thumb');
        if (img) {
            img.dataset.src = historyThumbUrl(rec);
            img.dataset.fallback = historyThumbUrl(rec, true);
            img.dataset.altthumb = historyThumbPixelFallback(rec);
        }
    });
}

function syncHistorySelection(root) {
    const ui = historyUi(root);
    const count = root.querySelector('#svt-hist-count');
    if (count) count.textContent = ui.selected.size + ' selected';
    root.querySelectorAll('.svt-hist-row').forEach((row) => {
        row.classList.toggle('is-selected', ui.selected.has(row.dataset.id));
    });
    const kind = root.dataset.histView || 'seen';
    root.querySelectorAll('.svt-hist-group').forEach((group) => {
        const label = group.dataset.label;
        const ids = ui.rows.filter((rec) => historyGroupLabel(kind === 'bookmark' ? rec.bookAt : rec.seenAt) === label).map((rec) => rec.id);
        const selected = ids.filter((id) => ui.selected.has(id)).length;
        const all = ids.length > 0 && selected === ids.length;
        const partial = selected > 0 && !all;
        group.classList.toggle('is-selected', all);
        group.classList.toggle('is-partial', partial);
    });
}

function historyRowHtml(rec, kind, selected) {
    const address = historyAddress(rec);
    const time = formatHistoryTime(kind === 'bookmark' ? rec.bookAt : rec.seenAt);
    const starOn = rec.bookAt ? ' is-on' : '';
    const actions = kind === 'bookmark'
        ? `<button type="button" data-hist-row="enter" title="Enter">${svtIcon('enter')}</button>
           <button type="button" data-hist-row="copy" title="Copy short link">${svtIcon('copy')}</button>
           <button type="button" data-hist-row="upload" title="Upload to Map Making">${svtIcon('upload')}</button>
           <button type="button" data-hist-row="download" title="Download panorama">${svtIcon('download')}</button>
           <button type="button" data-hist-row="delete" title="Delete">${svtIcon('trash')}</button>`
        : `<button type="button" data-hist-row="enter" title="Enter">${svtIcon('enter')}</button>
           <button type="button" data-hist-row="copy" title="Copy short link">${svtIcon('copy')}</button>
           <button type="button" data-hist-row="upload" title="Upload to Map Making">${svtIcon('upload')}</button>
           <button type="button" data-hist-row="download" title="Download panorama">${svtIcon('download')}</button>
           <button type="button" data-hist-row="bookmark" class="svt-hist-star${starOn}" title="Bookmark">${svtIcon('star')}</button>
           <button type="button" data-hist-row="delete" title="Delete">${svtIcon('trash')}</button>`;
    const thumb = historyThumbUrl(rec);
    const thumbFb = historyThumbUrl(rec, true);
    const thumbAlt = historyThumbPixelFallback(rec);
    return `<article class="svt-hist-row${selected ? ' is-selected' : ''}" data-id="${rec.id}">
        <img class="svt-hist-thumb" alt="" data-src="${thumb}" data-fallback="${thumbFb}" data-altthumb="${thumbAlt || ''}" decoding="async">
        <div class="svt-hist-meta">
            <strong title="${address.replace(/"/g, '&quot;')}">${address}</strong>
            <span>${time}</span>
        </div>
        <div class="svt-hist-actions">${actions}</div>
    </article>`;
}

async function copyHistoryShortLink(rec) {
    await ensureHistoryMeta([rec.id]);
    const hydrated = getHistoryRecord(rec.id) || rec;
    const link = await getShortUrl(hydrated);
    if (!link) return;
    GM_setClipboard(link, 'text');
    showToast('Copy Succeeded ✔️');
}

async function downloadHistoryRecords(records) {
    if (!records.length) return;
    await ensureHistoryMeta(records.map((rec) => rec.id));
    records = records.map((rec) => getHistoryRecord(rec.id) || rec);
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
            await promptMmaApiKeyDialog();
            resolve(false);
            return;
        }
        await ensureHistoryMeta(records.map((rec) => rec.id));
        records = records.map((rec) => getHistoryRecord(rec.id) || rec);
        const addressLines = records.map((rec) => historyAddress(rec)).filter((line, index, list) => line && list.indexOf(line) === index);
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
                ${addressLines.length ? `<div class="svt-hist-upload-addrs">${addressLines.map((line) => `<span>${String(line).replace(/</g, '&lt;')}</span>`).join('')}</div>` : ''}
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

function scheduleHistorySearch(root) {
    const ui = historyUi(root);
    const now = Date.now();
    const run = () => {
        ui.searchTimer = 0;
        ui.searchLast = Date.now();
        renderHistoryList(root);
    };
    if (ui.searchTimer) clearTimeout(ui.searchTimer);
    if (now - ui.searchLast >= HISTORY_SEARCH_THROTTLE) {
        run();
        return;
    }
    ui.searchTimer = setTimeout(run, HISTORY_SEARCH_DEBOUNCE);
}

function bindHistoryPane(root) {
    root.dataset.histView = 'seen';
    const ui = historyUi(root);
    ui.selected.clear();
    root.querySelector('#svt-hist-query')?.addEventListener('input', () => scheduleHistorySearch(root));
    historyScroller(root)?.addEventListener('scroll', () => {
        const ui = historyUi(root);
        if (!ui.query) return;
        ui.searchArmed = true;
        const sentinel = root.querySelector('.svt-hist-sentinel');
        const scroller = historyScroller(root);
        if (sentinel && scroller && sentinel.getBoundingClientRect().top < scroller.getBoundingClientRect().bottom + 160) {
            appendHistoryRows(root);
        }
    }, { passive: true });
    root.querySelector('#svt-hist-period')?.addEventListener('change', (e) => {
        const period = e.target.value;
        if (!period) return;
        const [from, to] = historyPeriodRange(period);
        const kind = root.dataset.histView || 'seen';
        ui.selected.clear();
        historyFilteredRows(root).forEach((rec) => {
            const stamp = kind === 'bookmark' ? rec.bookAt : rec.seenAt;
            if (stamp >= from && stamp < to) ui.selected.add(rec.id);
        });
        syncHistorySelection(root);
        e.target.value = '';
    });
    root.addEventListener('click', async (e) => {
        const tab = e.target.closest('button[data-hist-tab]');
        if (tab) {
            root.dataset.histView = tab.dataset.histTab;
            root.querySelectorAll('button[data-hist-tab]').forEach((btn) => btn.classList.toggle('is-active', btn === tab));
            ui.selected.clear();
            renderHistoryList(root);
            return;
        }
        const group = e.target.closest('button[data-hist-group]');
        if (group) {
            const kind = root.dataset.histView || 'seen';
            const label = group.dataset.histGroup;
            const ids = historyFilteredRows(root)
                .filter((rec) => historyGroupLabel(kind === 'bookmark' ? rec.bookAt : rec.seenAt) === label)
                .map((rec) => rec.id);
            const on = ids.some((id) => !ui.selected.has(id));
            ids.forEach((id) => {
                if (on) ui.selected.add(id);
                else ui.selected.delete(id);
            });
            syncHistorySelection(root);
            return;
        }
        const rowAct = e.target.closest('[data-hist-row]')?.dataset.histRow;
        const row = e.target.closest('.svt-hist-row');
        if (row && rowAct) {
            let rec = getHistoryRecord(row.dataset.id);
            if (!rec) return;
            if (rowAct === 'enter') {
                await ensureHistoryMeta([rec.id]);
                rec = getHistoryRecord(rec.id) || rec;
                window.location.href = historyMapsUrl(rec);
            } else if (rowAct === 'copy') copyHistoryShortLink(rec);
            else if (rowAct === 'bookmark') {
                setHistoryBookmark([rec.id], !rec.bookAt);
                renderHistoryList(root);
            } else if (rowAct === 'delete') {
                deleteHistoryRecords([rec.id], root.dataset.histView);
                ui.selected.delete(rec.id);
                renderHistoryList(root);
            } else if (rowAct === 'download') downloadHistoryRecords([rec]);
            else if (rowAct === 'upload') showHistoryUploadPanel([rec]);
            return;
        }
        if (row) {
            if (ui.selected.has(row.dataset.id)) ui.selected.delete(row.dataset.id);
            else ui.selected.add(row.dataset.id);
            syncHistorySelection(root);
            return;
        }
        const act = e.target.closest('[data-hist-act]')?.dataset.histAct;
        if (!act) return;
        const filtered = historyFilteredRows(root);
        if (act === 'all') {
            filtered.forEach((rec) => ui.selected.add(rec.id));
            syncHistorySelection(root);
            return;
        }
        if (act === 'invert') {
            filtered.forEach((rec) => {
                if (ui.selected.has(rec.id)) ui.selected.delete(rec.id);
                else ui.selected.add(rec.id);
            });
            syncHistorySelection(root);
            return;
        }
        const ids = historySelectedIds(root);
        let records = ids.map(getHistoryRecord).filter(Boolean);
        if (!records.length) {
            showToast('Select locations first');
            return;
        }
        if (act === 'copy') {
            await ensureHistoryMeta(ids);
            records = ids.map(getHistoryRecord).filter(Boolean);
            GM_setClipboard(JSON.stringify(records.map(historyExportItem)), 'text');
            showToast('Copy Succeeded ✔️');
        } else if (act === 'delete') {
            deleteHistoryRecords(ids, root.dataset.histView);
            ids.forEach((id) => ui.selected.delete(id));
            renderHistoryList(root);
        } else if (act === 'bookmark') {
            setHistoryBookmark(ids, true);
            renderHistoryList(root);
        } else if (act === 'download') downloadHistoryRecords(records);
        else if (act === 'upload') showHistoryUploadPanel(records);
    });
}

function teardownHistoryPane(root) {
    const ui = root && root.__svtHist;
    if (!ui) return;
    if (ui.searchTimer) clearTimeout(ui.searchTimer);
    ui.observer?.disconnect();
    ui.thumbObserver?.disconnect();
    root.__svtHist = null;
}
