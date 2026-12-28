const HISTORY_STORE_KEY = 'SVT_HISTORY';
const SNAIL_STORE_KEY = 'SVT_SNAIL';
const HISTORY_META_BATCH = 100;

let historyState = null;
let historySaveTimer = 0;
let historyLastPano = '';
let historyMetaPrefetch = null;
const historyMetaCache = new Map();

function historyLimits() {
    const max = Number(CONFIG && CONFIG.HISTORY_MAX);
    const days = Number(CONFIG && CONFIG.HISTORY_MAX_AGE_DAYS);
    return {
        max: Number.isFinite(max) && max > 0 ? Math.min(5000, Math.round(max)) : 500,
        days: Number.isFinite(days) && days >= 0 ? days : 90,
    };
}

function unpackHistoryRow(row) {
    if (!Array.isArray(row) || !row[0]) return null;
    if (row.length <= 3) {
        return {
            id: String(row[0]),
            seenAt: (row[1] || 0) * 1000,
            bookAt: (row[2] || 0) * 1000,
        };
    }
    return {
        id: String(row[0]),
        seenAt: (row[8] || 0) * 1000,
        bookAt: (row[9] || 0) * 1000,
    };
}

function packHistoryRow(rec) {
    return [
        rec.id,
        rec.seenAt ? Math.round(rec.seenAt / 1000) : 0,
        rec.bookAt ? Math.round(rec.bookAt / 1000) : 0,
    ];
}

function emptyHistoryState() {
    return { byId: new Map(), seen: [], books: [] };
}

