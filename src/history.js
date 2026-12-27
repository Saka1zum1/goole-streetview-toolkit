const HISTORY_STORE_KEY = 'SVT_HISTORY';
const SNAIL_STORE_KEY = 'SVT_SNAIL';

let historyState = null;
let historySaveTimer = 0;
let historyLastPano = '';

function historyLimits() {
    const max = Number(CONFIG && CONFIG.HISTORY_MAX);
    const days = Number(CONFIG && CONFIG.HISTORY_MAX_AGE_DAYS);
    return {
        max: Number.isFinite(max) && max > 0 ? Math.min(5000, Math.round(max)) : 500,
        days: Number.isFinite(days) && days >= 0 ? days : 90,
    };
}

function internHistoryText(table, value) {
    const text = String(value || '').trim();
    if (!text) return 0;
    const found = table.indexOf(text);
    if (found >= 0) return found + 1;
    table.push(text);
    return table.length;
}

function historyText(table, index) {
    return index > 0 ? (table[index - 1] || '') : '';
}

function unpackHistoryRow(row, table) {
    if (!Array.isArray(row) || !row[0]) return null;
    return {
        id: String(row[0]),
        lat: (row[1] || 0) / 1e6,
        lng: (row[2] || 0) / 1e6,
        heading: (row[3] || 0) / 100,
        pitch: (row[4] || 0) / 100,
        zoom: (row[5] || 0) / 100,
        region: historyText(table, row[6] || 0),
        locality: historyText(table, row[7] || 0),
        seenAt: (row[8] || 0) * 1000,
        bookAt: (row[9] || 0) * 1000,
        w: row[10] || 0,
        h: row[11] || 0,
        type: row[12] || 2,
        year: row[13] || 0,
        month: row[14] || 0,
    };
}

function packHistoryRow(rec, table) {
    return [
        rec.id,
        Math.round((rec.lat || 0) * 1e6),
        Math.round((rec.lng || 0) * 1e6),
        Math.round((rec.heading || 0) * 100),
        Math.round((rec.pitch || 0) * 100),
        Math.round((rec.zoom || 0) * 100),
        internHistoryText(table, rec.region),
        internHistoryText(table, rec.locality),
        rec.seenAt ? Math.round(rec.seenAt / 1000) : 0,
        rec.bookAt ? Math.round(rec.bookAt / 1000) : 0,
        rec.w || 0,
        rec.h || 0,
        rec.type || 2,
        rec.year || 0,
        rec.month || 0,
    ];
}

function emptyHistoryState() {
    return { byId: new Map(), seen: [], books: [] };
}

function historyCoordPart(n) {
    const scaled = Math.round(Number(n) * 1e6);
    return Number.isFinite(scaled) ? String(Math.trunc(scaled / 10)) : '0';
}

function historyCoordKey(lat, lng) {
    return historyCoordPart(lat) + ',' + historyCoordPart(lng);
}

function historyPov(rec) {
    const heading = Number(rec && rec.heading);
    const pitch = Number(rec && rec.pitch);
    const zoom = Number(rec && rec.zoom);
    return {
        heading: Number.isFinite(heading) ? heading : 0,
        pitch: Number.isFinite(pitch) ? Math.max(-90, Math.min(90, pitch)) : 0,
        zoom: Number.isFinite(zoom) ? zoom : 0,
    };
}

function uniqueHistoryIds(ids, state, stamp) {
    const seen = new Set();
    const next = [];
    for (const id of ids) {
        if (seen.has(id)) continue;
        const rec = state.byId.get(id);
        if (!rec || !rec[stamp]) continue;
        seen.add(id);
        next.push(id);
    }
    return next;
}

function findHistoryByCoord(state, lat, lng, exceptId) {
    const key = historyCoordKey(lat, lng);
    for (const rec of state.byId.values()) {
        if (exceptId && rec.id === exceptId) continue;
        if (historyCoordKey(rec.lat, rec.lng) === key) return rec;
    }
    return null;
}

function mergeHistoryRecords(keep, drop) {
    keep.seenAt = Math.max(keep.seenAt || 0, drop.seenAt || 0);
    keep.bookAt = Math.max(keep.bookAt || 0, drop.bookAt || 0);
    if ((drop.seenAt || 0) >= (keep.seenAt || 0)) {
        keep.heading = drop.heading;
        keep.pitch = drop.pitch;
        keep.zoom = drop.zoom;
        keep.lat = drop.lat;
        keep.lng = drop.lng;
        keep.region = drop.region || keep.region;
        keep.locality = drop.locality || keep.locality;
    }
    return keep;
}

function dedupeHistoryState(state) {
    const kept = [];
    for (const rec of [...state.byId.values()].sort((a, b) => (b.seenAt || 0) - (a.seenAt || 0))) {
        const twin = kept.find((item) => item.id === rec.id || historyCoordKey(item.lat, item.lng) === historyCoordKey(rec.lat, rec.lng));
        if (!twin) {
            kept.push(rec);
            continue;
        }
        mergeHistoryRecords(twin, rec);
        state.byId.delete(rec.id);
        state.seen = state.seen.filter((id) => id !== rec.id);
        state.books = state.books.filter((id) => id !== rec.id);
        if (twin.seenAt && !state.seen.includes(twin.id)) state.seen.push(twin.id);
        if (twin.bookAt && !state.books.includes(twin.id)) state.books.push(twin.id);
    }
    state.seen = uniqueHistoryIds(state.seen, state, 'seenAt');
    state.books = uniqueHistoryIds(state.books, state, 'bookAt');
}

function ensureHistoryDeduped() {
    const state = historyState || loadHistoryState();
    const before = state.byId.size + ':' + state.seen.join(',') + ':' + state.books.join(',');
    dedupeHistoryState(state);
    state.seen.sort((a, b) => (state.byId.get(b).seenAt || 0) - (state.byId.get(a).seenAt || 0));
    state.books.sort((a, b) => (state.byId.get(b).bookAt || 0) - (state.byId.get(a).bookAt || 0));
    const after = state.byId.size + ':' + state.seen.join(',') + ':' + state.books.join(',');
    if (after !== before) persistHistoryState();
    return state;
}

function loadHistoryState() {
    if (historyState) return historyState;
    historyState = emptyHistoryState();
    let raw = {};
    try {
        raw = window.JSON.parse(GM_getValue(HISTORY_STORE_KEY, '{}')) || {};
    } catch (e) {
        raw = {};
    }
    const table = Array.isArray(raw.a) ? raw.a : [];
    const rows = Array.isArray(raw.r) ? raw.r : [];
    for (const row of rows) {
        const rec = unpackHistoryRow(row, table);
        if (!rec) continue;
        const prev = historyState.byId.get(rec.id);
        if (prev) {
            const newer = (rec.seenAt || 0) >= (prev.seenAt || 0) ? rec : prev;
            newer.seenAt = Math.max(prev.seenAt || 0, rec.seenAt || 0);
            newer.bookAt = Math.max(prev.bookAt || 0, rec.bookAt || 0);
            historyState.byId.set(rec.id, newer);
            continue;
        }
        historyState.byId.set(rec.id, rec);
    }
    for (const rec of historyState.byId.values()) {
        if (rec.seenAt) historyState.seen.push(rec.id);
        if (rec.bookAt) historyState.books.push(rec.id);
    }
    const before = historyState.byId.size;
    dedupeHistoryState(historyState);
    historyState.seen.sort((a, b) => (historyState.byId.get(b).seenAt || 0) - (historyState.byId.get(a).seenAt || 0));
    historyState.books.sort((a, b) => (historyState.byId.get(b).bookAt || 0) - (historyState.byId.get(a).bookAt || 0));
    pruneHistoryState();
    if (historyState.byId.size !== before) persistHistoryState();
    return historyState;
}

function persistHistoryState() {
    const state = historyState || loadHistoryState();
    dedupeHistoryState(state);
    const table = [];
    const rows = [];
    for (const rec of state.byId.values()) rows.push(packHistoryRow(rec, table));
    GM_setValue(HISTORY_STORE_KEY, JSON.stringify({ v: 1, a: table, r: rows }));
}

function scheduleHistorySave(delay) {
    if (historySaveTimer) return;
    historySaveTimer = setTimeout(() => {
        historySaveTimer = 0;
        persistHistoryState();
    }, delay == null ? 180 : delay);
}