function historyPanoFrontend(id) {
    return panoMapsFrontend(id);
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

function slimHistoryMeta(meta, type) {
    if (!meta || !meta.panoId) return null;
    return {
        id: String(meta.panoId),
        lat: Number(meta.lat) || 0,
        lng: Number(meta.lng) || 0,
        heading: Number(meta.originHeading) || 0,
        pitch: 0,
        zoom: 0,
        region: meta.region || '',
        locality: meta.locality || '',
        road: meta.road || '',
        country: meta.country || '',
        w: meta.worldsize ? meta.worldsize[1] : 0,
        h: meta.worldsize ? meta.worldsize[0] : 0,
        type: type || 2,
        year: meta.year || 0,
        month: meta.month || 0,
    };
}

function rememberHistoryMeta(id, meta) {
    const key = String(id || (meta && (meta.id || meta.panoId)) || '');
    if (!key || !meta) return null;
    const slim = meta.panoId || meta.lat != null ? slimHistoryMeta({
        panoId: key,
        lat: meta.lat,
        lng: meta.lng,
        originHeading: meta.originHeading != null ? meta.originHeading : meta.heading,
        region: meta.region,
        locality: meta.locality,
        road: meta.road,
        country: meta.country,
        worldsize: meta.worldsize || (meta.h || meta.w ? [meta.h, meta.w] : null),
        year: meta.year,
        month: meta.month,
    }, meta.type != null ? meta.type : panoMapsFrontend(key)) : null;
    if (!slim) return null;
    historyMetaCache.set(key, slim);
    return slim;
}

function rememberHistoryMetaEntry(entry) {
    if (!entry || typeof parseMeta !== 'function') return null;
    try {
        const parsed = parseMeta([null, [entry]]);
        const slim = slimHistoryMeta(parsed, entry?.[1]?.[0]);
        if (slim) historyMetaCache.set(slim.id, slim);
        return slim;
    } catch (e) {
        return null;
    }
}

function hydrateHistoryRecord(rec) {
    if (!rec) return null;
    const meta = historyMetaCache.get(rec.id) || {};
    return {
        id: rec.id,
        seenAt: rec.seenAt || 0,
        bookAt: rec.bookAt || 0,
        lat: meta.lat || 0,
        lng: meta.lng || 0,
        heading: meta.heading || 0,
        pitch: meta.pitch || 0,
        zoom: meta.zoom || 0,
        region: meta.region || '',
        locality: meta.locality || '',
        road: meta.road || '',
        country: meta.country || '',
        w: meta.w || 0,
        h: meta.h || 0,
        type: meta.type != null ? meta.type : panoMapsFrontend(rec.id),
        year: meta.year || 0,
        month: meta.month || 0,
    };
}

function dedupeHistoryState(state) {
    const kept = new Map();
    for (const rec of [...state.byId.values()].sort((a, b) => (b.seenAt || 0) - (a.seenAt || 0))) {
        const twin = kept.get(rec.id);
        if (!twin) {
            kept.set(rec.id, rec);
            continue;
        }
        twin.seenAt = Math.max(twin.seenAt || 0, rec.seenAt || 0);
        twin.bookAt = Math.max(twin.bookAt || 0, rec.bookAt || 0);
    }
    state.byId = kept;
    state.seen = uniqueHistoryIds(state.seen, state, 'seenAt');
    state.books = uniqueHistoryIds(state.books, state, 'bookAt');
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
    const rows = Array.isArray(raw.r) ? raw.r : [];
    let migrated = raw.v !== 2;
    for (const row of rows) {
        const rec = unpackHistoryRow(row);
        if (!rec) continue;
        if (Array.isArray(row) && row.length > 3) migrated = true;
        const prev = historyState.byId.get(rec.id);
        if (prev) {
            prev.seenAt = Math.max(prev.seenAt || 0, rec.seenAt || 0);
            prev.bookAt = Math.max(prev.bookAt || 0, rec.bookAt || 0);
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
    if (migrated || historyState.byId.size !== before) persistHistoryState();
    return historyState;
}

function persistHistoryState() {
    const state = historyState || loadHistoryState();
    dedupeHistoryState(state);
    const rows = [];
    for (const rec of state.byId.values()) rows.push(packHistoryRow(rec));
    GM_setValue(HISTORY_STORE_KEY, JSON.stringify({ v: 2, r: rows }));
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
    const line = [rec.locality, rec.region].filter(Boolean).join(', ');
    if (line) return line;
    if (rec.road) return rec.road;
    return rec.id;
}

async function fillOsmHistoryMetaIfNeeded(meta) {
    if (!meta || !needsOsmAddressFallback(meta)) return meta;
    const osm = await getAddressFromOSM(meta.lat, meta.lng);
    applyOsmAddressToTarget(meta, osm);
    historyMetaCache.set(meta.id, meta);
    return meta;
}

function historyThirdPartyThumbUrl(panoId, width, height) {
    return 'https://lh3.ggpht.com/jsapi2/a/b/c/w' + width + '-h' + height + '/'
        + encodeURIComponent(String(panoId || ''));
}

function historyOfficialThumbUrl(rec, fallback) {
    const pov = fallback ? { heading: 0, pitch: 0, zoom: 0 } : historyPov(rec);
    const fov = Math.max(30, Math.min(120, 180 / Math.pow(2, pov.zoom)));
    return 'https://streetviewpixels-pa.googleapis.com/v1/thumbnail?panoid=' + encodeURIComponent(rec.id)
        + '&cb_client=maps_sv.share&w=640&h=240&yaw=' + pov.heading + '&pitch=' + pov.pitch + '&thumbfov=' + fov;
}

function historyThumbPixelFallback(rec) {
    const type = rec.type != null ? rec.type : panoMapsFrontend(rec.id);
    if (type === 10 || isThirdPartyPanoid(rec.id)) return historyOfficialThumbUrl(rec, true);
    return historyThirdPartyThumbUrl(rec.id, 416, 208);
}

function historyThumbUrl(rec, fallback) {
    const type = rec.type != null ? rec.type : panoMapsFrontend(rec.id);
    if (type === 10 || isThirdPartyPanoid(rec.id)) {
        const size = fallback ? [416, 208] : [640, 240];
        return historyThirdPartyThumbUrl(rec.id, size[0], size[1]);
    }
    return historyOfficialThumbUrl(rec, fallback);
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
    const state = loadHistoryState();
    const ids = kind === 'bookmark' ? state.books : state.seen;
    const needle = String(query || '').trim().toLowerCase();
    const rows = [];
    const seenIds = new Set();
    for (const id of ids) {
        const rec = state.byId.get(id);
        if (!rec || seenIds.has(rec.id)) continue;
        const hydrated = hydrateHistoryRecord(rec);
        if (needle && !historyAddress(hydrated).toLowerCase().includes(needle) && !rec.id.toLowerCase().includes(needle)) continue;
        seenIds.add(rec.id);
        rows.push(hydrated);
    }
    return rows;
}

function getHistoryRecord(id) {
    return hydrateHistoryRecord(loadHistoryState().byId.get(id) || null);
}

function historyAllIds() {
    return [...loadHistoryState().byId.keys()];
}

async function fetchHistoryMetadataBatch(ids, frontend) {
    if (!ids.length) return [];
    if (typeof fetchPanoramaMetadataBatch === 'function') {
        return fetchPanoramaMetadataBatch(ids, frontend);
    }
    return [];
}

async function prefetchHistoryMetadata() {
    if (historyMetaPrefetch) return historyMetaPrefetch;
    historyMetaPrefetch = (async () => {
        if (typeof LOCATION !== 'undefined' && LOCATION && LOCATION.panoId) rememberHistoryMeta(LOCATION.panoId, LOCATION);
        const pending = historyAllIds().filter((id) => !historyMetaCache.has(id));
        for (let i = 0; i < pending.length; i += HISTORY_META_BATCH) {
            const chunk = pending.slice(i, i + HISTORY_META_BATCH);
            let entries = [];
            try {
                entries = await fetchHistoryMetadataBatch(chunk);
            } catch (e) {
                entries = [];
            }
            const found = new Set();
            for (const entry of entries) {
                const slim = rememberHistoryMetaEntry(entry);
                if (slim) {
                    found.add(slim.id);
                    await fillOsmHistoryMetaIfNeeded(historyMetaCache.get(slim.id));
                }
            }
            const missing = chunk.filter((id) => !found.has(id) && !historyMetaCache.has(id));
            if (missing.length) {
                const retryFront = historyPanoFrontend(missing[0]) === 10 ? 2 : 10;
                try {
                    const retry = await fetchHistoryMetadataBatch(missing, retryFront);
                    for (const entry of retry) {
                        const slim = rememberHistoryMetaEntry(entry);
                        if (slim) await fillOsmHistoryMetaIfNeeded(historyMetaCache.get(slim.id));
                    }
                } catch (e) {}
            }
            if (typeof refreshHistoryMetaUi === 'function') refreshHistoryMetaUi();
        }
    })().finally(() => {
        historyMetaPrefetch = null;
    });
    return historyMetaPrefetch;
}

async function ensureHistoryMeta(ids) {
    const missing = [...new Set(ids || [])].filter((id) => id && !historyMetaCache.has(id));
    if (!missing.length) return;
    for (let i = 0; i < missing.length; i += HISTORY_META_BATCH) {
        const chunk = missing.slice(i, i + HISTORY_META_BATCH);
        try {
            const entries = await fetchHistoryMetadataBatch(chunk);
            const found = new Set();
            for (const entry of entries) {
                const slim = rememberHistoryMetaEntry(entry);
                if (slim) {
                    found.add(slim.id);
                    await fillOsmHistoryMetaIfNeeded(historyMetaCache.get(slim.id));
                }
            }
            const retryIds = chunk.filter((id) => !found.has(id));
            if (retryIds.length) {
                const retry = await fetchHistoryMetadataBatch(retryIds, historyPanoFrontend(retryIds[0]) === 10 ? 2 : 10);
                for (const entry of retry) {
                    const slim = rememberHistoryMetaEntry(entry);
                    if (slim) await fillOsmHistoryMetaIfNeeded(historyMetaCache.get(slim.id));
                }
            }
        } catch (e) {}
    }
    const want = [...new Set(ids || [])].filter(Boolean);
    for (const id of want) {
        const slim = historyMetaCache.get(id);
        if (slim) await fillOsmHistoryMetaIfNeeded(slim);
    }
}

function recordStreetViewVisit(location) {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_AUTO_HISTORY')) return;
    if (!location || !location.panoId) return;
    rememberHistoryMeta(location.panoId, location);
    fillOsmHistoryMetaIfNeeded(historyMetaCache.get(location.panoId)).then(() => {
        if (typeof refreshHistoryMetaUi === 'function') refreshHistoryMetaUi();
    });
    const state = loadHistoryState();
    const now = Date.now();
    let rec = state.byId.get(location.panoId);
    rec = rec || { id: location.panoId, seenAt: 0, bookAt: 0 };
    rec.seenAt = now;
    state.byId.set(rec.id, rec);
    state.seen = [rec.id, ...state.seen.filter((id) => id !== rec.id)];
    historyLastPano = rec.id;
    pruneHistoryState();
    scheduleHistorySave();
}

function touchStreetViewVisit(location) {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_AUTO_HISTORY')) return;
    if (!location || !location.panoId) return;
    if (historyLastPano !== location.panoId) {
        recordStreetViewVisit(location);
        return;
    }
    const rec = loadHistoryState().byId.get(location.panoId);
    if (!rec) {
        recordStreetViewVisit(location);
        return;
    }
    const now = Date.now();
    if (rec.seenAt && now - rec.seenAt < 5000) return;
    rec.seenAt = now;
    scheduleHistorySave(1500);
}

function bookmarkCurrentStreetView(location) {
    if (!location || !location.panoId) return { ok: false, reason: 'No panorama metadata' };
    rememberHistoryMeta(location.panoId, location);
    const state = loadHistoryState();
    const now = Date.now();
    let rec = state.byId.get(location.panoId);
    rec = rec || { id: location.panoId, seenAt: 0, bookAt: 0 };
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