function pruneHistoryState() {
    const state = historyState || loadHistoryState();
    const { max, days } = historyLimits();
    const cutoff = days > 0 ? Date.now() - days * 86400000 : 0;
    state.seen = state.seen.filter((id) => {
        const rec = state.byId.get(id);
        if (!rec || !rec.seenAt) return false;
        if (cutoff && rec.seenAt < cutoff) {
            rec.seenAt = 0;
            if (!rec.bookAt) state.byId.delete(id);
            return false;
        }
        return true;
    });
    while (state.seen.length > max) {
        const id = state.seen.pop();
        const rec = state.byId.get(id);
        if (!rec) continue;
        rec.seenAt = 0;
        if (!rec.bookAt) state.byId.delete(id);
    }
    state.books = state.books.filter((id) => state.byId.get(id)?.bookAt);
}

function historyAddress(rec) {
    return [rec.locality, rec.region].filter(Boolean).join(', ') || rec.id;
}

function historyThumbUrl(rec, fallback) {
    const pov = fallback ? { heading: 0, pitch: 0, zoom: 0 } : historyPov(rec);
    const fov = Math.max(30, Math.min(120, 180 / Math.pow(2, pov.zoom)));
    return 'https://streetviewpixels-pa.googleapis.com/v1/thumbnail?panoid=' + encodeURIComponent(rec.id)
        + '&cb_client=maps_sv.share&w=640&h=240&yaw=' + pov.heading + '&pitch=' + pov.pitch + '&thumbfov=' + fov;
}

function historyMapsUrl(rec) {
    const pov = historyPov(rec);
    const fov = 180 / Math.pow(2, pov.zoom);
    const tilt = pov.pitch + 90;
    return 'https://www.google.com/maps/@' + rec.lat + ',' + rec.lng + ',3a,' + fov + 'y,'
        + pov.heading + 'h,' + tilt + 't/data=!3m6!1e1!3m4!1s' + encodeURIComponent(rec.id)
        + '!2e0!7i16384!8i8192';
}

function historyExportItem(rec) {
    const pov = historyPov(rec);
    return {
        lat: rec.lat,
        lng: rec.lng,
        heading: pov.heading,
        pitch: pov.pitch,
        zoom: pov.zoom,
        panoId: rec.id,
    };
}

function listHistory(kind, query) {
    const state = ensureHistoryDeduped();
    pruneHistoryState();
    const ids = kind === 'bookmark' ? state.books : state.seen;
    const needle = String(query || '').trim().toLowerCase();
    const rows = [];
    const seenIds = new Set();
    const seenCoords = new Set();
    for (const id of ids) {
        const rec = state.byId.get(id);
        if (!rec || seenIds.has(rec.id)) continue;
        const coord = historyCoordKey(rec.lat, rec.lng);
        if (seenCoords.has(coord)) continue;
        if (needle && !historyAddress(rec).toLowerCase().includes(needle) && !rec.id.toLowerCase().includes(needle)) continue;
        seenIds.add(rec.id);
        seenCoords.add(coord);
        rows.push(rec);
    }
    return rows;
}

function getHistoryRecord(id) {
    return loadHistoryState().byId.get(id) || null;
}

function recordStreetViewVisit(location, pov) {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_AUTO_HISTORY')) return;
    if (!location || !location.panoId) return;
    const state = loadHistoryState();
    const now = Date.now();
    let rec = state.byId.get(location.panoId) || null;
    const twin = findHistoryByCoord(state, location.lat, location.lng, rec && rec.id);
    if (rec && twin) {
        mergeHistoryRecords(rec, twin);
        state.byId.delete(twin.id);
        state.seen = state.seen.filter((id) => id !== twin.id);
        state.books = state.books.filter((id) => id !== twin.id);
        if (rec.bookAt && !state.books.includes(rec.id)) state.books.unshift(rec.id);
    }
    if (!rec) rec = twin;
    if (rec && rec.id !== location.panoId) {
        const oldId = rec.id;
        state.byId.delete(oldId);
        state.seen = state.seen.filter((id) => id !== oldId);
        state.books = state.books.map((id) => id === oldId ? location.panoId : id);
        rec.id = location.panoId;
    }
    rec = rec || { id: location.panoId, bookAt: 0 };
    rec.lat = location.lat;
    rec.lng = location.lng;
    rec.heading = historyPov({ heading: pov && pov.heading != null ? pov.heading : (location.heading || location.originHeading) }).heading;
    rec.pitch = historyPov({ pitch: pov && pov.pitch != null ? pov.pitch : location.pitch }).pitch;
    rec.zoom = historyPov({ zoom: pov && pov.zoom != null ? pov.zoom : location.zoom }).zoom;
    rec.region = location.region || rec.region || '';
    rec.locality = location.locality || rec.locality || '';
    rec.w = location.worldsize ? location.worldsize[1] : rec.w;
    rec.h = location.worldsize ? location.worldsize[0] : rec.h;
    rec.type = typeof panoType === 'number' ? panoType : (rec.type || 2);
    rec.year = location.year || rec.year || 0;
    rec.month = location.month || rec.month || 0;
    rec.seenAt = now;
    state.byId.set(rec.id, rec);
    state.seen = [rec.id, ...state.seen.filter((id) => id !== rec.id)];
    historyLastPano = rec.id;
    pruneHistoryState();
    scheduleHistorySave();
}

function touchStreetViewVisit(location, pov) {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_AUTO_HISTORY')) return;
    if (!location || !location.panoId) return;
    if (historyLastPano !== location.panoId) {
        recordStreetViewVisit(location, pov);
        return;
    }
    const rec = loadHistoryState().byId.get(location.panoId);
    if (!rec) {
        recordStreetViewVisit(location, pov);
        return;
    }
    const heading = historyPov({ heading: pov && pov.heading != null ? pov.heading : rec.heading }).heading;
    const pitch = historyPov({ pitch: pov && pov.pitch != null ? pov.pitch : rec.pitch }).pitch;
    const zoom = historyPov({ zoom: pov && pov.zoom != null ? pov.zoom : rec.zoom }).zoom;
    const now = Date.now();
    const povChanged = rec.heading !== heading || rec.pitch !== pitch || rec.zoom !== zoom;
    const seenStale = !rec.seenAt || now - rec.seenAt >= 5000;
    if (!povChanged && !seenStale) return;
    rec.heading = heading;
    rec.pitch = pitch;
    rec.zoom = zoom;
    if (seenStale) rec.seenAt = now;
    scheduleHistorySave(1500);
}

function bookmarkCurrentStreetView(location, pov) {
    if (!location || !location.panoId) return { ok: false, reason: 'No panorama metadata' };
    const state = loadHistoryState();
    const now = Date.now();
    let rec = state.byId.get(location.panoId) || findHistoryByCoord(state, location.lat, location.lng, null);
    if (rec && rec.id !== location.panoId) {
        const oldId = rec.id;
        state.byId.delete(oldId);
        state.seen = state.seen.filter((id) => id !== oldId);
        state.books = state.books.map((id) => id === oldId ? location.panoId : id);
        rec.id = location.panoId;
    }
    rec = rec || { id: location.panoId, bookAt: 0 };
    rec.lat = location.lat;
    rec.lng = location.lng;
    rec.heading = historyPov({ heading: pov && pov.heading != null ? pov.heading : (location.heading || location.originHeading) }).heading;
    rec.pitch = historyPov({ pitch: pov && pov.pitch != null ? pov.pitch : location.pitch }).pitch;
    rec.zoom = historyPov({ zoom: pov && pov.zoom != null ? pov.zoom : location.zoom }).zoom;
    rec.region = location.region || rec.region || '';
    rec.locality = location.locality || rec.locality || '';
    rec.w = location.worldsize ? location.worldsize[1] : rec.w;
    rec.h = location.worldsize ? location.worldsize[0] : rec.h;
    rec.type = typeof panoType === 'number' ? panoType : (rec.type || 2);
    rec.year = location.year || rec.year || 0;
    rec.month = location.month || rec.month || 0;
    rec.seenAt = rec.seenAt || now;
    state.byId.set(rec.id, rec);
    if (!state.seen.includes(rec.id)) state.seen = [rec.id, ...state.seen];
    const already = !!rec.bookAt;
    rec.bookAt = rec.bookAt || now;
    state.books = [rec.id, ...state.books.filter((id) => id !== rec.id)];
    persistHistoryState();
    return { ok: true, already: already };
}

function setHistoryBookmark(ids, on) {
    const state = loadHistoryState();
    const now = Date.now();
    for (const id of ids) {
        const rec = state.byId.get(id);
        if (!rec) continue;
        rec.bookAt = on ? (rec.bookAt || now) : 0;
        if (on) state.books = [id, ...state.books.filter((item) => item !== id)];
        else {
            state.books = state.books.filter((item) => item !== id);
            if (!rec.seenAt) state.byId.delete(id);
        }
    }
    persistHistoryState();
}

function deleteHistoryRecords(ids, kind) {
    const state = loadHistoryState();
    for (const id of ids) {
        const rec = state.byId.get(id);
        if (!rec) continue;
        if (kind === 'bookmark') {
            rec.bookAt = 0;
            state.books = state.books.filter((item) => item !== id);
            if (!rec.seenAt) state.byId.delete(id);
        } else {
            rec.seenAt = 0;
            state.seen = state.seen.filter((item) => item !== id);
            if (!rec.bookAt) state.byId.delete(id);
        }
    }
    persistHistoryState();
}

function historyPeriodRange(period) {
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (period === 'today') return [startToday, Infinity];
    if (period === 'yesterday') return [startToday - 86400000, startToday];
    if (period === 'week') return [startToday - 6 * 86400000, Infinity];
    if (period === 'month') return [startToday - 29 * 86400000, Infinity];
    return [0, Infinity];
}

function historyGroupLabel(ts) {
    const startToday = new Date();
    startToday.setHours(0, 0, 0, 0);
    const day = startToday.getTime();
    if (ts >= day) return 'Today';
    if (ts >= day - 86400000) return 'Yesterday';
    const date = new Date(ts);
    return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: date.getFullYear() !== startToday.getFullYear() ? 'numeric' : undefined });
}

function formatHistoryTime(ts) {
    if (!ts) return '';
    const date = new Date(ts);
    const startToday = new Date();
    startToday.setHours(0, 0, 0, 0);
    const time = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    if (ts >= startToday.getTime()) return time;
    return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function streetViewDateText() {
    const selectors = ['span.lchoPb', 'span.mqX5ad', 'div.mqX5ad', 'div.lchoPb', 'div.W0fu2b'];
    for (const selector of selectors) {
        const text = document.querySelector(selector)?.textContent?.trim();
        if (text) return text;
    }
    return '';
}

async function copyStreetViewMetadata() {
    if (!LOCATION) {
        showToast('No panorama metadata');
        return;
    }
    const field = CONFIG.COPY_META_FIELD || DEFAULT_CONFIG.COPY_META_FIELD;
    let text = '';
    if (field === 'coordinates') text = LOCATION.lat + ', ' + LOCATION.lng;
    else if (field === 'panoId') text = LOCATION.panoId || '';
    else if (field === 'countryCode') text = LOCATION.country || '';
    else if (field === 'countryName') text = LOCATION.country ? await getCountryName(LOCATION.country) : '';
    else if (field === 'region') text = LOCATION.region || '';
    else if (field === 'locality') text = LOCATION.locality || '';
    else if (field === 'road') text = LOCATION.road || '';
    else if (field === 'date') text = streetViewDateText() || ((LOCATION.year && LOCATION.month) ? LOCATION.year + '-' + LOCATION.month : '');
    else if (field === 'altitude') text = LOCATION.altitude != null ? String(LOCATION.altitude) : '';
    else if (field === 'generation') text = LOCATION.generation || '';
    if (!text) {
        showToast('No metadata to copy');
        return;
    }
    GM_setClipboard(text, 'text');
    showToast('Copy Succeeded ✔️');
}

function readSnailPersist() {
    try {
        return window.JSON.parse(GM_getValue(SNAIL_STORE_KEY, 'null'));
    } catch (e) {
        return null;
    }
}

function writeSnailPersist(value) {
    GM_setValue(SNAIL_STORE_KEY, JSON.stringify(value));
}
