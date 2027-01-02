// ==UserScript==
// @name         Google StreetView Toolkit | Panorama Downloader
// @name:zh-CN   谷歌街景助手 - 全景下载
// @name:zh-TW   Google 街景助手 - 全景下載
// @name:ja      Google ストリートビュー ツールキット | パノラマダウンローダー
// @name:fr      Google Street View Toolkit | Téléchargement de panoramas
// @name:de      Google Street View Toolkit | Panorama-Downloader
// @name:es      Google Street View Toolkit | Descargador de panoramas
// @name:ru      Google Street View Toolkit | Загрузчик панорам
// @name:pl      Google Street View Toolkit | Pobieranie panoram
// @name:it      Google Street View Toolkit | Download panorama
// @name:tr      Google Street View Toolkit | Panorama indirici
// @name:id      Google Street View Toolkit | Pengunduh panorama
// @name:ko      Google 스트리트 뷰 툴킷 | 파노라마 다운로더
// @name:th      Google Street View Toolkit | ดาวน์โหลดพาโนรามา
// @name:ar      مجموعة أدوات Google Street View | تنزيل البانوراما
// @name:pt-BR    Google Street View Toolkit | Baixador de panoramas
// @description        find exact time | download panorama | history & bookmarks | metadata copy | MMA import | unlock minimap zoom
// @description:zh-CN  精确拍摄时间 | 全景下载 | 浏览历史与收藏 | 复制元数据字段 | 导入 Map Making App | 解锁小地图缩放限制
// @description:zh-TW  精確拍攝時間 | 全景下載 | 瀏覽紀錄與收藏 | 複製中繼資料欄位 | 匯入 Map Making App | 解鎖小地圖縮放限制
// @description:ja     撮影日時 | パノラマ DL | 履歴・ブックマーク | メタデータコピー | MMA インポート
// @description:fr     Date exacte | Télécharger panoramas | Historique | Copier métadonnées | Import MMA |
// @description:de     Aufnahmedatum | Panoramen laden | Verlauf & Lesezeichen | Metadaten kopieren | MMA-Import
// @description:es     Fecha exacta | Descargar panoramas | Historial | Copiar metadatos | Importar MMA
// @description:ru     Точная дата | Загрузка панорам | История | Копия метаданных | Импорт MMA
// @description:pl     Dokładna data | Pobieranie panoram | Historia | Kopiowanie metadanych | Import MMA
// @description:it     Data esatta | Download panorama | Cronologia | Copia metadati | Import MMA
// @description:tr     Kesin çekim tarihi | Panorama indir | Geçmiş | Meta veri kopyala | MMA aktar
// @description:id     Waktu pemotretan | Unduh panorama | Riwayat | Salin metadata | Impor MMA
// @description:ko     정확한 촬영 시각 | 파노라마 다운로드 | 기록·북마크 | 메타데이터 복사 | MMA 가져오기
// @description:th     เวลาถ่ายภาพ | ดาวน์โหลดพาโนรามา | ประวัติ | คัดลอกเมตาดาตา | นำเข้า MMA
// @description:ar     وقت التصوير | تنزيل البانوراما | السجل | نسخ بيانات وصفية | استيراد MMA
// @description:pt-BR  Hora exata | Baixar panoramas | Histórico | Copiar metadados | Importar MMA
// @namespace    https://greasyfork.org/users/1179204
// @version      3.0.5.4
// @author       KaKa
// @license      MIT
// @include      *://maps.google.com/*
// @include      *://*.google.*/maps/*
// @exclude      https://ogs.google.com
// @exclude      https://accounts.google.com
// @exclude      https://clients5.google.com
// @icon         https://www.svgrepo.com/show/485785/magnifier.svg
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @grant        GM_addStyle
// @grant        GM_download
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @run-at       document-start
// @connect      vs-update-map.netlify.app
// @connect      cdn.jsdelivr.net
// @connect      google.com
// @connect      maps.gstatic.com
// @connect      streetviewpixels-pa.googleapis.com
// @connect      cdn.discordapp.com
// ==/UserScript==

(function() {
const DEFAULT_COVERAGE_STYLE = {
    enabled: false,
    filter: 'all', // 'all' | 'official' | 'unofficial' | 'off'
    preset: 'Default',
    officialCore: '#129eaf',
    officialHalo: '#a1e4f2',
    officialCoreWidth: 2,
    officialHaloWidth: 4,
    officialOpacity: 1,
    unofficialCore: '#129eaf',
    unofficialHalo: '#cbf0f8',
    unofficialCoreWidth: 2,
    unofficialHaloWidth: 3.5,
    unofficialDashed: true,
    areaColor: '#549fb8',
    areaOpacity: 0.5,
    photosphereRing: '#129eaf',
    photosphereFill: '#12b5cb',
    applyToAllThemes: true,
    blobbyLowZoom: false,
};

const SV_CC_FILTERS = {
    official: '!1m3!1e2!2b1!3e2!2b1',
    unofficial: '!1m3!1e10!2b1!3e2!1m3!1e9!2b1!3e2!2b1',
};

const COVERAGE_STYLE_PRESETS = {
    Default: {
        officialCore: '#129eaf', officialHalo: '#a1e4f2', officialCoreWidth: 2, officialHaloWidth: 4, officialOpacity: 1,
        unofficialCore: '#129eaf', unofficialHalo: '#cbf0f8', unofficialCoreWidth: 2, unofficialHaloWidth: 3.5, unofficialDashed: true,
        areaColor: '#549fb8', areaOpacity: 0.5, photosphereRing: '#129eaf', photosphereFill: '#12b5cb', blobbyLowZoom: false,
    },
    SplitOfficialUnofficial: {
        officialCore: '#0066ff', officialHalo: '#99d6ff', officialCoreWidth: 3, officialHaloWidth: 6.5, officialOpacity: 1,
        unofficialCore: '#ff3d00', unofficialHalo: '#ffd180', unofficialCoreWidth: 2.5, unofficialHaloWidth: 5.5, unofficialDashed: true,
        areaColor: '#1e88e5', areaOpacity: 0.55, photosphereRing: '#ff6d00', photosphereFill: '#ffab40', blobbyLowZoom: false,
    },
    HighContrast: {
        officialCore: '#ff007f', officialHalo: '#ffffff', officialCoreWidth: 3.5, officialHaloWidth: 7, officialOpacity: 1,
        unofficialCore: '#ff8800', unofficialHalo: '#fff3b0', unofficialCoreWidth: 2.5, unofficialHaloWidth: 5.5, unofficialDashed: true,
        areaColor: '#ff007f', areaOpacity: 0.55, photosphereRing: '#aa00ff', photosphereFill: '#ff4081', blobbyLowZoom: false,
    },
};

const COVERAGE_COLOR_SCHEMES = {
    Default: ['1098ad', '99e9f2'],
    Crimson: ['f03e3e', 'ffc9c9'],
    Deep_Pink: ['d6336c', 'fcc2d7'],
    Blue_Violet: ['ae3ec9', 'eebefa'],
    Slate_Blue: ['7048e8', 'd0bfff'],
    Royal_Blue: ['4263eb', 'bac8ff'],
    Dodger_Blue: ['1c7ed6', 'a5d8ff'],
    Sea_Green: ['0ca678', '96f2d7'],
    Lime_Green: ['37b24d', 'b2f2bb'],
    Olive_Drab: ['74b816', 'd8f5a2'],
    Dark_Orange: ['f59f00', 'ffec99'],
    Orange: ['f76707', 'ffd8a8'],
    Brown: ['bd5f1b', 'f7ca9e'],
};

function coverageSchemeStyle(name) {
    const pair = COVERAGE_COLOR_SCHEMES[name];
    if (!pair) return null;
    const core = '#' + pair[0];
    const halo = '#' + pair[1];
    return {
        preset: 'scheme:' + name,
        officialCore: core,
        officialHalo: halo,
        officialCoreWidth: 1,
        officialHaloWidth: 3,
        officialOpacity: 1,
        unofficialCore: core,
        unofficialHalo: halo,
        unofficialCoreWidth: 1,
        unofficialHaloWidth: 3,
        unofficialDashed: true,
        areaColor: core,
        areaOpacity: 0.45,
        photosphereRing: core,
        photosphereFill: halo,
        blobbyLowZoom: false,
    };
}

const DEFAULT_CONFIG={
    DATE_FORMAT: 0,
    TIME_FORMAT: 1,
    ACCURACY: 2,
    SEARCH_RADIUS: 30,
    LENGTH_UNITS: 'METERS',
    MAP_MAKING_API_KEY: 'PASTE_YOUR_KEY_HERE',
    NUMBER_OF_RECENT_MAPS: 3,
    NEARBY_CHECK:0,
    FULL_CHECK:true,
    UNOFFICIAL_COVERAGE: true,
    ROAD_NAME_LABELS_VISIBILITY: true,
    ROAD_NAME_LABELS_3D_VISIBILITY: true,
    POI_VISIBILITY:true,
    GROUND_ARROW_VISIBILITY: true,
    GROUND_CROSS_VISIBILITY: true,
    GEOMETRY_CURSOR_VISIBILITY: true,
    TITLECARD_VISIBILITY: true,
    COMPASS_VISIBILITY: true,
    MINIMAP_VISIBILITY: true,
    SEARCH_BAR_VISIBILITY: true,
    COPYRIGHT_BAR_VISIBILITY: true,
    ZOOM_CONTROL_VISIBILITY: true,
    TOP_BAR_VISIBILITY: true,
    GOOGLE_LOGO_VISIBILITY: true,
    IMAGERY_BAR_VISIBILITY: true,
    COVERAGE_PREFERENCE: 0,
    OSM_ADDRESS:false,
    COVERAGE_STYLE: { ...DEFAULT_COVERAGE_STYLE },
    PEGMAN_STYLE: 'auto',
    HISTORY_MAX: 500,
    HISTORY_MAX_AGE_DAYS: 90,
    PEGMAN_ROTATE_SPEED: 1,
    PEGMAN_DANGLE_SPEED: 1,
    PEGMAN_DROP_SPEED: 1,
    SNAIL_SPEED: 1,
    SNAIL_KEEP_POSITION: true,
    COPY_META_FIELD: 'coordinates',
    CORE_COVERAGE_FILTER: true,
    CORE_COVERAGE_STYLE: true,
    CORE_AUTO_HISTORY: true,
    CORE_REALTIME_EXACT_TIME: false,
    CORE_MINIMAP_ZOOM: true,
    CORE_MINIMAP_COVERAGE: true,
    CORE_MINIMAP_MEASURE: true,
    CORE_PEGMAN_STYLE: true,
    CORE_STREETVIEW_OVERLAY: true,
    CORE_COMPARE: true,
    CORE_ALTITUDE: true,
    CORE_MMA_PREFETCH: true,
    KEYBINDS: {
        toggleSettings: { enabled: true, key: 'tab', shift: false, ctrl: false, alt: false, meta: false },
        openMma: { enabled: true, key: 'm', shift: false, ctrl: false, alt: false, meta: false },
        exactTime: { enabled: true, key: 't', shift: false, ctrl: false, alt: false, meta: false },
        importPrevious: { enabled: true, key: 'z', shift: true, ctrl: false, alt: false, meta: false, shiftOrMeta: true },
        focusGuide: { enabled: true, key: 'x', shift: false, ctrl: false, alt: false, meta: false },
        hideUi: { enabled: true, key: 'h', shift: false, ctrl: false, alt: false, meta: false },
        copyLink: { enabled: true, key: 'c', shift: false, ctrl: false, alt: false, meta: false },
        updateReport: { enabled: true, key: 'v', shift: false, ctrl: false, alt: false, meta: false, shiftOptional: true },
        copyMeta: { enabled: true, key: 'r', shift: false, ctrl: false, alt: false, meta: false },
        bookmarkLocation: { enabled: true, key: 's', shift: true, ctrl: false, alt: false, meta: false, shiftOrMeta: true },
        toggleMinimapSplit: { enabled: true, key: 'q', shift: false, ctrl: false, alt: false, meta: false },
    },
};

const KEYBIND_ACTIONS = [
    { id: 'toggleSettings', label: 'Toggle settings panel' },
    { id: 'openMma', label: 'Open Save to MMA' },
    { id: 'exactTime', label: 'Get exact time' },
    { id: 'importPrevious', label: 'Import to previous map' },
    { id: 'focusGuide', label: 'Toggle focus line' },
    { id: 'hideUi', label: 'Hide interface' },
    { id: 'copyLink', label: 'Copy short link' },
    { id: 'updateReport', label: 'Generate update report' },
    { id: 'copyMeta', label: 'Copy metadata' },
    { id: 'bookmarkLocation', label: 'Bookmark current location' },
    { id: 'toggleMinimapSplit', label: 'Toggle minimap fullscreen' },
];

const CORE_SERVICE_FLAGS = [
    'CORE_COVERAGE_FILTER',
    'CORE_COVERAGE_STYLE',
    'CORE_AUTO_HISTORY',
    'CORE_REALTIME_EXACT_TIME',
    'CORE_MINIMAP_ZOOM',
    'CORE_MINIMAP_COVERAGE',
    'CORE_MINIMAP_MEASURE',
    'CORE_PEGMAN_STYLE',
    'CORE_STREETVIEW_OVERLAY',
    'CORE_COMPARE',
    'CORE_ALTITUDE',
    'CORE_MMA_PREFETCH',
];

function coreServiceOn(flag) {
    if (!CONFIG) return DEFAULT_CONFIG[flag] !== false;
    if (flag === 'CORE_REALTIME_EXACT_TIME') return CONFIG.CORE_REALTIME_EXACT_TIME === true;
    return CONFIG[flag] !== false;
}

function clampHistoryMax(value) {
    const n = parseInt(value, 10);
    return Number.isFinite(n) && n > 0 ? Math.min(5000, n) : DEFAULT_CONFIG.HISTORY_MAX;
}

function clampHistoryAge(value) {
    const n = parseInt(value, 10);
    return Number.isFinite(n) && n >= 0 ? n : DEFAULT_CONFIG.HISTORY_MAX_AGE_DAYS;
}

function clampAnimSpeed(value) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? Math.min(4, Math.max(0.25, n)) : 1;
}

const COPY_META_OPTIONS = ['coordinates', 'panoId', 'countryCode', 'countryName', 'region', 'locality', 'road', 'date', 'altitude', 'generation'];

function normalizeCopyMetaField(saved) {
    if (saved && COPY_META_OPTIONS.includes(saved.COPY_META_FIELD)) return saved.COPY_META_FIELD;
    const legacy = saved && saved.COPY_META_FIELDS;
    if (legacy && typeof legacy === 'object') {
        const first = COPY_META_OPTIONS.find((key) => legacy[key]);
        if (first) return first;
    }
    return DEFAULT_CONFIG.COPY_META_FIELD;
}

function loadMergedConfig() {
    let saved = {};
    try {
        saved = window.JSON.parse(GM_getValue("PANO_DETECTIVE_CONFIG", "{}")) || {};
    } catch (e) {
        saved = {};
    }
    const merged = {
        ...DEFAULT_CONFIG,
        ...saved,
        COVERAGE_STYLE: {
            ...DEFAULT_COVERAGE_STYLE,
            ...(saved && typeof saved.COVERAGE_STYLE === 'object' ? saved.COVERAGE_STYLE : {}),
        },
        KEYBINDS: mergeKeybinds(saved && saved.KEYBINDS),
        HISTORY_MAX: clampHistoryMax(saved.HISTORY_MAX),
        HISTORY_MAX_AGE_DAYS: clampHistoryAge(saved.HISTORY_MAX_AGE_DAYS),
        PEGMAN_ROTATE_SPEED: clampAnimSpeed(saved.PEGMAN_ROTATE_SPEED),
        PEGMAN_DANGLE_SPEED: clampAnimSpeed(saved.PEGMAN_DANGLE_SPEED),
        PEGMAN_DROP_SPEED: clampAnimSpeed(saved.PEGMAN_DROP_SPEED),
        SNAIL_SPEED: clampAnimSpeed(saved.SNAIL_SPEED),
        SNAIL_KEEP_POSITION: saved.SNAIL_KEEP_POSITION !== false,
        COPY_META_FIELD: normalizeCopyMetaField(saved),
        CORE_REALTIME_EXACT_TIME: saved.CORE_REALTIME_EXACT_TIME === true,
    };
    CORE_SERVICE_FLAGS.forEach((flag) => {
        if (flag === 'CORE_REALTIME_EXACT_TIME') return;
        merged[flag] = saved[flag] !== false;
    });
    delete merged.COPY_META_FIELDS;
    if (saved.ROAD_NAME_LABELS_3D_VISIBILITY === undefined && saved.ROAD_NAME_LABELS_VISIBILITY !== undefined) {
        merged.ROAD_NAME_LABELS_3D_VISIBILITY = !!saved.ROAD_NAME_LABELS_VISIBILITY;
    }
    return merged;
}

const SVT_FLOAT_ICON_STROKE = 1.5;

function strokePaths(paths, fill, strokeWidth) {
    const f = fill === undefined ? 'none' : fill;
    const sw = strokeWidth === undefined ? '1.7' : String(strokeWidth);
    return `<svg viewBox="0 0 24 24" fill="${f}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

function floatStrokePaths(paths) {
    return strokePaths(paths, 'none', SVT_FLOAT_ICON_STROKE);
}

const SVT_CALENDAR_PATH = 'M8 4H7.2002C6.08009 4 5.51962 4 5.0918 4.21799C4.71547 4.40973 4.40973 4.71547 4.21799 5.0918C4 5.51962 4 6.08009 4 7.2002V8M8 4H16M8 4V2M16 4H16.8002C17.9203 4 18.4796 4 18.9074 4.21799C19.2837 4.40973 19.5905 4.71547 19.7822 5.0918C20 5.5192 20 6.07899 20 7.19691V8M16 4V2M4 8V16.8002C4 17.9203 4 18.4801 4.21799 18.9079C4.40973 19.2842 4.71547 19.5905 5.0918 19.7822C5.5192 20 6.07899 20 7.19691 20H16.8031C17.921 20 18.48 20 18.9074 19.7822C19.2837 19.5905 19.5905 19.2842 19.7822 18.9079C20 18.4805 20 17.9215 20 16.8036V8M4 8H20M16 16H16.002L16.002 16.002L16 16.002V16ZM12 16H12.002L12.002 16.002L12 16.002V16ZM8 16H8.002L8.00195 16.002L8 16.002V16ZM16.002 12V12.002L16 12.002V12H16.002ZM12 12H12.002L12.002 12.002L12 12.002V12ZM8 12H8.002L8.00195 12.002L8 12.002V12Z';

const SVT_SVG = {
    history: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.95 8.95 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>',
    magnifier: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-3.5-3.5"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.41-4.04-1.41-.55-1.39-1.34-1.76-1.34-1.76-1.1-.75.08-.74.08-.74 1.21.08 1.85 1.25 1.85 1.25 1.08 1.84 2.84 1.31 3.53 1 .11-.78.42-1.31.76-1.61-2.66-.31-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.55.12-3.22 0 0 1.01-.32 3.3 1.23a11.4 11.4 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.67 1.67.25 2.92.13 3.22.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.47 5.92.43.37.81 1.08.81 2.18v3.24c0 .32.21.69.82.57A12 12 0 0 0 12 .5z"/></svg>',
    discord: '<svg fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.942 5.556a16.299 16.299 0 0 0-4.126-1.297c-.178.321-.385.754-.529 1.097a15.175 15.175 0 0 0-4.573 0 11.583 11.583 0 0 0-.535-1.097 16.274 16.274 0 0 0-4.129 1.3c-2.611 3.946-3.319 7.794-2.965 11.587a16.494 16.494 0 0 0 5.061 2.593 12.65 12.65 0 0 0 1.084-1.785 10.689 10.689 0 0 1-1.707-.831c.143-.106.283-.217.418-.331 3.291 1.539 6.866 1.539 10.118 0 .137.114.277.225.418.331-.541.326-1.114.606-1.71.832a12.52 12.52 0 0 0 1.084 1.785 16.46 16.46 0 0 0 5.064-2.595c.415-4.396-.709-8.209-2.973-11.589zM8.678 14.813c-.988 0-1.798-.922-1.798-2.045s.793-2.047 1.798-2.047 1.815.922 1.798 2.047c.001 1.123-.793 2.045-1.798 2.045zm6.644 0c-.988 0-1.798-.922-1.798-2.045s.793-2.047 1.798-2.047 1.815.922 1.798 2.047c0 1.123-.793 2.045-1.798 2.045z"/></svg>',
    greasyfork: '<svg viewBox="0 0 96 96" aria-hidden="true"><path fill="currentColor" stroke="#000" stroke-width="4" d="M44 29a6.364 6.364 0 0 1 0 9l36 36a3.25 3.25 0 0 1-6.5 6.5l-36-36a6.364 6.364 0 0 1-9 0l-19-19a1.768 1.768 0 0 1 0-2.5l13-13a1.768 1.768 0 0 1 2.5 0z"/></svg>',
    date: strokePaths(`<path d="${SVT_CALENDAR_PATH}"/>`, 'none', 2),
    save: floatStrokePaths('<path d="M17 9.00195C19.175 9.01406 20.3529 9.11051 21.1213 9.8789C22 10.7576 22 12.1718 22 15.0002V16.0002C22 18.8286 22 20.2429 21.1213 21.1215C20.2426 22.0002 18.8284 22.0002 16 22.0002H8C5.17157 22.0002 3.75736 22.0002 2.87868 21.1215C2 20.2429 2 18.8286 2 16.0002L2 15.0002C2 12.1718 2 10.7576 2.87868 9.87889C3.64706 9.11051 4.82497 9.01406 7 9.00195"/><path d="M12 15V2M12 2L15 5.5M12 2L9 5.5"/>'),
    note: floatStrokePaths('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>'),
    setting: floatStrokePaths('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    titleDownload: strokePaths('<path d="M6 21H18M12 3V17M12 17L17 12M12 17L7 12"/>', 'none', 2.16),
    general: strokePaths('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    core: strokePaths('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    integration: strokePaths('<path d="M8.5 4.5h3.2a1.8 1.8 0 0 1 3.6 0H19a1.5 1.5 0 0 1 1.5 1.5v3.8a1.8 1.8 0 0 0 0 3.6V19A1.5 1.5 0 0 1 19 20.5h-3.8a1.8 1.8 0 0 0-3.6 0H8.5A1.5 1.5 0 0 1 7 19v-3.7a1.8 1.8 0 0 1 0-3.6V6A1.5 1.5 0 0 1 8.5 4.5z"/>'),
    coverage: strokePaths('<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>'),
    visibility: strokePaths('<path d="M4 16c4-8 12-8 16 0"/><circle cx="12" cy="16" r="2"/>'),
    chronograph: strokePaths('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 3h6"/><path d="M12 3v2"/>'),
    measure: strokePaths('<path d="M4 16.5 16.5 4 20 7.5 7.5 20z"/><path d="M8 12.5l1.5 1.5M11 9.5l1.5 1.5M14 6.5l1.5 1.5"/>'),
    data: strokePaths('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>'),
    animation: strokePaths('<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>'),
    keybinds: strokePaths('<rect x="3" y="7" width="18" height="11" rx="2"/><path d="M7 11h.01M11 11h.01M15 11h.01M8 14h8"/>'),
    promotion: strokePaths('<path d="M4 10h16v10H4z"/><path d="M3 7h18v3H3z"/><path d="M12 7v13"/><path d="M12 7H8.5a2.5 2.5 0 1 1 2.5-2.5C11 5.8 12 7 12 7z"/><path d="M12 7h3.5A2.5 2.5 0 1 0 13 4.5C13 5.8 12 7 12 7z"/>'),
    tools: strokePaths('<path d="M4 4h7v7H4z"/><path d="M13 4h7v7h-7z"/><path d="M4 13h7v7H4z"/><path d="M13 13h7v7h-7z"/>'),
    about: strokePaths('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>'),
    close: strokePaths('<path d="M7 7l10 10M17 7L7 17"/>'),
    reload: strokePaths('<path d="M4.5 12a7.5 7.5 0 0 1 12.7-5.4L20 9"/><path d="M20 4v5h-5"/><path d="M19.5 12a7.5 7.5 0 0 1-12.7 5.4L4 15"/><path d="M4 20v-5h5"/>'),
    search: strokePaths('<circle cx="11" cy="11" r="6"/><path d="M20 20l-3.5-3.5"/>'),
    eyeOpen: strokePaths('<path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5z"/><circle cx="12" cy="12" r="2.5"/>'),
    eyeClosed: strokePaths('<path d="M3 3l18 18"/><path d="M10.7 7.2A10.7 10.7 0 0 1 12 7c6 0 9.5 5 9.5 5a16 16 0 0 1-2.2 2.5"/><path d="M14.2 14.2A3 3 0 0 1 9.8 9.8"/><path d="M6.3 8.1A16 16 0 0 0 2.5 12S6 17 12 17c1.1 0 2.1-.2 3-.5"/>'),
    enter: strokePaths('<path d="M10 7H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3"/><path d="M14 5h5v5"/><path d="M19 5l-8 8"/>'),
    copy: strokePaths('<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
    trash: strokePaths('<path d="M5 7h14"/><path d="M10 7V5h4v2"/><path d="M8 7l1 12h6l1-12"/>'),
    star: strokePaths('<path d="M12 3.6l2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 15.9 7.2 18.36l.92-5.34L4.24 9.24l5.36-.78z"/>', 'currentColor'),
    upload: strokePaths('<path d="M12 16V5"/><path d="M8 9l4-4 4 4"/><path d="M5 19h14"/>'),
    download: strokePaths('<path d="M12 5v11"/><path d="M8 12l4 4 4-4"/><path d="M5 19h14"/>'),
};

function svtIcon(name) {
    return SVT_SVG[name] || '';
}

let CONFIG = loadMergedConfig();
installCoverageStyleWorkerHook();
installMinimapMinZoomBypass();
installMinimapCoverageTileHook();
loadToolkitLibs();

let pageLoaded = false;
let sceneFooterObserver = null;
let panoType = 2;
let onFocus;
let detectButton, downloadButton;
let zoomLevel;
let formattedTime, capturePano;
let isHidden, cleanStyle;
installStereoRoadLabelHook();
installStreetViewPoiHook();
let currentPano, LOCATION;
let MAP_LIST;
let previousMapId= window.JSON.parse(GM_getValue('previousMapId', null));
let previousTags = window.JSON.parse(GM_getValue('previousTags', '[]'));
let preferTagKeys = window.JSON.parse(GM_getValue('preferTagKeys', '{}'));

const metadataCache = new Map();
const locationQueryCache = new Map();
const typeQueryCache = new Map();

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun','Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const full_months=['January', 'February', 'March', 'April', 'May', 'June','July', 'August', 'September', 'October', 'November', 'December']
const gen2Countries = new Set(['AU', 'BR', 'CA', 'CL', 'JP', 'GB', 'IE', 'NZ', 'MX', 'RU', 'US', 'IT', 'DK', 'GR', 'RO',
                               'PL', 'CZ', 'CH', 'SE', 'FI', 'BE', 'LU', 'NL', 'ZA', 'SG', 'TW', 'HK', 'MO', 'MC', 'NO',
                               'SM', 'AD', 'IM', 'JE', 'FR', 'DE', 'ES', 'PT', 'SJ']);
const gen3Dates = {
    'BD': '2021-04', 'FI': '2020-09', 'IN': '2021-10', 'LK': '2021-02',
    'LB': '2021-05', 'NG': '2021-06', 'US': '2019-01', 'VN':'2021-01',
};
const moon_phase=['🌑','🌒','🌓','🌔','🌕','🌖','🌗','🌘']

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

const STREETVIEW_PAGE_HOST = '.UL7Qtf';
const MAPS_SIDE_PANEL = '.S9kvJb';

function defaultState() {
    return {
        recentMaps: []
    }
}

function loadState() {
    const data = GM_getValue('mwstmm_state', null)
    if(!data) return;

    const dataJson = window.JSON.parse(data);
    if(!data) return;

    Object.assign(MWSTMM_STATE, defaultState(), dataJson);
    saveState();
}

function saveState() {
    GM_setValue('mwstmm_state', JSON.stringify(MWSTMM_STATE));
}

const MWSTMM_STATE = defaultState();
loadState();

async function mmaFetch(url, options = {}) {
    const response = await fetch(new URL(url, 'https://map-making.app'), {
        ...options,
        headers: {
            accept: 'application/json',
            authorization: `API ${CONFIG.MAP_MAKING_API_KEY.trim()}`,
            ...options.headers
        }
    });
    if (!response.ok) {
        let message = 'Unknown error';
        try {
            const res = await response.json();
            if (res.message) {
                message = res.message;
            }
        } catch {
            //empty
        }
        alert(`An error occurred while trying to connect to Map Making App. ${message}`);
        throw Object.assign(new Error(message), { response });
    }
    return response;
}

function prefetchMmaMaps() {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_MMA_PREFETCH')) return;
    const key = CONFIG && CONFIG.MAP_MAKING_API_KEY;
    if (!key || key === 'PASTE_YOUR_KEY_HERE' || MAP_LIST) return;
    getMaps().then((maps) => { MAP_LIST = maps; }).catch(() => {});
}

async function getMaps() {
    const response = await mmaFetch(`/api/maps`);
    const maps = await response.json();
    return maps;
}

async function importLocations(mapId, locations) {
    const response = await mmaFetch(`/api/maps/${mapId}/locations`, {
        method: 'post',
        headers: {
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            edits: [{
                action: { type: 4 },
                create: locations,
                remove: []
            }]
        })
    });
    await response.json();
}

function extractParams(link) {
    const regex = /@(-?\d+\.\d+),(-?\d+\.\d+),.*?\/data=!3m\d+!1e\d+!3m\d+!1s([^!]+)!/;
    const urlObj = new URL(link);
    const path = urlObj.pathname;
    const pathRegex = /@([^,]+),([^,]+),(\d+)a,([^y]+)y,([^h]+)h,([^t]+)t/;
    const pathMatch = path.match(pathRegex);
    const match = link.match(regex);

    let lat, lng, panoId, a, y, h, t;

    if (match) {
        panoId = match[3];
    }

    if (pathMatch) {
        lat = parseFloat(pathMatch[1]);
        lng = parseFloat(pathMatch[2]);
        a = parseFloat(pathMatch[3]);
        y = parseFloat(pathMatch[4]);
        h = parseFloat(pathMatch[5]);
        t = parseFloat(pathMatch[6]);
    }

    return { lat, lng, panoId, a, y, h, t };
}

function buildMapHTML(m) {
    return `<div class="map">
    <a href="https://map-making.app/maps/${m.id}" class="map-link">
        <span class="map-name">${m.name}</span>
    </a>
    <span class="map-buttons">
        <span class="map-add" data-id="${m.id}">ADD</span>
        <span class="map-added">ADDED</span>
    </span>
</div>`;
}

function showLoader() {
    if(document.getElementById('mwstmm-loader')) return;

    const element = document.createElement('div');
    element.id = 'mwstmm-loader';
    element.className = 'svt-modal';
    element.innerHTML = `
		<div class="text">LOADING...</div>
		<div class="dim"></div>
	`;
    document.body.appendChild(element);
}

function hideLoader() {
    const element = document.getElementById('mwstmm-loader');
    if(element) element.remove();
}

async function clickedMapButton() {
    if (CONFIG.MAP_MAKING_API_KEY === 'PASTE_YOUR_KEY_HERE') {
        await promptMmaApiKeyDialog();
        return;
    }
    if(!MAP_LIST) {
        showLoader();

        try {
            MAP_LIST = await getMaps();
        }catch{
            //empty
        }

        hideLoader();
    }

    if(MAP_LIST) {
        await showMapList()
    }
}

async function showMapList() {
    if (LOCATION) {
        await fillOsmAddressIfNeeded(LOCATION);
        rebuildLocationTags(LOCATION);
    }
    if(document.getElementById('svt-map-list')) return;

    const element = document.createElement('div');
    element.id = 'svt-map-list';
    element.className = 'svt-modal';

    let recentMapsSection = ``;
    if(CONFIG.NUMBER_OF_RECENT_MAPS > 0 && MWSTMM_STATE.recentMaps.length > 0) {
        let recentMapsHTML = '';
        for(const m of MWSTMM_STATE.recentMaps) {
            if(m.archivedAt) continue;
            recentMapsHTML += `<div class="map">
            <a href="https://map-making.app/maps/${m.id}" class="map-link">
				    <span class="map-name">${m.name}</span>
            </a>
				<span class="map-buttons">
					<span class="map-add" data-id="${m.id}">ADD</span>
					<span class="map-added">ADDED</span>
				</span>
			</div>`;
        }

        recentMapsSection = `
			<h3>Recent Maps</h3>

			<div class="maps">
				${recentMapsHTML}
			</div>

			<br>
		`;
    }


    const tagButtonModels = [];
    const seenTags = new Set();
    const pushTag = (tag, key) => {
        const text = String(tag || '').trim();
        if (!text || seenTags.has(text)) return;
        seenTags.add(text);
        tagButtonModels.push({ tag: text, key: key || '' });
    };
    const defaultTags = LOCATION.tagKeys.map((key, i) => preferTagKeys[key] ? LOCATION.tagFields[i] : null).filter(Boolean);
    const uniqueDefaultTags = [...new Set(defaultTags)];
    if (LOCATION) {
        for (let i = 0; i < LOCATION.tagFields.length; i++) {
            pushTag(LOCATION.tagFields[i], LOCATION.tagKeys[i]);
        }
    }
    if (previousTags.length > 0) {
        for (const tag of previousTags) pushTag(tag, '');
    }
    const tagButtonsArr = tagButtonModels.map((item) => `
                <button
                    class="tag-button"
                    data-tag="${item.tag}"
                    ${item.key ? `data-key="${item.key}"` : ''}
                >
                    ${item.tag}
                </button>
            `);

    const mapsArr = MAP_LIST.filter(m => !m.archivedAt).map(buildMapHTML);

    element.innerHTML = `
        <div class="svt-mma-backdrop" data-mma-close></div>
        <div class="svt-mma-shell" role="dialog" aria-modal="true" aria-label="Map Making App maps">
          <header class="svt-mma-head"><div><span>Save to Map Making App</span><strong>Select a map</strong></div><button type="button" data-mma-close aria-label="Close">×</button></header>
          <div class="svt-mma-body">
            <h3>Tags (comma separated)</h3>

            <input type="text" class="tag-input" id="svt-map-tags" value="${uniqueDefaultTags.join(', ')}"/>

            <div class="tag-buttons">
                ${tagButtonsArr.join('')}
            </div>
            <br></br>

            ${recentMapsSection}

            <h3>All Maps</h3>
            <div class="maps">
                ${mapsArr.join('')}
            </div>
          </div>
        </div>
    `;

    const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
    const targetContainer = fullscreenElement || document.body;
    targetContainer.appendChild(element);

    element.querySelectorAll('[data-mma-close]').forEach((node) => node.addEventListener('click', closeMapList));

    const tagInput = document.getElementById('svt-map-tags');

    for (const btn of element.querySelectorAll('.tag-button')) {
        if (preferTagKeys[btn.dataset.key]) {
            btn.classList.add('active');
        }
    }

    const stopPropagation = e => e.stopPropagation();
    tagInput.addEventListener('keyup', stopPropagation);
    tagInput.addEventListener('keydown', stopPropagation);
    tagInput.addEventListener('keypress', stopPropagation);
    tagInput.focus();

    for(const map of element.querySelectorAll('.maps .map-add')) {
        map.addEventListener('click', addLocationToMap);
    }

    for (const btn of element.querySelectorAll('.tag-button')) {
        btn.addEventListener('click', function () {
            const tag = this.dataset.tag;
            const input = document.getElementById('svt-map-tags');

            let currentTags = input.value.split(',')
            .map(t => t.trim())
            .filter(t => t.length > 0);

            if (this.classList.contains('active')) {
                currentTags = currentTags.filter(t => t !== tag);
                this.classList.remove('active');
            } else {
                if (!currentTags.includes(tag)) {
                    currentTags.push(tag);
                }
                this.classList.add('active');
            }

            input.value = currentTags.join(', ');
        });
    }
}

function closeMapList() {
    const element = document.getElementById('svt-map-list');
    if(element) element.remove();
}

function addLocationToMap(e) {
    e.target.parentNode.classList.add('is-added');

    const id = parseInt(e.target.dataset.id);
    previousMapId=id
    GM_setValue('previousMapId', JSON.stringify(previousMapId));

    if(CONFIG.NUMBER_OF_RECENT_MAPS > 0) {
        MWSTMM_STATE.recentMaps = MWSTMM_STATE.recentMaps.filter(e => e.id !== id).slice(0, CONFIG.NUMBER_OF_RECENT_MAPS-1);
        for(const map of MAP_LIST) {
            if(map.id === id) {
                MWSTMM_STATE.recentMaps.unshift(map);
                break;
            }
        }
    }
    saveState();

    const tagList = document.getElementById('svt-map-tags').value.split(',').map(t => t.trim()).filter(t => t.length > 0);
    // Use Set for efficient deduplication
    const tagFieldsSet = new Set(LOCATION.tagFields);
    const customTags = tagList.filter(tag => !tagFieldsSet.has(tag));
    const mergedSet = new Set([...customTags, ...previousTags]);
    const limited = [...mergedSet].slice(0, 5);
    GM_setValue('previousTags', JSON.stringify(limited));

    for (const btn of document.querySelectorAll('#svt-map-list .tag-button.active')) {
        if (btn.dataset.key) {
            preferTagKeys[btn.dataset.key] = true;
        }
    }
    GM_setValue('preferTagKeys', JSON.stringify(preferTagKeys));

    importLocations(id, [{
        id: -1,
        location: {lat: LOCATION.lat, lng: LOCATION.lng},
        panoId: LOCATION.panoId ?? null,
        heading: LOCATION.heading ?? 90,
        pitch: LOCATION.pitch ?? 0,
        zoom: 0, //LOCATION.zoom ?? 0,
        tags: document.getElementById('svt-map-tags').value.split(',').map(t => t.trim()).filter(t => t.length > 0),
        flags: LOCATION.panoId ? 1 : 0
    }]);
}

function addSettingsButtonToPage() {
    const container = document.querySelector(STREETVIEW_PAGE_HOST);
    if(!container || document.getElementById('settings-btn')) return;

    const element = document.createElement('div');

    element.id = 'settings-btn';
    element.className = 'svt-map-float-btn';

    element.innerHTML = `<span class="svt-icon-glyph">${svtIcon('setting')}</span>`;
    element.setAttribute('data-text',"Settings")

    container.appendChild(element);

    element.addEventListener('click', async () => {
        await showSettingsPopup()
    });
    setTimeout(() => {
        if(document.querySelector(MAPS_SIDE_PANEL)){
            element.style.right='7.2rem'
            element.style.top='4rem'
        }}, 100)
}

const SMALLCAM_LEGACY_CODES = new Set(['IN', 'PR', 'CY', 'MK', 'XK', 'ME', 'AL', 'IM', 'GI']);

const SMALLCAM_COUNTRY_FROM = [
    { codes: ['SE', 'FR', 'ES', 'GR', 'EE', 'LV', 'LT', 'HU', 'SK', 'SI', 'HR', 'TH'], from: [2026, 1] },
    { codes: ['AT', 'BE', 'TR', 'RO', 'BG', 'LU', 'BA'], from: [2025, 1] },
    { codes: ['FI'], from: [2025, 7] },
    { codes: ['BR', 'KE'], from: [2025, 8] },
    { codes: ['GE'], from: [2025, 9] },
    { codes: ['MX', 'GH'], from: [2026, 4] },
    { codes: ['ZA'], from: [2026, 5] },
    { codes: ['AR'], from: [2026, 6] },
    { codes: ['PL'], from: [2026, 8] },
    { codes: ['AU'], from: [2026, 11] },
];

function captureYearMonth(year, month) {
    return (Number(year) || 0) * 100 + (Number(month) || 0);
}

function captureOnOrAfter(year, month, fromYear, fromMonth) {
    return captureYearMonth(year, month) >= fromYear * 100 + fromMonth;
}

function regionIncludes(region, ...fragments) {
    const text = String(region || '').toLowerCase();
    return fragments.some((part) => text.includes(String(part).toLowerCase()));
}

function isSmallcamGen4(country, region, year, month) {
    if (!country) return false;
    const code = String(country).toUpperCase();
    if (SMALLCAM_LEGACY_CODES.has(code)) return true;
    if (code === 'IT') {
        const sardinia = regionIncludes(region, 'sardinia', 'sardegna');
        const from = sardinia ? [2026, 1] : [2025, 7];
        return captureOnOrAfter(year, month, from[0], from[1]);
    }
    if (code === 'GB' || code === 'UK') {
        if (regionIncludes(region, 'wales')) return captureOnOrAfter(year, month, 2025, 1);
        if (regionIncludes(region, 'scotland')) return captureOnOrAfter(year, month, 2025, 8);
        if (regionIncludes(region, 'northern ireland')) return captureOnOrAfter(year, month, 2026, 1);
        if (regionIncludes(region, 'england')) return captureOnOrAfter(year, month, 2026, 8);
        return false;
    }
    for (const rule of SMALLCAM_COUNTRY_FROM) {
        if (rule.codes.includes(code) && captureOnOrAfter(year, month, rule.from[0], rule.from[1])) return true;
    }
    return false;
}

function parseMeta(data) {
    const tags=[]

    const panoId = data?.[1]?.[0]?.[1]?.[1];
    const lat = data?.[1]?.[0]?.[5]?.[0]?.[1]?.[0]?.[2];
    const lng = data?.[1]?.[0]?.[5]?.[0]?.[1]?.[0]?.[3];
    const year = data?.[1]?.[0]?.[6]?.[7]?.[0];
    const month = data?.[1]?.[0]?.[6]?.[7]?.[1];
    const worldsize = data?.[1]?.[0]?.[2]?.[2];
    const history = data?.[1]?.[0]?.[5]?.[0]?.[8];
    const links = data?.[1]?.[0]?.[5]?.[0]?.[3]?.[0] || [];


    const date = new Date(year, month - 1);
    const formattedDate = date.toLocaleString('default', { month: 'short', year: 'numeric' });

    let originHeading, region, locality, road, country, altitude;
    try{
        originHeading=data[1][0][5][0][1][2][0];
    }catch(e){
        originHeading=0
    }
    try {
        country = data[1][0][5][0][1][4];
        if (['TW', 'HK', 'MO'].includes(country)) {
            country = 'CN';
        }
    } catch (e) {
        country = null;
    }

    try {
        const address = data[1][0][3][2][1][0];
        const parts = address.split(',')
        if(parts.length > 1){
            region = parts[parts.length-1].trim();
            locality=parts[0].trim();
        } else {
            region = address;
            locality = data[1][0][3][2][0][0];
        }
    } catch (e) {
        try{
            const address=data[1][0][3][2][0][0];
            const parts = address.split(',');
            if(parts.length > 1){
                region = parts[parts.length-1].trim();
                locality=parts[0].trim();
            }
            else region = address;
        }
        catch(e){
            locality = null;
            region = null;
        }
    }
    try {
        road = data[1][0][5][0][12][0][0][0][2][0];
    } catch (e) {
        road = null;
    }
    try{
        altitude=data[1][0][5][0][1][1][0]
    }
    catch(e){
        altitude=null;
    }
    const generation = String(data[1][0][4]).includes('Google')?getGeneration(worldsize[0], country, lat, date):'ari';
    let camera;
    if (generation == 'Gen4') {
        if (isSmallcamGen4(country, region, year, month)) camera = 'smallcam';
        else if (['NA', 'PA', 'OM', 'QA', 'EC', 'IS', 'FO', 'CR', 'SN', 'NG', 'KE'].includes(country)) camera = 'gen4trekker';
    } else camera = generation;
    let isNewRoad= !history ? 'newroad' : false
    const tagEntries = [
        ["formattedDate", formattedDate],
        ["yearMonth", `${year}-${month}`],
        ["yearMonthShort", `${String(year).slice(2,4)}-${month}`],
        ["year", year],
        ["monthShort", months[month-1]],
        ["monthFull", full_months[month-1]],
        ["country", country],
        ["region", region],
        ["locality", locality],
        ["road", road],
        ["generation", generation],
        ["camera", camera],
        ["altitude", altitude ? altitude.toFixed(2)+"m" : null],
        ["isNewRoad", isNewRoad]
    ];

    const tagFields = [];
    const tagKeys = [];

    for (const [key, value] of tagEntries) {
        if (value) {
            tagFields.push(value);
            tagKeys.push(key);
        }
    }

    return {
        lat,
        lng,
        altitude,
        panoId,
        year,
        month,
        country,
        region,
        locality,
        road,
        worldsize,
        generation,
        camera,
        links,
        history,
        originHeading,
        pitch: 0,
        zoom: 0,
        tags,
        tagKeys,
        tagFields
    }
}

function rebuildLocationTags(location) {
    if (!location) return location;
    const year = location.year;
    const month = location.month;
    const date = new Date(year, month - 1);
    const formattedDate = date.toLocaleString('default', { month: 'short', year: 'numeric' });
    let isNewRoad = location.history ? false : 'newroad';
    const tagEntries = [
        ['formattedDate', formattedDate],
        ['yearMonth', `${year}-${month}`],
        ['yearMonthShort', `${String(year).slice(2, 4)}-${month}`],
        ['year', year],
        ['monthShort', months[month - 1]],
        ['monthFull', full_months[month - 1]],
        ['country', location.country],
        ['region', location.region],
        ['locality', location.locality],
        ['road', location.road],
        ['generation', location.generation],
        ['camera', location.camera],
        ['altitude', location.altitude ? location.altitude.toFixed(2) + 'm' : null],
        ['isNewRoad', isNewRoad],
    ];
    const tagFields = [];
    const tagKeys = [];
    for (const [key, value] of tagEntries) {
        if (value) {
            tagFields.push(value);
            tagKeys.push(key);
        }
    }
    location.tagFields = tagFields;
    location.tagKeys = tagKeys;
    return location;
}

function getGeneration(height, country, lat, date, format) {
    if (height === 8192) return format ? 4 : 'Gen4';
    else if (height === 6656) {
        const dateStr = date.toISOString().slice(0, 7);
        if(dateStr >= '2022-01') return format ? 5 : 'BadCam'
        if (dateStr >= gen3Dates[country]) {
            if(country!='US') return format ? 5 : 'BadCam'
            if(country === 'US' && lat > 52) return format ? 5 : 'BadCam'
        }

        if (gen2Countries.has(country) && dateStr <= '2011-11') {
            return dateStr >= '2010-09' ? (format ? 25 :'Gen2/3') : (format ? 2 : 'Gen2');
        }

        return format ? 3: 'Gen3';
    }
    else if (height === 1664) return format ? 1 : 'Gen1';
    return 'ari';
}

function getGenerationIcon(gen){
    switch(gen){
        case 'Gen4':
            if (LOCATION.camera === 'smallcam') return 'https://cdn.discordapp.com/emojis/1191152665154039928.webp?size=100';
            if (['NA', 'PA', 'OM', 'QA', 'EC', 'IS', 'FO', 'CR', 'SN', 'NG'].includes(LOCATION.country)) return 'https://cdn.discordapp.com/emojis/1245723839380455545.webp?size=100';
            return 'https://cdn.discordapp.com/emojis/776224006256197632.webp?size=100';
        case 'BadCam':
            return 'https://cdn.discordapp.com/emojis/1143737630178160660.webp?size=100'
        case 'Gen2':
            return 'https://cdn.discordapp.com/emojis/776223985796775986.webp?size=100';
        case 'Gen1':
            return 'https://cdn.discordapp.com/emojis/776223975096451102.webp?size=100';
        default:
            return 'https://cdn.discordapp.com/emojis/776223996224077844.webp?size=100';
    }
}

async function getLOCATION(result){
    if(!result || !result.panoId) return;
    const panoId = result.panoId;
    let frontend = panoMapsFrontend(panoId);
    panoType = frontend;
    let metaData = await fetchGooglePanorama('GetMetadata', panoId, null, null, frontend);
    if (!panoMetadataLooksValid(metaData, panoId)) {
        const alt = frontend === 10 ? 2 : 10;
        const retry = await fetchGooglePanorama('GetMetadata', panoId, null, null, alt);
        if (panoMetadataLooksValid(retry, panoId)) {
            metaData = retry;
            frontend = alt;
            panoType = alt;
        }
    }
    if (panoMetadataLooksValid(metaData, panoId)) {
        LOCATION = parseMeta(metaData);
        LOCATION.type = frontend;
        await fillOsmAddressIfNeeded(LOCATION);
        rebuildLocationTags(LOCATION);
        const panel = document.getElementById('svt-settings');
        if (panel) syncSettingsSnailImage(panel);
        return metaData;
    }
}

const MAPS_JS_RPC_HEADERS = {
    accept: 'application/json',
    'content-type': 'application/json+protobuf',
    'x-user-agent': 'grpc-web-javascript/0.1',
    'x-client-data': 'CKmdygEIlKHLAQiFoM0BCOXHlDAYvanKARicwc8B',
};

function mapsJsInternalServiceUrl(mode) {
    return 'https://maps.googleapis.com/$rpc/google.internal.maps.mapsjs.v1.MapsJsInternalService/' + mode;
}

function isGetMetadataFrontendEntry(entry) {
    return Array.isArray(entry) && entry.length === 2 && typeof entry[0] === 'number' && typeof entry[1] === 'string';
}

function getMetadataPanoField(key, uniformFrontend) {
    if (Array.isArray(key)) {
        return key.map((entry) => {
            if (isGetMetadataFrontendEntry(entry)) return [[entry[0], entry[1]]];
            const type = uniformFrontend != null ? uniformFrontend : panoType;
            return [[type, String(entry)]];
        });
    }
    const type = uniformFrontend != null ? uniformFrontend : panoType;
    return [[[type, String(key)]]];
}

function metadataCacheKey(mode, key, uniformFrontend) {
    if (!mode.startsWith('G')) return key;
    if (typeof key === 'string') return 'G:' + key;
    if (!Array.isArray(key)) return key;
    const parts = key.map((entry) => {
        if (isGetMetadataFrontendEntry(entry)) return entry[0] + ':' + entry[1];
        const type = uniformFrontend != null ? uniformFrontend : panoType;
        return type + ':' + String(entry);
    });
    parts.sort();
    return 'G:' + parts.join('|');
}

async function postMapsJsInternal(mode, payload) {
    return fetch(mapsJsInternalServiceUrl(mode), {
        method: 'POST',
        headers: MAPS_JS_RPC_HEADERS,
        body: payload,
        mode: 'cors',
        credentials: 'omit',
    });
}

async function fetchGooglePanorama(mode, key, range, radius, uniformFrontend) {
    const cacheKey = mode.startsWith('G') ? metadataCacheKey(mode, key, uniformFrontend) : key;
    if (metadataCache.has(cacheKey)) {
        return metadataCache.get(cacheKey);
    }
    try {
        const payload = createPayload(mode, key, range, radius, uniformFrontend);
        const response = await postMapsJsInternal(mode, payload);
        if (!response.ok) {
            console.error(`HTTP error! status: ${response.status}`);
            return response;
        }
        const data = await response.json();
        if (mode.startsWith('G')) {
            metadataCache.set(cacheKey, data);
        }
        return data;
    } catch (error) {
        console.error(`Error fetching google panorama: ${error.message}`);
    }
}

function fetchGooglePanoramaSync(mode, key, range, radius, uniformFrontend) {
    try {
        const payload = createPayload(mode, key, range, radius, uniformFrontend);
        const xhr = new XMLHttpRequest();
        xhr.open('POST', mapsJsInternalServiceUrl(mode), false);
        xhr.setRequestHeader('accept', MAPS_JS_RPC_HEADERS.accept);
        xhr.setRequestHeader('content-type', MAPS_JS_RPC_HEADERS['content-type']);
        xhr.setRequestHeader('x-user-agent', MAPS_JS_RPC_HEADERS['x-user-agent']);
        xhr.setRequestHeader('x-client-data', MAPS_JS_RPC_HEADERS['x-client-data']);
        xhr.send(payload);
        if (xhr.status !== 200) {
            console.error('HTTP error! status:', xhr.status);
            return null;
        }
        return xhr.responseText;
    } catch (error) {
        console.error('Error fetching google panorama:', error);
        return null;
    }
}

async function fetchPanoramaMetadataBatch(panoIds, frontend) {
    const ids = (panoIds || []).filter(Boolean);
    if (!ids.length) return [];
    const key = frontend != null
        ? ids
        : ids.map((id) => [typeof historyPanoFrontend === 'function' ? historyPanoFrontend(id) : 2, id]);
    const data = await fetchGooglePanorama('GetMetadata', key, null, null, frontend);
    if (!data || !Array.isArray(data[1])) return [];
    return data[1];
}

function createPayload(mode, key, range, radius, uniformFrontend) {
    var payload;
    if (mode.startsWith('G')) {
        const panoField = getMetadataPanoField(key, uniformFrontend);
        payload = [
            ['apiv3', null, null, null, 'US', null, null, null, null, null, [[0]]],
            ['en', 'US'],
            panoField,
            [[1, 2, 3, 4, 8, 6]],
        ];
    }
    else {
        payload=[
            ["apiv3"],
            [[null,null,key.lat,key.lng],radius],[[null,null,null,null,null,null,null,null,null,null,range],null,null,null,null,null,null,null,[2],null,[[[panoType,true,2]]]],
            [[1,2,3,4,8,6],[],null,null,[],[]]
        ];
    }

    return JSON.stringify(payload);
}

async function binarySearch(
c,
 start,
 end,
 accuracy = CONFIG.ACCURACY,
 radius = CONFIG.SEARCH_RADIUS
) {
    let response;

    while ((end - start) > accuracy) {

        const mid = Math.round((start + end) / 2);

        response = await fetchGooglePanorama("SingleImageSearch", c, [start, mid], radius);

        if (response && response.length > 1) {
            end = mid;
        } else {
            start = mid;
        }
    }

    return Math.round((start + end) / 2);
}

async function downloadPanoramaImage(panoId, fileName,w,h, options) {
    const zoom = options && options.zoom ? options.zoom : zoomLevel;
    const type = options && options.panoType ? options.panoType : panoType;
    const saveAs = !options || options.saveAs !== false;
    const quiet = !!(options && options.quiet);
    return new Promise(async (resolve, reject) => {
        try {
            const imageUrl= `https://streetviewpixels-pa.googleapis.com/v1/tile?cb_client=apiv3&panoid=${panoId}&output=tile&zoom=${zoom}&nbt=0&fover=2`;
            const tileWidth = 512;
            const tileHeight = 512;
            const zoomTiles=[2,4,8,16,32]
            let tilesPerRow,tilesPerColumn
            if(type==2){
                tilesPerRow = Math.min(Math.ceil(w / tileWidth),zoomTiles[zoom-1]);
                tilesPerColumn = Math.min(Math.ceil(h / tileHeight),zoomTiles[zoom-1]/2);}
            else{
                tilesPerRow=Math.ceil(w / tileWidth)
                tilesPerColumn = Math.ceil(h/ tileHeight);
            }

            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width =tilesPerRow * tileWidth;
            canvas.height = tilesPerColumn * tileHeight;
            if (w === 13312) {
                const sizeMap = {
                    4: [6656, 3328],
                    3: [3328, 1664],
                    2: [1664, 832],
                    1: [832, 416]
                };
                if (sizeMap[zoom]) {
                    [canvas.width, canvas.height] = sizeMap[zoom];
                }
            }
            const loadTile = (x, y) => {
                return new Promise(async (resolveTile) => {
                    let tile;
                    let tileUrl = `${imageUrl}&x=${x}&y=${y}`;
                    if(type == 10) tileUrl=`https://lh3.ggpht.com/jsapi2/a/b/c/x${x}-y${y}-z${zoom}/${panoId}`
                    try {
                        tile = await loadImage(tileUrl);
                        ctx.drawImage(tile, x * tileWidth, y * tileHeight, tileWidth, tileHeight);
                        resolveTile();
                    } catch (error) {
                        console.error(`Error loading tile at ${x},${y}:`, error);
                        resolveTile();
                    }
                });
            };

            let tilePromises = [];
            for (let y = 0; y < tilesPerColumn; y++) {
                for (let x = 0; x < tilesPerRow; x++) {
                    tilePromises.push(loadTile(x, y));
                }
            }

            await Promise.all(tilePromises);

            canvas.toBlob(blob => {
                const url = URL.createObjectURL(blob);
                GM_download({
                    url,
                    name: fileName,
                    saveAs,
                    onload: () => {
                        URL.revokeObjectURL(url);
                        resolve();
                    },
                    onerror: () => {
                        URL.revokeObjectURL(url);
                        reject(new Error('download failed'));
                    }
                });
            }, 'image/jpeg');

            if (!quiet) showToast('Download Completed ✔️');
        } catch (error) {
            if (!quiet) showToast('Error Downloading ❌');
            reject(error);
        }
    });
}

async function getElevation(lat, lng) {
    const url = `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            console.error(`HTTP error! Status: ${response.status}`);
            return null
        }

        const data = await response.json();

        const altitude = data.elevation;
        if(altitude) return altitude[0]
        else return null

    } catch (error) {
        console.error('Error fetching elevation data:', error);
        return null
    }
}

async function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load image from ${url}`));
        img.src = url;
    });
}

function monthToTimestamp(m) {

    const [year, month] = m

    const startDate =Math.round( new Date(year, month-1,0).getTime()/1000);

    const endDate =Math.round(new Date(year, month, 2).getTime()/1000)

    return { startDate, endDate };
}

function loadToolkitLibs() {
    const urls = [
        'https://cdn.jsdelivr.net/npm/chinese-lunar@0.1.4/lib/chinese-lunar.min.js',
        'https://cdn.jsdelivr.net/npm/browser-geo-tz@0.1.0/dist/geotz.min.js',
    ];
    if (loadToolkitLibs.done) return loadToolkitLibs.done;
    const fetchLib = (url) => gmRequest({ url }).then((res) => {
        try { (0, eval)(res.responseText); } catch (e) {}
    }).catch(() => {});
    loadToolkitLibs.done = Promise.all(urls.map(fetchLib));
    return loadToolkitLibs.done;
}

async function getLocal(coord, timestamp) {
    const systemTimezoneOffset = -new Date().getTimezoneOffset() * 60;

    try {
        await loadToolkitLibs();
        var offset_hours, offset
        const timezone=await GeoTZ.find(coord[0],coord[1])

        try{
            offset = await GeoTZ.toOffset(timezone);}
        catch(error){
            offset = await GeoTZ.toOffset(timezone[0]);}

        if(offset){
            offset_hours=parseInt(offset/60)
        }
        else if (offset===0) offset_hours=0

        const offsetDiff = systemTimezoneOffset -offset_hours*3600;
        const convertedTimestamp = timestamp -offsetDiff;
        return convertedTimestamp;
    } catch (e) {
        try {
            const [lat, lng] = coord;
            const url = `https://api.wheretheiss.at/v1/coordinates/${lat},${lng}`;

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error("Request failed: " + response.statusText);
            }
            const data = await response.json();
            const targetTimezoneOffset = data.offset * 3600;
            const offsetDiff = systemTimezoneOffset - targetTimezoneOffset;
            const convertedTimestamp = Math.round(timestamp - offsetDiff);
            return convertedTimestamp;
        }
        catch (e){
            console.error('Failed to get timezone data'+e)
        }
    }
}

function getMoonPhaseIcon(dayOfMonth) {
    const cycleDays = 29.53;
    const phaseIndex = Math.floor((dayOfMonth % cycleDays) / (cycleDays / moon_phase.length));
    return moon_phase[phaseIndex];
}

function formatTimestamp(timestamp) {
    var date_text,time_text
    const date = new Date(timestamp * 1000);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    if (CONFIG.DATE_FORMAT===2) date_text=`${year}/${month}/${day}`
    else if (CONFIG.DATE_FORMAT===3) date_text=`${day}/${month}/${year}`
    else if (CONFIG.DATE_FORMAT===4) date_text=`${month}/${day}/${year}`
    else if (CONFIG.DATE_FORMAT===5) date_text=`${months[parseInt(month-1)]} ${parseInt(day)}, ${year}`
    else if (CONFIG.DATE_FORMAT===6) date_text=`${parseInt(day)} ${months[parseInt(month-1)]}, ${year}`
    else if (CONFIG.DATE_FORMAT===7 && typeof chineseLunar !== 'undefined') {
        const lunarDate=chineseLunar.solarToLunar(date)
        date_text = `${year}-${month}-${day} ${chineseLunar.format(lunarDate, 'MD')} ${getMoonPhaseIcon(lunarDate.day)}`;}
    else date_text=`${year}-${month}-${day}` ;

    if(CONFIG.TIME_FORMAT===1) time_text=`${hours}:${minutes}:${seconds}`
    else{
        const period = parseInt(hours) >= 12 ? 'pm' : 'am';

        var _hours = parseInt(hours) % 12 || 12;
        _hours = String(_hours).padStart(2, '0');
        time_text= `${_hours}:${minutes}:${seconds} ${period}`;
    }

    if(!CONFIG.DATE_FORMAT)return date.toLocaleString().replace('T', ' ');
    else return `${date_text} ${time_text}`;

}

function formatLatLng(lat, lng) {

    const latDirection = lat >= 0 ? 'N' : 'S';
    const latAbs = Math.abs(lat).toFixed(4);
    const latStr = `${latAbs}°${latDirection}`;


    const lngDirection = lng >= 0 ? 'E' : 'W';
    const lngAbs = Math.abs(lng).toFixed(4);
    const lngStr = `${lngAbs}°${lngDirection}`;

    return `${latStr}, ${lngStr}`;
}

function formatDistance(meters) {
    if (CONFIG.LENGTH_UNITS === 'Imperial') {
        const miles = meters * 0.000621371;
        return `${Math.round(miles)} miles`;
    } else {
        return `${Math.round(meters*0.001)} km`;
    }
}

const TITLECARD_SETTINGS = "[jsaction='titlecard.settings']";
const TITLECARD_SPOTLIGHT = "[jsaction='titlecard.spotlight']";
const TITLECARD_DATE_SELECTORS = [
    'span.lchoPb',
    'span.mqX5ad',
    'div.mqX5ad',
    'div.lchoPb',
    'div.W0fu2b',
];
const TITLECARD_LOGO = '.hz7Obe';
const TITLECARD_ALTITUDE = 'span.OVC7id';

function getButtonPosition(symbol, spotlight) {
    if (!symbol || !spotlight) return null;
    const rectSymbol = symbol.getBoundingClientRect();
    const rectSpotlight = spotlight.getBoundingClientRect();
    return rectSpotlight.top ? { top: rectSymbol.top, left: rectSymbol.left } : null;
}

function createButton(id) {
    const button = document.createElement("button");
    button.id = id;
    return button;
}

function setupButton(button, iconName, position) {
    if (!button) return;
    if (!button.querySelector('.svt-icon-glyph')) {
        button.className = 'svt-titlecard-icon-btn';
        button.innerHTML = `<span class="svt-icon-glyph">${svtIcon(iconName)}</span>`;
    }
    Object.assign(button.style, {
        display: "inline-flex",
        width: "24px",
        height: "24px",
        fontSize: "12px",
        borderRadius: "10px",
        cursor: "pointer",
        padding: "0",
        border: "none",
        background: "transparent",
        ...(position && { position: "fixed", top: `${position.top + 40}px`, left: `${position.left - 25}px` }),
    });
}

function addButtons(symbol, position) {
    if (!detectButton) {
        detectButton = createButton("detect-button");
        detectButton.addEventListener("click", async function() {
            await fetchExactCaptureTime();
        })
    }

    if (!downloadButton){
        downloadButton = createButton("download-button");
        downloadButton.addEventListener("click",async function(){
            const zoom = await showSvtDownloadPanel();
            if (zoom){
                zoomLevel=parseInt(zoom)
                if(LOCATION && LOCATION.worldsize){
                    const gpsTag=formatLatLng(LOCATION.lat,LOCATION.lng)
                    var timeTag=''
                    if(LOCATION.panoId===capturePano&&formattedTime) timeTag=formattedTime
                    else{
                        if(LOCATION.year) timeTag=`${LOCATION.year}-${LOCATION.month}`}
                    const fileName = `${gpsTag}(${timeTag}).jpg`;
                    svtDialog({ title: 'Downloading...', loading: true });
                    await downloadPanoramaImage(
                        LOCATION.panoId,
                        fileName,
                        LOCATION.worldsize[1],
                        LOCATION.worldsize[0]
                    );
                    svtCloseDialogs();
                }
            }
        })
    }

    if (symbol&&symbol.parentNode&&!symbol.parentNode.contains(detectButton))symbol.parentNode.appendChild(detectButton);

    if (symbol&&symbol.parentNode&&!symbol.parentNode.contains(downloadButton))symbol.parentNode.appendChild(downloadButton);

}

function showSvtDownloadPanel() {
    return new Promise((resolve) => {
        document.getElementById('svt-download-panel')?.remove();
        const panel = document.createElement('div');
        panel.id = 'svt-download-panel';
        panel.innerHTML = `
            <div class="svt-download-backdrop" data-download-close></div>
            <div class="svt-download-shell" role="dialog" aria-modal="true" aria-labelledby="svt-download-title">
                <div class="svt-download-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                <header class="svt-download-head"><div><p>Street View Toolkit</p><h2 id="svt-download-title">Download panorama</h2></div></header>
                <div class="svt-download-body">
                    <label for="svt-download-quality">Image quality</label>
                    <select id="svt-download-quality">
                        <option value="1">1 (100KB~500KB)</option>
                        <option value="2">2 (500KB~1MB)</option>
                        <option value="3">3 (1MB~4MB)</option>
                        <option value="4">4 (4MB~8MB)</option>
                        <option value="5">5 (8MB~15MB)</option>
                    </select>
                </div>
                <footer class="svt-download-foot">
                    <button type="button" class="svt-download-btn ghost" data-download-close>Cancel</button>
                    <button type="button" class="svt-download-btn primary" data-download-confirm>Download</button>
                </footer>
            </div>`;
        document.body.appendChild(panel);
        const finish = (value) => {
            panel.remove();
            resolve(value);
        };
        panel.querySelector('[data-download-confirm]').addEventListener('click', () => finish(panel.querySelector('#svt-download-quality').value));
        panel.querySelectorAll('[data-download-close]').forEach((node) => node.addEventListener('click', () => finish(null)));
        panel.querySelector('#svt-download-quality').focus();
    });
}

function checkPosition() {
    const symbol = document.querySelector(TITLECARD_SETTINGS);
    const spotlight = document.querySelector(TITLECARD_SPOTLIGHT);
    const position = getButtonPosition(symbol, spotlight);
    if(symbol){
        if(!position){
            detectButton.style=null
            downloadButton.style=null
        }
        else{
            detectButton.style.marginTop = '1px';
            if(position.left&&position.top) downloadButton.style.marginLeft = '26px';
            else downloadButton.style.marginLeft='1px'
        }
    }
    if (!document.getElementById("detect-button") && !document.getElementById("download-button")) {
        addButtons(symbol, position);
    }
    setupButton(detectButton, 'date', position);
    setupButton(downloadButton, 'titleDownload', position);
}

let titlecardPositionObserver = null;

function observePositionChanges() {
    if (titlecardPositionObserver) return;
    titlecardPositionObserver = new MutationObserver(() => checkPosition());
    titlecardPositionObserver.observe(document.body, { childList: true, subtree: true });
}

async function fetchExactCaptureTime() {
    const dateSpan = TITLECARD_DATE_SELECTORS
        .map(selector => document.querySelector(selector))
        .find(el => el !== null);
    if (dateSpan) dateSpan.innerHTML = 'loading...';
    try {
        if (!LOCATION || !LOCATION.year || !LOCATION.month) {
            console.error('Failed to get metadata');
            return null;
        }
        capturePano = LOCATION.panoId;
        const timeRange = monthToTimestamp([LOCATION.year, LOCATION.month]);
        if (!timeRange) {
            console.error('Failed to convert panoDate to timestamp');
            return null;
        }
        const captureTime = await binarySearch({lat: LOCATION.lat, lng: LOCATION.lng}, timeRange.startDate, timeRange.endDate);
        if (!captureTime) {
            console.error('Failed to get capture time');
            return null;
        }
        const localTime = await getLocal([LOCATION.lat, LOCATION.lng], captureTime);
        if (!localTime) console.error('Failed to get exact time');
        formattedTime = formatTimestamp(localTime);
        if (dateSpan) dateSpan.textContent = formattedTime;
        return formattedTime;
    } catch (error) {
        console.error(error);
        return null;
    }
}

async function updateAltitudeNGeneration(){
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_ALTITUDE')) return;
    const logo = document.querySelector(TITLECARD_LOGO);
    const logoSpan = document.querySelector(TITLECARD_ALTITUDE);
    if(LOCATION.generation && logo && LOCATION.generation != 'ari') logo.style.backgroundImage=`url(${getGenerationIcon(LOCATION.generation)})`;
    if(!LOCATION.altitude) LOCATION.altitude = await getElevation(LOCATION.lat,LOCATION.lng);
    if (LOCATION.altitude != null && logoSpan) {
        let displayAltitude = LOCATION.altitude;
        let altUnit = 'm';

        if (CONFIG.LENGTH_UNITS === 'Imperial') {
            displayAltitude = LOCATION.altitude * 3.28084;
            altUnit = 'ft';
        }

        const altIcon = displayAltitude > 50 ? "⛰️" : "🌊";
        const text = ` ${altIcon} ${Math.round(displayAltitude * 100) / 100}${altUnit}`;
        logoSpan.textContent = text;
    }
}

async function addCustomButton() {
    const symbol = document.querySelector(TITLECARD_SETTINGS);
    const spotlight = document.querySelector(TITLECARD_SPOTLIGHT);
    const position = getButtonPosition(symbol, spotlight);

    if (!symbol || !spotlight) return;
    addButtons(symbol, position);
    observePositionChanges();
}

function drawSegmentedLine(ctx, x1, y1, x2, y2, alpha) {
    ctx.setLineDash([10, 5]);

    const midX1 = x1 + (x2 - x1) * 0.49;
    const midY1 = y1 + (y2 - y1) * 0.49;
    const midX2 = x1 + (x2 - x1) * 0.51;
    const midY2 = y1 + (y2 - y1) * 0.51;

    ctx.lineWidth = 1.5;
    ctx.setLineDash([10, 5]);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "black";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(midX1, midY1);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.globalAlpha = 1.0;
    ctx.strokeStyle = "red";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(midX1, midY1);
    ctx.lineTo(midX2, midY2);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.setLineDash([10, 5]);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "black";
    ctx.beginPath();
    ctx.moveTo(midX2, midY2);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.globalAlpha = 1.0;
}

async function getShortUrl(record) {
    const url = 'https://www.google.com/maps/rpc/shorturl';
    const live = extractParams(window.location.href);
    const result = record ? {
        lat: record.lat,
        lng: record.lng,
        panoId: record.id || record.panoId,
        a: 3,
        y: 180 / Math.pow(2, record.zoom || 0),
        h: record.heading || 0,
        t: (record.pitch || 0) + 90,
    } : live;
    if(!result||!result.panoId){
        showToast('Error Generating ❌');
        return
    }
    const pb = `!1shttps://www.google.com/maps/@${result.lat},${result.lng},${result.a}a,${result.y}y,${result.h}h,${result.t}t/data=*213m5*211e1*213m3*211s${result.panoId}*212e0*216shttps%3A%2F%2Fstreetviewpixels-pa.googleapis.com%2Fv1%2Fthumbnail%3Fpanoid%3D${result.panoId}%26cb_client%3Dmaps_sv.share%26w%3D900%26h%3D600%26yaw%3D${result.h}%26pitch%3D${(result.t)-90}%26thumbfov%3D100*217i16384*218i8192?coh=205410&entry=tts!2m1!7e81!6b1`;

    const params = new URLSearchParams({
        authuser: '0',
        hl: 'en',
        gl: 'us',
        pb: pb
    }).toString();

    return gmRequest({ url: `${url}?${params}` }).then((response) => {
        if (response.status >= 200 && response.status < 300) {
            try {
                const text = response.responseText;
                const match = text.match(/"([^"]+)"/);
                if (match && match[1]) return match[1];
                return Promise.reject('No URL found.');
            } catch (error) {
                return Promise.reject('Failed to parse response: ' + error);
            }
        }
        return Promise.reject('Request failed with status: ' + response.status);
    }, (error) => Promise.reject('Request error: ' + error));
}

let countryNameDisplay;
let countryListByCode;
let countryListLoad;

function countryNameFromIntl(code) {
    try {
        if (typeof Intl === 'undefined' || typeof Intl.DisplayNames !== 'function') return '';
        if (!countryNameDisplay) countryNameDisplay = new Intl.DisplayNames(['en'], { type: 'region' });
        const key = String(code || '').toUpperCase();
        if (!key) return '';
        const name = countryNameDisplay.of(key);
        if (!name || name === key) return '';
        return name;
    } catch (e) {
        return '';
    }
}

async function getCountryName(code) {
    const key = String(code || '').toUpperCase();
    if (!key) return 'Unknown';
    const intl = countryNameFromIntl(key);
    if (intl) return intl;
    try {
        if (!countryListByCode) {
            if (!countryListLoad) {
                countryListLoad = gmRequest({ url: 'https://cdn.jsdelivr.net/gh/umpirsky/country-list/data/en_US/country.json' })
                    .then((res) => window.JSON.parse(res.responseText));
            }
            countryListByCode = await countryListLoad;
        }
        return countryListByCode[key] || 'Unknown';
    } catch (e) {
        return 'Unknown';
    }
}

function getLocationKey({ lat, lng, year, month }, radius) {
    return `${lat}_${lng}_${radius}_${year}_${month}`;
}

function getTypeKey({ country, region, year, month }) {
    return `${country}_${region}_${year}_${month}`;
}

async function queryByLocation() {
    const { lat, lng, year, month } = LOCATION;
    let radius = CONFIG.NEARBY_CHECK ? Number(CONFIG.NEARBY_CHECK) * 1000 : 10000;

    const queryKey = getLocationKey(LOCATION, radius);
    if (locationQueryCache.has(queryKey)) {
        return locationQueryCache.get(queryKey);
    }

    const params = new URLSearchParams({ lat, lng, radius, year, month, count:1 }).toString();
    const url = `https://vs-update-map.netlify.app/.netlify/functions/queryByLocation?${params}`;

    const response = await gmRequest({ url, responseType: "json" }).then((res) => {
        try {
            const json = typeof res.response === "object" ? res.response : window.JSON.parse(res.response);
            if (json.error) {
                throw new Error("Query failed: API returned error");
            }
            locationQueryCache.set(queryKey, json.data); // may be null
            return json.data;
        } catch (e) {
            if (e && e.message === "Query failed: API returned error") throw e;
            throw new Error("Failed to parse response JSON");
        }
    }, () => {
        throw new Error("Network error or CORS issue");
    });

    return response;
}

async function checkUpdateTypes() {
    const { country, region, year, month, generation } = LOCATION;
    const channel_id=generation==='BadCam'?'1231106542351421495':'905824309963014195'
    const queryKey = getTypeKey({ country, region, year, month });

    if (typeQueryCache.has(queryKey)) {
        return typeQueryCache.get(queryKey);
    }

    const params = new URLSearchParams({ country, region, year, month, channel_id }).toString();
    const url = `https://vs-update-map.netlify.app/.netlify/functions/checkUpdateType?${params}`;
    const response = await gmRequest({ url, responseType: "json" }).then((res) => {
        try {
            const data = typeof res.response === 'object'
            ? res.response
            : window.JSON.parse(res.response);
            typeQueryCache.set(queryKey, data);
            return data;
        } catch (e) {
            throw new Error("Failed to parse response JSON");
        }
    }, () => {
        throw new Error("Network error or CORS issue");
    });
    return response;
}

async function generateUpdateReportText() {
    let genupdate;
    let countryName;
    if(!LOCATION) return;
    try{
        if (LOCATION.generation === 'ari'||!LOCATION.country||!LOCATION.region) {
            try {
                const address = await getAddressFromOSM(LOCATION.lat, LOCATION.lng);
                if (address) {
                    LOCATION.country = address.country_code || LOCATION.country;
                    LOCATION.countryName = address.country || LOCATION.countryName;
                    LOCATION.region = LOCATION.region||address.state || address.region || address.province || address.county;
                    LOCATION.locality = LOCATION.locality || address.city || address.city_district || address.town;
                    LOCATION.road = address.road || LOCATION.road;
                    countryName = LOCATION.countryName;
                }
            } catch (error) {
                console.error("Error fetching address:", error);
            }
        }

        if (LOCATION.history && LOCATION.links) {
            try {
                const dates = LOCATION.history.map(pano => [pano[1][0], pano[0]]).sort((a, b) => b[0] - a[0]);
                if (dates.length > 0) {
                    const metaData = await fetchGooglePanorama('GetMetadata', LOCATION.links[dates[0][1]][0][1]);
                    var generation = parseMeta(metaData).generation;
                    if(generation=='BadCam')generation='ari'
                    genupdate = generation === 'Gen4' ? null : `:${generation.toLowerCase()}update:`;
                }
            } catch (error) {
                console.error("Error fetching metadata:", error);
            }
        }


        const [currentLink, typeupdate, nearbyUpdate,fetchedCountryName, osm_address] = await Promise.all([
            getShortUrl(),
            CONFIG.FULL_CHECK?checkUpdateTypes():null,
            CONFIG.NEARBY_CHECK?queryByLocation():null,
            LOCATION.generation !== 'ari' ? getCountryName(LOCATION.country || 'Unknown') : Promise.resolve(countryName),
            CONFIG.OSM_ADDRESS ?getAddressFromOSM(LOCATION.lat, LOCATION.lng) : null,
        ]);

        if( CONFIG.OSM_ADDRESS && osm_address) {
            if(!LOCATION.region) LOCATION.region = osm_address.state || osm_address.region || osm_address.province || osm_address.territory || osm_address.county;
            if(!LOCATION.locality) LOCATION.locality = osm_address.city || osm_address.city_district || osm_address.town;
            if(!LOCATION.road) LOCATION.road = osm_address.road || osm_address.street;
        }

        let position_word
        if(LOCATION.locality){
            if(LOCATION.road){
                if(LOCATION.road==LOCATION.locality) position_word='on'
                else position_word='in'
            }
            else position_word='in'
        }
        else{
            if(LOCATION.road){
                position_word='on'
            }
            else position_word='in'
        }

        const activeTypes = [
            typeupdate?.newyear && ':newyear:',
            typeupdate?.newcountry && ':newcountry:',
            typeupdate?.newregion && ':newregion:'
        ].filter(Boolean)

        const emojiMap = {
            ':newyear:': 'https://cdn.discordapp.com/emojis/1270086438054002699.webp',
            ':newcountry:': 'https://cdn.discordapp.com/emojis/972878615408676946.webp',
            ':newregion:': 'https://cdn.discordapp.com/emojis/972878598073634816.webp'
        };
        const reportParts = [
            `:flag_${LOCATION.country ? LOCATION.country.toLowerCase() : ''}:`,
            ...activeTypes,
            !LOCATION.history ? ':newroad:' : '',
            genupdate || '',
            LOCATION.camera === 'smallcam' ? ':smallcam:' : '',
            `${full_months[LOCATION.month - 1]} ${LOCATION.year}`,
            `${position_word} ${LOCATION.locality || LOCATION.road || ''}${(LOCATION.locality || LOCATION.road) ? ', ' : ''}${LOCATION.region}, ${fetchedCountryName}`,
            currentLink || `https://www.google.com/maps/@?api=1&map_action=pano&pano=${LOCATION.panoId}`
        ].filter(Boolean);

        const reportText = reportParts.join(' ');
        GM_setClipboard(reportText, 'text');

        const emojiHtml = activeTypes.map(type =>
                                          `<img src="${emojiMap[type]}" style="width:30px; height:30px; padding:2px;">`
                                         ).join('');
        const discordLink =nearbyUpdate?`https://discord.com/channels/747030604897452130/${nearbyUpdate.channel_id}/${nearbyUpdate.message_id}`:null
        const mapsLink =nearbyUpdate?`https://www.google.com/maps/@?api=1&map_action=pano&pano=${nearbyUpdate.panoId}`:null

        svtDialog({
            title: `Copy Succeeded${nearbyUpdate?` (Nearby update report found ${formatDistance(nearbyUpdate.distance)} away) `:' '}✔️`,
            html:nearbyUpdate?`<div style="padding:2px; font-size:14px !important">
                                ${discordLink ? `✉️ <a href="${discordLink}" target="_blank">Discord Message</a>` : ''}
                                ${mapsLink ? ` 📍 <a href="${mapsLink}" target="_blank">Location</a>` : ''}</div>`
            :(activeTypes.length>0?`<div>${emojiHtml}</div>`:null),
            timer: nearbyUpdate?10000:5000,
            allowOutsideClick:true,
            confirmButtonText: 'Close'
        });
    }
    catch(e){
        console.error('Error generating update report text: '+e)
        showToast('Error Generating ❌');
    }
}

function addUploadButtonToPage() {
    const container = document.querySelector(STREETVIEW_PAGE_HOST);
    if(!container || document.getElementById('mwstmm-main')) return;
    const element = document.createElement('div');

    element.id = 'mwstmm-main';
    element.className = 'svt-map-float-btn';

    element.setAttribute('data-text',"Save to MapMaking")

    element.innerHTML = `<span class="svt-icon-glyph">${svtIcon('save')}</span>
    <div class="mwstmm-settings-option" id="mwstmm-opt-save-loc"/>`;

    container.appendChild(element);
    setTimeout(() => {
        if(document.querySelector(MAPS_SIDE_PANEL)){
            element.style.right='0.85rem'
            element.style.top='4rem'
        }}, 100)

    element.addEventListener('click', async () => {
        clickedMapButton();
    });
}

function addNoteButtonToPage() {
    const container = document.querySelector(STREETVIEW_PAGE_HOST);
    if(!container || document.getElementById('note-btn')) return;

    const element = document.createElement('div');

    element.id = 'note-btn';
    element.className = 'svt-map-float-btn';

    element.innerHTML = `<span class="svt-icon-glyph">${svtIcon('note')}</span>`;
    element.setAttribute('data-text',"Generate update report")

    container.appendChild(element);

    element.addEventListener('click', async () => {
        await generateUpdateReportText()
    });
    setTimeout(() => {
        if(document.querySelector(MAPS_SIDE_PANEL)){
            element.style.right='4rem'
            element.style.top='4rem'
        }}, 100)
}

const HIDE_UI_SELECTORS = [
    '#omnibox-container',
    '#settings-btn',
    '#note-btn',
    '#watermark',
    '#image-header',
    '#mwstmm-main',
    '#titlecard',
    '#pane',
    '.S9kvJb',
    '.widget-image-header-close',
    '.widget-image-header-scrim',
    '[jsaction*="ptrdown:ripple.nested"]',
    '.app-viewcard-strip',
    '.scene-footer',
    '.content-container',
    '.svt-top',
    '.svt-dates',
    '.svt-status',
    '.F63Kk',
    '.AbwhFc',
    '.tGgADf',
    '.e9Chtd',
    '.Hk4XGb',
    '.Owrmqf',
].join(',\n');

const HIDE_UI_CSS = `${HIDE_UI_SELECTORS} {
display: none !important;
}`;

const STREETVIEW_CHROME_VISIBILITY = [
    { key: 'TITLECARD_VISIBILITY', selectors: ['[jsaction*="titlecard.main"]', '.tGgADf'] },
    { key: 'COMPASS_VISIBILITY', selectors: ['[jsaction*="compass.main"]'] },
    { key: 'MINIMAP_VISIBILITY', selectors: ['.pEO5hf'] },
    { key: 'SEARCH_BAR_VISIBILITY', selectors: ['.UL7Qtf [role="search"]'] },
    { key: 'COPYRIGHT_BAR_VISIBILITY', selectors: ['.OFa6ce'] },
    { key: 'ZOOM_CONTROL_VISIBILITY', selectors: ['[jsaction*="zoom.onPointerOut"]'] },
    { key: 'TOP_BAR_VISIBILITY', selectors: ['.mYn9J'] },
    { key: 'GOOGLE_LOGO_VISIBILITY', selectors: ['.kpX1dc'] },
    { key: 'IMAGERY_BAR_VISIBILITY', selectors: ['.WzvKIe'] },
];

let streetViewChromeStyle = null;
let streetViewChromeStyleKey = '';

function applyStreetViewChromeVisibility() {
    const hidden = STREETVIEW_CHROME_VISIBILITY.filter((item) => CONFIG[item.key] === false);
    const key = hidden.map((item) => item.key).join(',');
    if (key === streetViewChromeStyleKey) return;
    streetViewChromeStyleKey = key;
    if (streetViewChromeStyle) {
        streetViewChromeStyle.remove();
        streetViewChromeStyle = null;
    }
    if (!hidden.length) return;
    const css = hidden.map((item) => item.selectors.join(',\n')).join(',\n') + ' {\ndisplay: none !important;\n}';
    streetViewChromeStyle = GM_addStyle(css);
}

function toggleMinimapSplit() {
    const visible = (el) => {
        if (!el) return false;
        const box = el.getBoundingClientRect();
        return box.width > 0 && box.height > 0 && getComputedStyle(el).display !== 'none';
    };
    const expand = document.querySelector('button[jsaction*="click:minimap.split"]');
    const collapse = document.querySelector('button[jsaction*="minimap.splitClose"]');
    const btn = visible(expand) ? expand : (visible(collapse) ? collapse : null);
    if (!btn) {
        showToast('Minimap Unavailable ❌');
        return;
    }
    btn.click();
}

let hideUiClosedDrawer = false;
let hideUiDrawerSyncTimer = 0;
let hideUiDrawerSyncUntil = 0;
let hideUiDrawerLastClick = 0;

function mapsDrawerToggleButton() {
    return document.querySelector('button.yra0jd, button[jsaction*="drawer.close"], button[jsaction*="drawer.open"]');
}

function mapsDrawerAction() {
    return mapsDrawerToggleButton()?.getAttribute('jsaction') || '';
}

function mapsDrawerPaneWidth() {
    const pane = document.querySelector('.w6VYqd');
    if (!pane) return 0;
    const style = getComputedStyle(pane);
    if (style.display === 'none' || style.visibility === 'hidden') return 0;
    return pane.getBoundingClientRect().width;
}

function mapsDrawerIsOpen() {
    return mapsDrawerPaneWidth() > 8;
}

function clickMapsDrawerToggle() {
    const btn = mapsDrawerToggleButton();
    if (!btn) return;
    const now = Date.now();
    if (now - hideUiDrawerLastClick < 400) return;
    hideUiDrawerLastClick = now;
    btn.click();
}

function syncMapsDrawer(wantOpen) {
    const btn = mapsDrawerToggleButton();
    if (!btn) return false;
    const action = mapsDrawerAction();
    const open = mapsDrawerIsOpen();
    if (wantOpen) {
        if (open) return true;
        if (action.includes('drawer.open')) clickMapsDrawerToggle();
        return mapsDrawerIsOpen();
    }
    if (!open) return true;
    if (action.includes('drawer.close')) clickMapsDrawerToggle();
    return false;
}

function stopHideUiDrawerSync() {
    if (!hideUiDrawerSyncTimer) return;
    clearInterval(hideUiDrawerSyncTimer);
    hideUiDrawerSyncTimer = 0;
}

function startHideUiDrawerSync(wantOpen) {
    stopHideUiDrawerSync();
    hideUiDrawerSyncUntil = Date.now() + 2500;
    const tick = () => {
        if (wantOpen) {
            if (isHidden) {
                stopHideUiDrawerSync();
                return;
            }
            if (syncMapsDrawer(true) || Date.now() > hideUiDrawerSyncUntil) stopHideUiDrawerSync();
            return;
        }
        if (!isHidden) {
            stopHideUiDrawerSync();
            return;
        }
        syncMapsDrawer(false);
    };
    tick();
    if (!hideUiDrawerSyncTimer) hideUiDrawerSyncTimer = setInterval(tick, 120);
}

function toggleElementHidden() {
    if (!isHidden) {
        hideUiClosedDrawer = mapsDrawerIsOpen();
        isHidden = true;
        if (hideUiClosedDrawer) syncMapsDrawer(false);
        cleanStyle = GM_addStyle(HIDE_UI_CSS);
        startHideUiDrawerSync(false);
    } else {
        stopHideUiDrawerSync();
        cleanStyle.remove();
        isHidden = false;
        if (hideUiClosedDrawer) startHideUiDrawerSync(true);
        hideUiClosedDrawer = false;
    }
}

function waitForElement(selector, callback) {
    const el = document.querySelector(selector);
    if (el) {
        callback(el);
        return;
    }

    const observer = new MutationObserver(() => {
        const el = document.querySelector(selector);
        if (el) {
            observer.disconnect();
            callback(el);
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
    });
}

const MINIMAP_MIN_ZOOM = 0;
function patchMinimapZoomSource(code) {
    const zoomOutRe = /([A-Za-z$_][\w$]*)!==void 0&&\1-1>=10&&/g;
    if (!zoomOutRe.test(code)) return null;
    const patched = code.replace(zoomOutRe, (match) => match.replace('-1>=10&&', `-1>=${MINIMAP_MIN_ZOOM}&&`));
    return patched.replace(/([A-Za-z$_][\w$]*)!==void 0&&\1>10,/g, (match) => match.replace('>10,', `>${MINIMAP_MIN_ZOOM},`));
}
function installMinimapMinZoomBypass() {
    const page = unsafeWindow;
    const proto = page.HTMLScriptElement.prototype;
    const srcDesc = Object.getOwnPropertyDescriptor(proto, 'src');
    if (!srcDesc || typeof srcDesc.set !== 'function' || !srcDesc.configurable) return;
    const nativeSet = srcDesc.set;
    const nativeGet = srcDesc.get;
    const nativeAppend = page.Node.prototype.appendChild;
    const nativeInsert = page.Node.prototype.insertBefore;
    const waiting = new WeakMap();
    function urlOf(value) {
        if (typeof value === 'string') return value;
        if (value == null) return '';
        try {
            const text = String(value);
            return text === '[object Object]' ? '' : text;
        } catch (e) {
            return '';
        }
    }
    function shouldIntercept(url) {
        if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_MINIMAP_ZOOM')) return false;
        if (!url.includes('/maps/_/js/') || url.startsWith('blob:')) return false;
        return url.includes('ed=1') || url.includes('maps.m.') || url.includes('maps.w.');
    }
    function patchWorkerFactory(code) {
        const needle = 'return new Worker(_.dd(a),b)';
        if (!code.includes(needle)) return code;
        return code.replace(needle, 'return new (window.__svtNewWorker||Worker)(_.dd(a),b)');
    }
    function finish(el, assigned) {
        const job = waiting.get(el);
        try {
            nativeSet.call(el, assigned);
        } catch (e) {
            try { nativeSet.call(el, job ? job.url : assigned); } catch (err) {}
        }
        if (job) job.ready = true;
    }
    function rewrite(el, url) {
        const job = waiting.get(el);
        page.fetch(url, {credentials: 'same-origin'}).then((res) => {
            if (!res.ok) throw new Error(String(res.status));
            return res.text();
        }).then((code) => {
            let patched = patchMinimapZoomSource(code) || code;
            patched = patchWorkerFactory(patched);
            if (patched === code) {
                finish(el, url);
                return;
            }
            const blob = new page.Blob([patched], {type: 'text/javascript'});
            const blobUrl = page.URL.createObjectURL(blob);
            el.addEventListener('load', () => page.URL.revokeObjectURL(blobUrl), {once: true});
            finish(el, blobUrl);
        }).catch(() => {
            finish(el, url);
        }).finally(() => {
            if (job) job.ready = true;
            if (job && job.resolve) job.resolve();
        });
    }
    function delayInsertion(parent, node, original, args) {
        const job = node && node.tagName === 'SCRIPT' ? waiting.get(node) : null;
        if (!job || job.ready) return original.apply(parent, args);
        job.promise.then(() => {
            if (!node.isConnected) original.apply(parent, args);
        });
        return node;
    }
    Object.defineProperty(proto, 'src', {
        configurable: true,
        enumerable: srcDesc.enumerable,
        get() {
            const job = waiting.get(this);
            if (job && !job.ready) return job.url;
            return nativeGet.call(this);
        },
        set(value) {
            const url = urlOf(value);
            if (!shouldIntercept(url) || waiting.has(this)) {
                if (!shouldIntercept(url)) waiting.delete(this);
                return nativeSet.call(this, value);
            }
            let resolve;
            const promise = new page.Promise((r) => { resolve = r; });
            waiting.set(this, {url, ready: false, promise, resolve});
            rewrite(this, url);
        },
    });
    page.Node.prototype.appendChild = function(node) {
        return delayInsertion(this, node, nativeAppend, arguments);
    };
    page.Node.prototype.insertBefore = function(node) {
        return delayInsertion(this, node, nativeInsert, arguments);
    };
}

// =========================================================================
// Native mapcore Street View Coverage Layer Customizer (sxforms + Pzb hook)
// =========================================================================
function getCoverageStyleConfig() {
    const cfg = {
        ...DEFAULT_COVERAGE_STYLE,
        ...(CONFIG && CONFIG.COVERAGE_STYLE ? CONFIG.COVERAGE_STYLE : {}),
    };
    if (typeof coreServiceOn === 'function') {
        if (!coreServiceOn('CORE_COVERAGE_STYLE')) cfg.enabled = false;
        if (!coreServiceOn('CORE_COVERAGE_FILTER')) cfg.filter = 'all';
    }
    return cfg;
}

function saveCoverageStyleConfig(nextStyle) {
    CONFIG = {
        ...CONFIG,
        COVERAGE_STYLE: { ...DEFAULT_COVERAGE_STYLE, ...nextStyle },
    };
    GM_setValue('PANO_DETECTIVE_CONFIG', JSON.stringify(CONFIG));
    updateCoverageBarState();
    broadcastCoverageStyleConfig();
}

function broadcastCoverageStyleConfig() {
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const cfg = getCoverageStyleConfig();
    try { page.__svtCoverageCfg = cfg; } catch (e) {}
    const workers = page.__svtCoverageWorkers;
    if (!workers || !workers.length) return;
    for (const worker of workers) {
        try { worker.postMessage({ __svtCoverageCfg: cfg }); } catch (e) {}
    }
}

function sxformsStyleKey(s) {
    const {
        enabled, officialCore, officialHalo, officialCoreWidth, officialHaloWidth, officialOpacity,
        unofficialCore, unofficialHalo, unofficialCoreWidth, unofficialHaloWidth, unofficialDashed,
        areaColor, areaOpacity, photosphereRing, photosphereFill, applyToAllThemes, blobbyLowZoom,
    } = s;
    return JSON.stringify({
        enabled, officialCore, officialHalo, officialCoreWidth, officialHaloWidth, officialOpacity,
        unofficialCore, unofficialHalo, unofficialCoreWidth, unofficialHaloWidth, unofficialDashed,
        areaColor, areaOpacity, photosphereRing, photosphereFill, applyToAllThemes, blobbyLowZoom,
    });
}

function buildCoverageWorkerBootstrap(absUrl, origin, styleCfg) {
    return `
(function() {
  const ORIGIN = ${JSON.stringify(origin)};
  const ORIG_URL = ${JSON.stringify(absUrl)};
  let CFG = ${JSON.stringify(styleCfg)};
  const resolveUrl = (u) => (typeof u === 'string' && u.startsWith('/') ? ORIGIN + u : u);
  const coverageCcForFilter = (filter) => {
if (filter === 'official') return '!1m3!1e2!2b1!3e2!2b1';
if (filter === 'unofficial') return '!1m3!1e10!2b1!3e2!1m3!1e9!2b1!3e2!2b1';
if (filter === 'off') return '!2b0';
return '';
  };
  const rewriteCoverageTileUrl = (url) => {
const cc = coverageCcForFilter(CFG && CFG.filter);
if (!cc || typeof url !== 'string' || url.indexOf('2ssvv') < 0) return url;
const at = url.indexOf('1scc');
if (at < 0) return url;
const bang = url.indexOf('!2s', at);
const star = url.indexOf('*212s', at);
let start = -1;
if (bang >= 0 && (star < 0 || bang < star)) start = bang + 3;
else if (star >= 0) start = star + 5;
if (start < 0) return url;
let end = url.indexOf('!', start);
if (end < 0) end = url.length;
return url.slice(0, start) + cc.split('!').join('*21') + url.slice(end);
  };
  self.addEventListener('message', (ev) => {
if (!ev || !ev.data || !ev.data.__svtCoverageCfg) return;
CFG = ev.data.__svtCoverageCfg;
try { ev.stopImmediatePropagation(); } catch (e) {}
  });

  const origImportScripts = self.importScripts;
  self.importScripts = function(...urls) {
return origImportScripts.apply(this, urls.map(u => resolveUrl(String(u))));
  };

  const origXhrOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
return origXhrOpen.call(this, method, rewriteCoverageTileUrl(resolveUrl(String(url))), ...rest);
  };

  function hexToRgb24(hex, fallback) {
if (typeof hex !== 'string') return fallback;
const clean = hex.trim().replace(/^#/, '');
if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
return parseInt(clean, 16) >>> 0;
  }
  function clampInt(v, min, max) {
const n = Math.round(Number(v));
if (!Number.isFinite(n)) return min;
return Math.max(min, Math.min(max, n));
  }
  function clampFloat(v, min, max) {
const n = Number(v);
if (!Number.isFinite(n)) return min;
return Math.max(min, Math.min(max, n));
  }
  function readVarint(b, pos) {
let val = 0n, shift = 0n;
while (pos < b.length) {
  const byte = b[pos++];
  val |= BigInt(byte & 0x7f) << shift;
  if ((byte & 0x80) === 0) return [val, pos];
  shift += 7n;
}
return [val, pos];
  }
  function encodeVarint(v) {
const out = [];
let n = BigInt(v);
if (n < 0n) n = 0n;
while (n >= 0x80n) {
  out.push(Number((n & 0x7fn) | 0x80n));
  n >>= 7n;
}
out.push(Number(n));
return new Uint8Array(out);
  }
  function concatU8(parts) {
let total = 0;
for (let i = 0; i < parts.length; i++) total += parts[i].length;
const out = new Uint8Array(total);
let off = 0;
for (let i = 0; i < parts.length; i++) {
  out.set(parts[i], off);
  off += parts[i].length;
}
return out;
  }
  function encodeTag(fn, wt) {
return encodeVarint((BigInt(fn) << 3n) | BigInt(wt));
  }
  function wrapLD(fn, payload) {
return concatU8([encodeTag(fn, 2), encodeVarint(payload.length), payload]);
  }
  function wrapVarint(fn, val) {
return concatU8([encodeTag(fn, 0), encodeVarint(val)]);
  }
  function wrapFixed32(fn, u32) {
const out = new Uint8Array(4);
new DataView(out.buffer).setUint32(0, u32 >>> 0, true);
return concatU8([encodeTag(fn, 5), out]);
  }
  function wrapFloat32(fn, f32) {
const out = new Uint8Array(4);
new DataView(out.buffer).setFloat32(0, f32, true);
return concatU8([encodeTag(fn, 5), out]);
  }
  function splitFields(b) {
const out = [];
let p = 0;
while (p < b.length) {
  const start = p;
  const [tag, p1] = readVarint(b, p);
  const fn = Number(tag >> 3n), wt = Number(tag & 7n);
  if (wt === 0) {
    const [v, p2] = readVarint(b, p1);
    out.push({ fn, wt, v, num: v <= 0xffffffffn ? Number(v) : -1, raw: b.subarray(start, p2) });
    p = p2;
  } else if (wt === 1) {
    out.push({ fn, wt, raw: b.subarray(start, p1 + 8) });
    p = p1 + 8;
  } else if (wt === 2) {
    const [l, p2] = readVarint(b, p1);
    const end = p2 + Number(l);
    if (end > b.length || l < 0n) break;
    out.push({ fn, wt, data: b.subarray(p2, end), raw: b.subarray(start, end) });
    p = end;
  } else if (wt === 5) {
    const dv = new DataView(b.buffer, b.byteOffset + p1, 4);
    out.push({ fn, wt, u32: dv.getUint32(0, true), f32: dv.getFloat32(0, true), raw: b.subarray(start, p1 + 4) });
    p = p1 + 4;
  } else {
    break;
  }
}
return out;
  }

  function makeColorWrapper(rgb24, opacity) {
const parts = [];
if (rgb24 != null) parts.push(wrapFixed32(1, rgb24 & 0xffffff));
if (opacity != null) parts.push(wrapFloat32(2, clampFloat(opacity, 0, 1)));
return concatU8(parts);
  }

  function makeStrokeStyleData(opts) {
const parts = [];
if (opts.rgb != null || (opts.opacity != null && opts.opacity < 0.999)) {
  parts.push(wrapLD(1, makeColorWrapper(opts.rgb, opts.opacity)));
}
if (opts.width != null) {
  parts.push(wrapVarint(4, clampInt(opts.width, 0, 255)));
  parts.push(wrapVarint(5, 1));
}
if (opts.dashRaw) {
  parts.push(opts.dashRaw);
}
if (opts.disabled) {
  parts.push(wrapVarint(15, 1));
}
return concatU8(parts);
  }

  function makeLineTransformKF(zoom, strokes, rank) {
const lineParts = strokes.map(s => wrapLD(1, concatU8([
  wrapVarint(1, s.idx),
  wrapLD(2, makeStrokeStyleData(s)),
])));
if (rank != null) lineParts.push(wrapVarint(2, rank));
return wrapLD(1, concatU8([
  wrapFloat32(1, zoom),
  wrapLD(3, concatU8(lineParts)),
]));
  }

  function makeAreaTransformKF(zoom, rgb24, opacity, rank) {
const areaParts = [wrapLD(1, makeColorWrapper(rgb24, opacity))];
if (rank != null) areaParts.push(wrapVarint(3, rank));
return wrapLD(1, concatU8([
  wrapFloat32(1, zoom),
  wrapLD(4, concatU8(areaParts)),
]));
  }

  function makeDotTransformKF(zoom, ringRgb, fillRgb, opacity) {
const ring = wrapLD(3, concatU8([
  wrapVarint(1, 2),
  wrapLD(2, wrapLD(7, makeColorWrapper(ringRgb, opacity))),
]));
const fill = wrapLD(3, concatU8([
  wrapVarint(1, 3),
  wrapLD(2, wrapLD(7, makeColorWrapper(fillRgb, opacity))),
]));
return wrapLD(1, concatU8([
  wrapFloat32(1, zoom),
  wrapLD(14, wrapLD(1, concatU8([ring, fill]))),
]));
  }

  function extractDashByZoom(entryBytes) {
const dashes = [];
for (const kf of splitFields(entryBytes)) {
  if (kf.fn !== 1 || kf.wt !== 2) continue;
  let z = 0;
  let dashRaw = null;
  for (const f of splitFields(kf.data)) {
    if (f.fn === 1 && f.wt === 5) z = f.f32;
    if (f.fn === 3 && f.wt === 2) {
      for (const st of splitFields(f.data)) {
        if (st.fn !== 1 || st.wt !== 2) continue;
        const d = splitFields(st.data).find(x => x.fn === 2 && x.wt === 2);
        if (!d) continue;
        const f6 = splitFields(d.data).find(x => x.fn === 6 && x.wt === 2);
        if (f6) dashRaw = f6.raw;
      }
    }
  }
  if (dashRaw) dashes.push({ z, dashRaw });
}
return dashes;
  }

  function readStrokeColors(entryBytes) {
const colors = [];
for (const kf of splitFields(entryBytes)) {
  if (kf.fn !== 1 || kf.wt !== 2) continue;
  for (const f of splitFields(kf.data)) {
    if (f.fn !== 3 || f.wt !== 2) continue;
    for (const st of splitFields(f.data)) {
      if (st.fn !== 1 || st.wt !== 2) continue;
      const sfs = splitFields(st.data);
      const d = sfs.find(x => x.fn === 2 && x.wt === 2);
      if (!d) continue;
      const cw = splitFields(d.data).find(x => x.fn === 1 && x.wt === 2);
      if (!cw) continue;
      const cf = splitFields(cw.data).find(x => x.fn === 1 && x.wt === 5);
      if (cf) colors.push(cf.u32 & 0xffffff);
    }
  }
}
return colors;
  }

  function patchSxforms(buf) {
const filter = CFG.filter || 'all';
const hideOfficial = filter === 'unofficial' || filter === 'off';
const hideUnofficial = filter === 'official' || filter === 'off';
const styleOn = CFG.enabled !== false;
if (!styleOn && !hideOfficial && !hideUnofficial) return buf;
const sameHex = (value, hex) => String(value || '').toLowerCase() === hex;
const nativeLook = !styleOn || (
  CFG.preset === 'Default'
  && sameHex(CFG.officialCore, '#129eaf')
  && sameHex(CFG.officialHalo, '#a1e4f2')
  && sameHex(CFG.unofficialCore, '#129eaf')
  && sameHex(CFG.unofficialHalo, '#cbf0f8')
  && CFG.unofficialDashed !== false
  && sameHex(CFG.photosphereRing, '#129eaf')
  && sameHex(CFG.photosphereFill, '#12b5cb')
  && sameHex(CFG.areaColor, '#549fb8')
  && !CFG.blobbyLowZoom
);
if (nativeLook && !hideOfficial && !hideUnofficial) return buf;
const recolor = styleOn && !nativeLook;

const offCore = hexToRgb24(CFG.officialCore, 0x129eaf);
const offHalo = hexToRgb24(CFG.officialHalo, 0xa1e4f2);
const offCoreW = clampInt(Number(CFG.officialCoreWidth) * 8, 2, 160);
const offHaloW = clampInt(Number(CFG.officialHaloWidth) * 8, 0, 200);
const offOpacity = clampFloat(CFG.officialOpacity, 0.05, 1);

const unCore = hexToRgb24(CFG.unofficialCore, 0x129eaf);
const unHalo = hexToRgb24(CFG.unofficialHalo, 0xcbf0f8);
const unCoreW = clampInt(Number(CFG.unofficialCoreWidth) * 8, 2, 140);
const unHaloW = clampInt(Number(CFG.unofficialHaloWidth) * 8, 0, 180);
const unDashed = CFG.unofficialDashed !== false;

const areaRgb = hexToRgb24(CFG.areaColor, 0x549fb8);
const areaOp = CFG.blobbyLowZoom
  ? Math.max(clampFloat(CFG.areaOpacity, 0, 1), 0.72)
  : clampFloat(CFG.areaOpacity, 0, 1);

const dotRing = hexToRgb24(CFG.photosphereRing, 0x129eaf);
const dotFill = hexToRgb24(CFG.photosphereFill, 0x12b5cb);
const allThemes = CFG.applyToAllThemes !== false;
const blobby = !!CFG.blobbyLowZoom;

const GROUP_LINE = 29531467;
const GROUP_AREA = 29563795;
const GROUP_DOT = 26650519;
const TAG_OFFICIAL = new Set([3737, 3727]);
const TAG_UNOFFICIAL = new Set([3738, 3728]);
const DOT_TAGS = new Set([3739, 3729]);
const HIDE_DOT_TAGS = new Set([3739]);
const ACTIVE_THEMES = allThemes ? new Set([24, 25, 26]) : new Set([24]);
const hideDots = hideUnofficial;

function buildOfficialBaseGeom() {
  const halo0 = offHaloW === 0;
  if (blobby) {
    return concatU8([
      makeLineTransformKF(0, [
        { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 2.1, 8, 220), opacity: offOpacity, disabled: halo0 },
        { idx: 1, rgb: offCore, width: clampInt(offCoreW * 2.1, 8, 180), opacity: offOpacity },
      ], 180003),
      makeLineTransformKF(11, [
        { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 1.35, 4, 200), opacity: offOpacity, disabled: halo0 },
        { idx: 1, rgb: offCore, width: clampInt(offCoreW * 1.35, 4, 160), opacity: offOpacity },
      ]),
      makeLineTransformKF(14, [
        { idx: 0, rgb: offHalo, width: offHaloW, opacity: offOpacity, disabled: halo0 },
        { idx: 1, rgb: offCore, width: offCoreW, opacity: offOpacity },
      ]),
      makeLineTransformKF(19, [
        { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 1.2, 4, 220), opacity: offOpacity, disabled: halo0 },
        { idx: 1, rgb: offCore, width: clampInt(offCoreW * 1.2, 4, 180), opacity: offOpacity },
      ]),
    ]);
  }
  return concatU8([
    makeLineTransformKF(0, [
      { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 0.72, 4, 180), opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: offCore, width: clampInt(offCoreW * 0.55, 4, 140), opacity: offOpacity },
    ], 180003),
    makeLineTransformKF(14, [
      { idx: 0, rgb: offHalo, width: offHaloW, opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: offCore, width: offCoreW, opacity: offOpacity },
    ]),
    makeLineTransformKF(19, [
      { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 1.18, 4, 200), opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: offCore, width: clampInt(offCoreW * 1.25, 4, 180), opacity: offOpacity },
    ]),
  ]);
}

function buildUnofficialBaseGeom(origEntryBytes) {
  const halo0 = unHaloW === 0;
  const dashes = unDashed ? extractDashByZoom(origEntryBytes) : [];
  const dashLow = dashes.length ? dashes[0].dashRaw : null;
  const dashHigh = dashes.length > 1 ? dashes[1].dashRaw : dashLow;
  return concatU8([
    makeLineTransformKF(0, [
      { idx: 0, rgb: unHalo, width: halo0 ? 0 : clampInt(unHaloW * (blobby ? 1.5 : 0.65), 4, 180), opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: unCore, width: clampInt(unCoreW * (blobby ? 1.5 : 0.65), 4, 140), opacity: offOpacity, dashRaw: dashLow },
    ], 180002),
    makeLineTransformKF(16, [
      { idx: 0, rgb: unHalo, width: unHaloW, opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: unCore, width: unCoreW, opacity: offOpacity, dashRaw: dashHigh },
    ]),
  ]);
}

function buildColorOverride(haloRgb, coreRgb, haloW, coreW, haloDisabled, opacity) {
  return makeLineTransformKF(0, [
    { idx: 0, rgb: haloRgb, width: haloW, opacity, disabled: haloDisabled },
    { idx: 1, rgb: coreRgb, width: coreW, opacity },
  ]);
}

const topFields = splitFields(buf);
const rebuiltTop = topFields.map(tf => {
  if (tf.fn === 8 && tf.wt === 2) {
    const f8Children = splitFields(tf.data).map(c1 => {
      if (c1.fn !== 1 || c1.wt !== 2) return c1.raw;
      const innerFields = splitFields(c1.data);
      const f11Field = innerFields.find(x => x.fn === 11 && x.wt === 2);
      if (!f11Field) return c1.raw;

      const txEntries = splitFields(f11Field.data);
      const txList = txEntries.map(ent => (ent.fn === 1 && ent.wt === 2 ? ent.data : null));
      const txRawList = txEntries.map(ent => ent.raw);
      const claimedTx = new Set();
      let matchedRules = 0;
      const officialTxIdx = new Set();
      for (const ch of innerFields) {
        if (ch.fn !== 1 || ch.wt !== 2) continue;
        const fs = splitFields(ch.data);
        const group = fs.find(x => x.fn === 2 && x.wt === 0)?.num;
        const tag = fs.find(x => x.fn === 3 && x.wt === 0)?.num;
        const txIdx = fs.find(x => x.fn === 8 && x.wt === 0)?.num;
        if (group === GROUP_LINE && TAG_OFFICIAL.has(tag) && txIdx != null) officialTxIdx.add(txIdx);
      }

      const setTxInPlace = (origTxIdx, newPayload) => {
        if (origTxIdx >= 0 && origTxIdx < txRawList.length && !claimedTx.has(origTxIdx)) {
          claimedTx.add(origTxIdx);
          txRawList[origTxIdx] = wrapLD(1, newPayload);
        }
      };

      for (const ch of innerFields) {
        if (ch.fn !== 1 || ch.wt !== 2) continue;
        const fs = splitFields(ch.data);
        const theme = fs.find(x => x.fn === 1 && x.wt === 0)?.num;
        const group = fs.find(x => x.fn === 2 && x.wt === 0)?.num;
        const tag = fs.find(x => x.fn === 3 && x.wt === 0)?.num;
        const txIdx = fs.find(x => x.fn === 8 && x.wt === 0)?.num;
        if (txIdx == null || txIdx < 0 || txIdx >= txList.length) continue;

        const hiddenLine = makeLineTransformKF(0, [
          { idx: 0, width: 0, disabled: true },
          { idx: 1, width: 0, disabled: true },
        ]);
        if (group === GROUP_LINE && TAG_OFFICIAL.has(tag)) {
          if (hideOfficial) {
            matchedRules++;
            setTxInPlace(txIdx, hiddenLine);
          } else if (recolor && theme === 0) {
            matchedRules++;
            setTxInPlace(txIdx, buildOfficialBaseGeom());
          } else if (recolor && ACTIVE_THEMES.has(theme)) {
            matchedRules++;
            setTxInPlace(txIdx, buildColorOverride(offHalo, offCore, offHaloW, offCoreW, offHaloW === 0, offOpacity));
          }
        } else if (group === GROUP_LINE && TAG_UNOFFICIAL.has(tag)) {
          if (hideUnofficial) {
            matchedRules++;
            if (!officialTxIdx.has(txIdx) || hideOfficial) setTxInPlace(txIdx, hiddenLine);
          } else if (recolor && theme === 0) {
            matchedRules++;
            setTxInPlace(txIdx, buildUnofficialBaseGeom(txList[txIdx]));
          } else if (recolor && ACTIVE_THEMES.has(theme)) {
            matchedRules++;
            setTxInPlace(txIdx, buildColorOverride(unHalo, unCore, unHaloW, unCoreW, unHaloW === 0, offOpacity));
          }
        } else if (group === GROUP_AREA && TAG_OFFICIAL.has(tag) && hideOfficial) {
          matchedRules++;
          setTxInPlace(txIdx, hiddenLine);
        } else if (group === GROUP_AREA && TAG_OFFICIAL.has(tag) && recolor) {
          matchedRules++;
          setTxInPlace(txIdx, makeAreaTransformKF(0, areaRgb, areaOp, theme === 0 ? 180003 : null));
        }
      }

      // Color-signature fallback if Google ever renumbers group/tag IDs
      if (matchedRules === 0) {
        const hiddenLine = makeLineTransformKF(0, [
          { idx: 0, width: 0, disabled: true },
          { idx: 1, width: 0, disabled: true },
        ]);
        for (let i = 0; i < txList.length; i++) {
          if (!txList[i]) continue;
          const cols = readStrokeColors(txList[i]);
          if (cols.length >= 2 && cols[0] === 0xa1e4f2 && cols[1] === 0x129eaf) {
            if (hideOfficial) {
              txRawList[i] = wrapLD(1, hiddenLine);
            } else if (recolor) {
              txRawList[i] = wrapLD(1, makeLineTransformKF(0, [
                { idx: 0, rgb: offHalo, width: offHaloW, opacity: offOpacity, disabled: offHaloW === 0 },
                { idx: 1, rgb: offCore, width: offCoreW, opacity: offOpacity },
              ]));
            }
          } else if (cols.length >= 2 && cols[0] === 0xcbf0f8 && cols[1] === 0x129eaf) {
            if (hideUnofficial) {
              txRawList[i] = wrapLD(1, hiddenLine);
            } else if (recolor) {
              txRawList[i] = wrapLD(1, makeLineTransformKF(0, [
                { idx: 0, rgb: unHalo, width: unHaloW, opacity: offOpacity, disabled: unHaloW === 0 },
                { idx: 1, rgb: unCore, width: unCoreW, opacity: offOpacity },
              ]));
            }
          }
        }
      }

      const rebuiltF11 = wrapLD(11, concatU8(txRawList));
      const finalInner = innerFields.map(ch => (ch.fn === 11 && ch.wt === 2 ? rebuiltF11 : ch.raw));
      return wrapLD(1, concatU8(finalInner));
    });
    return wrapLD(8, concatU8(f8Children));
  }

  if (tf.fn === 9 && tf.wt === 2 && (recolor || hideDots)) {
    const f9Children = splitFields(tf.data).map(c1 => {
      if (c1.fn !== 1 || c1.wt !== 2) return c1.raw;
      const innerFields = splitFields(c1.data);
      const f11Field = innerFields.find(x => x.fn === 11 && x.wt === 2);
      if (!f11Field) return c1.raw;

      const dotTxSet = new Set();
      for (const ch of innerFields) {
        if (ch.fn !== 1 || ch.wt !== 2) continue;
        const fs = splitFields(ch.data);
        const theme = fs.find(x => x.fn === 1 && x.wt === 0)?.num;
        const group = fs.find(x => x.fn === 2 && x.wt === 0)?.num;
        const tag = fs.find(x => x.fn === 3 && x.wt === 0)?.num;
        const txIdx = fs.find(x => x.fn === 8 && x.wt === 0)?.num;
        const tagSet = hideDots ? HIDE_DOT_TAGS : DOT_TAGS;
        if (group === GROUP_DOT && tagSet.has(tag) && (allThemes || theme === 24 || theme === 0) && txIdx != null) {
          dotTxSet.add(txIdx);
        }
      }
      if (!dotTxSet.size) return c1.raw;

      const hiddenDot = makeDotTransformKF(0, 0x000000, 0x000000, 0);
      const txRawList = splitFields(f11Field.data).map((ent, i) => {
        if (!dotTxSet.has(i)) return ent.raw;
        if (hideDots) return wrapLD(1, hiddenDot);
        const copy = new Uint8Array(ent.raw);
        for (let j = 0; j < copy.length - 4; j++) {
          if (copy[j] === 0x0d && copy[j + 4] === 0x00) {
            const rgb = copy[j + 1] | (copy[j + 2] << 8) | (copy[j + 3] << 16);
            let rep = null;
            if (rgb === 0x129eaf || rgb === 0x366777) rep = dotRing;
            else if (rgb === 0xcbf0f8 || rgb === 0x12b5cb || rgb === 0x03a9f4 || rgb === 0x202c31) rep = dotFill;
            if (rep != null) {
              copy[j + 1] = rep & 0xff;
              copy[j + 2] = (rep >> 8) & 0xff;
              copy[j + 3] = (rep >> 16) & 0xff;
            }
          }
        }
        return copy;
      });

      const rebuiltF11 = wrapLD(11, concatU8(txRawList));
      const finalInner = innerFields.map(ch => (ch.fn === 11 && ch.wt === 2 ? rebuiltF11 : ch.raw));
      return wrapLD(1, concatU8(finalInner));
    });
    return wrapLD(9, concatU8(f9Children));
  }

  return tf.raw;
});

return concatU8(rebuiltTop);
  }

  const origFetch = self.fetch;
  self.fetch = async function(input, init) {
let arg = input;
if (typeof input === 'string') arg = rewriteCoverageTileUrl(resolveUrl(input));
else if (input && typeof input.url === 'string') {
  const nextUrl = rewriteCoverageTileUrl(resolveUrl(input.url));
  arg = nextUrl === input.url ? input : new Request(nextUrl, input);
}
const url = typeof arg === 'string' ? arg : (arg && arg.url) || '';
const fetchInit = url.includes('/maps/vt/sxforms') ? Object.assign({}, init || {}, { cache: 'reload' }) : init;
const resp = await origFetch.call(this, arg, fetchInit);
if (url.includes('/maps/vt/sxforms') && resp.ok) {
  try {
    const ab = await resp.arrayBuffer();
    const patched = patchSxforms(new Uint8Array(ab));
    const headers = new Headers(resp.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    return new Response(patched, { status: resp.status, statusText: resp.statusText, headers });
  } catch (err) {
    console.warn('[SVT] sxforms patch failed, falling back to native style:', err);
  }
}
return resp;
  };

  try {
const xhr = new XMLHttpRequest();
xhr.open('GET', ORIG_URL, false);
xhr.send(null);
if (xhr.status >= 200 && xhr.status < 300) {
  const patchedCode = xhr.responseText
    .replace(/\\b(ea|globalThis|self)\\.location\\.href\\b/g, JSON.stringify(ORIG_URL));
  (0, eval)(patchedCode);
} else {
  origImportScripts(ORIG_URL);
}
  } catch (err) {
console.warn('[SVT] worker bootstrap fallback:', err);
try { origImportScripts(ORIG_URL); } catch (_) {}
  }
})();
`;
}

function buildCoveragePageHookSource(styleCfg) {
    // Concatenate, do not interpolate: the bootstrap source contains `${...}` templates.
    return [
        '(() => {',
        'if (window.__svtCoverageWorkerHooked || typeof Worker !== "function") return;',
        'const buildCoverageWorkerBootstrap = ' + buildCoverageWorkerBootstrap.toString() + ';',
        'const INITIAL_CFG = ' + JSON.stringify(styleCfg) + ';',
        'window.__svtCoverageWorkerHooked = true;',
        'window.__svtCoverageCfg = INITIAL_CFG;',
        'const OrigWorker = window.Worker;',
        'let ttPolicy = null;',
        'try {',
        '  if (window.trustedTypes && typeof window.trustedTypes.createPolicy === "function") {',
        '    ttPolicy = window.trustedTypes.createPolicy("svt_mc_worker_" + Math.random().toString(36).slice(2), { createScriptURL: function (s) { return s; } });',
        '  }',
        '} catch (e) {}',
        'function shouldWrapCoverageWorker(name, urlStr) {',
        '  if (/^(mc3|mcl3|mcs|mcl|mc|vtw|mvl|9ps|vt)/.test(name)) return true;',
        '  return urlStr.indexOf("wtd,b,mc") !== -1 || urlStr.indexOf("wtd,b,vtw") !== -1 || urlStr.indexOf("mapcore") !== -1 || urlStr.indexOf("/maps/") !== -1;',
        '}',
        'function WrappedWorker(scriptURL, options) {',
        '  const urlStr = scriptURL == null ? "" : String(scriptURL);',
        '  const name = (options && options.name) || "";',
        '  if (shouldWrapCoverageWorker(name, urlStr)) {',
        '    try {',
        '      const absUrl = new URL(urlStr, location.href).href;',
        '      const boot = buildCoverageWorkerBootstrap(absUrl, location.origin, window.__svtCoverageCfg || INITIAL_CFG);',
        '      const blob = new Blob([boot], { type: "text/javascript" });',
        '      const blobUrl = URL.createObjectURL(blob);',
        '      const safeUrl = ttPolicy ? ttPolicy.createScriptURL(blobUrl) : blobUrl;',
        '      const worker = new OrigWorker(safeUrl, options);',
        '      (window.__svtCoverageWorkers || (window.__svtCoverageWorkers = [])).push(worker);',
        '      return worker;',
        '    } catch (err) {',
        '      console.warn("[SVT] Worker wrap failed, using native Worker:", err);',
        '    }',
        '  }',
        '  return new OrigWorker(scriptURL, options);',
        '}',
        'WrappedWorker.prototype = OrigWorker.prototype;',
        'try { Object.setPrototypeOf(WrappedWorker, OrigWorker); } catch (e) {}',
        'window.__svtNewWorker = WrappedWorker;',
        'try {',
        '  Object.defineProperty(window, "Worker", { configurable: true, writable: true, value: WrappedWorker });',
        '} catch (e) {',
        '  window.Worker = WrappedWorker;',
        '}',
        '})();',
    ].join('\n');
}

function injectPageScript(code) {
    const parent = document.documentElement || document.head;
    if (!parent) return false;
    const el = document.createElement('script');
    const nonceEl = document.querySelector('script[nonce]');
    if (nonceEl && nonceEl.nonce) el.setAttribute('nonce', nonceEl.nonce);
    el.textContent = String(code).replace(/<\/script/gi, '<\\/script');
    parent.appendChild(el);
    el.remove();
    return true;
}

function streetViewOverlayCoreOn() {
    return typeof coreServiceOn !== 'function' || coreServiceOn('CORE_STREETVIEW_OVERLAY');
}

function roadNameLabelsHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || !CONFIG.ROAD_NAME_LABELS_VISIBILITY);
}

function roadNameLabels3dHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || !CONFIG.ROAD_NAME_LABELS_3D_VISIBILITY);
}

function groundArrowHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || CONFIG.GROUND_ARROW_VISIBILITY === false);
}

function groundCrossHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || CONFIG.GROUND_CROSS_VISIBILITY === false);
}

function geometryCursorHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || CONFIG.GEOMETRY_CURSOR_VISIBILITY === false);
}

function streetViewPoiHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || CONFIG.POI_VISIBILITY === false);
}

function installStreetViewPoiHook() {
    // Photometa slot [9] is cleared in maps-hooks.js. Non-.com Street View still
    // draws POI icons from immersive meshes, so the canvas/WebGL hook below
    // skips POI label rasterization and materialParams_BaseColor draws.
    // Do not blank immersive-augmentations tiles: they also carry 3D road names.
}

function isPaintedRoadLabelContext(ctx, offscreen) {
    try {
        if (offscreen) return false;
        const font = String(ctx && ctx.font || '');
        return !!(ctx && ctx.canvas && !ctx.canvas.isConnected
                  && ctx.shadowBlur === 4
                  && font.indexOf('80px') !== -1
                  && /arial/i.test(font));
    } catch (e) {
        return false;
    }
}

function isStereoRoadLabelContext(ctx, offscreen) {
    try {
        const font = String(ctx && ctx.font || '');
        const size = Number((font.match(/(\d+(?:\.\d+)?)px/) || [])[1] || 0);
        return !!(offscreen && size >= 100 && /google sans/i.test(font));
    } catch (e) {
        return false;
    }
}

function isStreetViewPoiLabelContext(ctx, offscreen) {
    try {
        if (!offscreen) return false;
        const font = String(ctx && ctx.font || '');
        const size = Number((font.match(/(\d+(?:\.\d+)?)px/) || [])[1] || 0);
        return size >= 12 && size <= 32 && /sans-serif/i.test(font) && !/google sans/i.test(font);
    } catch (e) {
        return false;
    }
}

function shouldBlankStreetViewLabel(ctx, offscreen) {
    if (roadNameLabelsHidden() && isPaintedRoadLabelContext(ctx, offscreen)) return true;
    if (roadNameLabels3dHidden() && isStereoRoadLabelContext(ctx, offscreen)) return true;
    if (streetViewPoiHidden() && isStreetViewPoiLabelContext(ctx, offscreen)) return true;
    return false;
}

function installStereoRoadLabelHook() {
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const patch = (proto, offscreen) => {
        if (!proto || proto.__svtStereoRoadLabelHooked) return;
        const wrapText = (name) => {
            const orig = proto[name];
            if (typeof orig !== 'function') return;
            proto[name] = function() {
                try {
                    // Keep the original string measurements. Blanking measureText
                    // makes Maps size the label canvas to 0 and getImageData throws.
                    if (shouldBlankStreetViewLabel(this, offscreen)) return;
                } catch (e) {}
                return orig.apply(this, arguments);
            };
        };
        const origGetImageData = proto.getImageData;
        if (typeof origGetImageData === 'function') {
            proto.getImageData = function(sx, sy, sw, sh) {
                const width = sw === 0 ? 1 : sw;
                const height = sh === 0 ? 1 : sh;
                if (width !== sw || height !== sh) {
                    return origGetImageData.call(this, sx, sy, width, height);
                }
                return origGetImageData.apply(this, arguments);
            };
        }
        wrapText('fillText');
        wrapText('strokeText');
        try {
            Object.defineProperty(proto, '__svtStereoRoadLabelHooked', { value: true });
        } catch (e) {
            proto.__svtStereoRoadLabelHooked = true;
        }
    };
    const stereoShadowIndex = [4, 1, 3, 4, 3, 5, 0, 4, 5, 0, 5, 2];
    const stereoShadowBuf = typeof WeakMap === 'function' ? new WeakMap() : null;
    const isStereoRoadArrowShadowDraw = (gl, count, type, offset) => {
        if (count !== 12 || type !== 5123 || typeof gl.getBufferSubData !== 'function') return false;
        const buf = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
        if (!buf) return false;
        const off = offset || 0;
        if (stereoShadowBuf) {
            const cached = stereoShadowBuf.get(buf);
            if (cached && cached.off === off) return cached.hit;
        }
        const dst = new Uint16Array(12);
        gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, off, dst);
        let hit = true;
        for (let i = 0; i < 12; i++) {
            if (dst[i] !== stereoShadowIndex[i]) {
                hit = false;
                break;
            }
        }
        if (stereoShadowBuf) stereoShadowBuf.set(buf, { off: off, hit: hit });
        return hit;
    };
    const currentPrograms = new WeakMap();
    const groundPrograms = new WeakMap();
    const poiIconPrograms = new WeakMap();
    const labelSpritePrograms = new WeakMap();
    const lastCrossMatrix = new WeakMap();
    const activeProgram = (gl) => gl.getParameter(gl.CURRENT_PROGRAM) || currentPrograms.get(gl);
    const isGroundOverlayProgram = (gl) => {
        const program = activeProgram(gl);
        if (!program) return false;
        if (!groundPrograms.has(program)) {
            // Some Maps builds do not expose the attribute as `vert`. The ground
            // overlay program is still identified by these two uniforms.
            const match = gl.getUniformLocation(program, 'matrixClipFromModel') !== null
                && gl.getUniformLocation(program, 'color') !== null;
            groundPrograms.set(program, match);
        }
        return groundPrograms.get(program);
    };
    const isPoiIconProgram = (gl) => {
        const program = activeProgram(gl);
        if (!program) return false;
        if (!poiIconPrograms.has(program)) {
            // WebGL2 POI icons use materialParams_BaseColor; 3D road names use
            // the lowercase materialParams_baseColor uniform instead.
            poiIconPrograms.set(program, gl.getUniformLocation(program, 'materialParams_BaseColor') !== null);
        }
        return poiIconPrograms.get(program);
    };
    const isWebGL2GroundCrossDraw = (gl, isArrays, count) => {
        // Other domains, and some .com sessions, draw Ground cross with
        // drawElementsInstanced count 12. Count 6 is 3D / textured labels.
        if (isArrays || count !== 12) return false;
        const program = activeProgram(gl);
        return !!(program && gl.getUniformLocation(program, 'materialParams_cameraTexture') !== null);
    };
    const readDrawColor = (gl) => {
        try {
            const program = activeProgram(gl);
            if (!program) return null;
            const loc = gl.getUniformLocation(program, 'color');
            if (loc === null) return null;
            const value = gl.getUniform(program, loc);
            return value && value.length >= 4 ? value : null;
        } catch (e) {
            return null;
        }
    };
    const readDrawMatrix = (gl) => {
        try {
            const program = activeProgram(gl);
            if (!program) return null;
            const loc = gl.getUniformLocation(program, 'matrixClipFromModel');
            if (loc === null) return null;
            const value = gl.getUniform(program, loc);
            return value && value.length >= 16 ? Array.from(value) : null;
        } catch (e) {
            return null;
        }
    };
    const colorNear = (color, r, g, b, a) => !!(color
        && Math.abs(color[0] - r) < 0.03
        && Math.abs(color[1] - g) < 0.03
        && Math.abs(color[2] - b) < 0.03
        && Math.abs(color[3] - a) < 0.03);
    const matricesClose = (a, b) => {
        if (!a || !b || a.length < 16 || b.length < 16) return false;
        for (let i = 0; i < 16; i++) {
            if (Math.abs(a[i] - b[i]) > 0.02) return false;
        }
        return true;
    };
    const rememberGroundCrossMatrix = (gl) => {
        const matrix = readDrawMatrix(gl);
        if (matrix) lastCrossMatrix.set(gl, matrix);
    };
    const isGroundCrossFan = (gl, mode, first, count) => {
        // The cross and the geometry cursor share this program. Cross fill is
        // white at alpha 0.4; cursor fill/shadow use 0.3 / 0.1. An unread color
        // must not count as the cross, or cursor fans stay visible.
        if (mode !== gl.TRIANGLE_FAN || first !== 0 || count !== 4) return false;
        if (!isGroundOverlayProgram(gl)) return false;
        const color = readDrawColor(gl);
        if (!colorNear(color, 1, 1, 1, 0.4)) return false;
        rememberGroundCrossMatrix(gl);
        return true;
    };
    const isGeometryCursorFan = (gl, mode, first, count) => {
        if (mode !== gl.TRIANGLE_FAN || first !== 0 || count !== 4) return false;
        if (!isGroundOverlayProgram(gl)) return false;
        const color = readDrawColor(gl);
        if (colorNear(color, 1, 1, 1, 0.3) || colorNear(color, 0, 0, 0, 0.1)) return true;
        // If the fill color cannot be read, still hide ground fans that are not
        // the cross. Cross fill is identified separately by alpha 0.4.
        return !color && !isGroundCrossFan(gl, mode, first, count);
    };
    const isGroundCrossOutlineDraw = (gl, isArrays, mode, count, requireCrossMatrix) => {
        if (!isArrays || mode !== gl.LINE_LOOP || count !== 4) return false;
        if (!isGroundOverlayProgram(gl)) return false;
        if (!colorNear(readDrawColor(gl), 0, 0, 0, 0.4)) return false;
        const crossMatrix = lastCrossMatrix.get(gl);
        const outlineMatrix = readDrawMatrix(gl);
        // Cursor and cross can share the same outline color. When hiding the
        // cursor, keep the loop only if it uses the cross fill matrix.
        if (requireCrossMatrix) {
            return !!(crossMatrix && outlineMatrix && matricesClose(crossMatrix, outlineMatrix));
        }
        if (crossMatrix && outlineMatrix) return matricesClose(crossMatrix, outlineMatrix);
        return true;
    };
    const isRoadLabelSpriteDraw = (gl, isArrays, mode, count) => {
        // WebGL1 draws painted road-name textures as 4-vertex TRIANGLE_STRIP quads.
        if (!isArrays || mode !== gl.TRIANGLE_STRIP || count !== 4) return false;
        const program = activeProgram(gl);
        if (!program) return true;
        if (!labelSpritePrograms.has(program)) {
            let sampler = false;
            try {
                const n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) || 0;
                for (let i = 0; i < n; i++) {
                    const info = gl.getActiveUniform(program, i);
                    if (info && (info.type === gl.SAMPLER_2D || info.type === gl.SAMPLER_CUBE)) {
                        sampler = true;
                        break;
                    }
                }
            } catch (e) {
                sampler = true;
            }
            labelSpritePrograms.set(program, sampler);
        }
        return labelSpritePrograms.get(program);
    };
    const patchChevron = (proto) => {
        if (!proto || proto.__svtStereoRoadChevronHooked) return;
        const origUseProgram = proto.useProgram;
        if (typeof origUseProgram === 'function') {
            proto.useProgram = function(program) {
                const result = origUseProgram.apply(this, arguments);
                currentPrograms.set(this, program);
                return result;
            };
        }
      const wrap = (name) => {
        const orig = proto[name];
        if (typeof orig !== 'function') return;
        proto[name] = function () {
          try {
            const isArrays = name.indexOf('drawArrays') === 0;
            const count = isArrays ? arguments[2] : arguments[1];
            const p = activeProgram(this);
            if (roadNameLabels3dHidden() && !isArrays) {
              if (count === 1950 || count === 1962) return;
              if (isStereoRoadArrowShadowDraw(this, count, arguments[2], arguments[3])) return;
            }
            if (groundArrowHidden()) {
              if (!isArrays && (count === 12 || count === 150)) return;
              if (isArrays && (count === 50 || count === 6)) return;
            }
            if (streetViewPoiHidden() && isPoiIconProgram(this)) return;
            if (groundCrossHidden()) {
              if (!isArrays && count === 6) {
                if (p.name === 86 || p.name === 89) return;
              }
              else if (isRoadLabelSpriteDraw(this, isArrays, arguments[0], count)) { }
              else if (count == 4 && (
                !isGroundCrossOutlineDraw(this, isArrays, arguments[0], count, true) &&
                !isGroundCrossFan(this, arguments[0], arguments[1], count))) return;
            }
            if (geometryCursorHidden()) {
              if (isArrays && count === 4) {
                if (isGroundCrossOutlineDraw(this, isArrays, arguments[0], count, true) ||
                  isGroundCrossFan(this, arguments[0], arguments[1], count)) return;
              }
              else {
                if ((count === 4 || count === 5)) return;
              }
            }
          } catch (e) { }
          return orig.apply(this, arguments);
        };
      };
        wrap('drawElements');
        wrap('drawElementsInstanced');
        wrap('drawArrays');
        wrap('drawArraysInstanced');
        try {
            Object.defineProperty(proto, '__svtStereoRoadChevronHooked', { value: true });
        } catch (e) {
            proto.__svtStereoRoadChevronHooked = true;
        }
    };
    patch(page.CanvasRenderingContext2D && page.CanvasRenderingContext2D.prototype, false);
    patch(page.OffscreenCanvasRenderingContext2D && page.OffscreenCanvasRenderingContext2D.prototype, true);
    patchChevron(page.WebGLRenderingContext && page.WebGLRenderingContext.prototype);
    patchChevron(page.WebGL2RenderingContext && page.WebGL2RenderingContext.prototype);
}

function coverageStyleNeedsHook(styleCfg) {
    const cfg = styleCfg || getCoverageStyleConfig();
    const filterActive = cfg.filter && cfg.filter !== 'all';
    if (typeof coreServiceOn === 'function') {
        if (coreServiceOn('CORE_COVERAGE_STYLE')) return true;
        return coreServiceOn('CORE_COVERAGE_FILTER') && filterActive;
    }
    return cfg.enabled !== false || filterActive;
}

function installCoverageStyleWorkerHook() {
    const styleCfg = getCoverageStyleConfig();
    if (!coverageStyleNeedsHook(styleCfg)) return;
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    if (page.__svtCoverageWorkerHooked || typeof page.Worker !== 'function') return;

    const code = buildCoveragePageHookSource(styleCfg);
    const attempt = () => {
        if (page.__svtCoverageWorkerHooked) return;
        try { injectPageScript(code); } catch (e) {}
        if (page.__svtCoverageWorkerHooked) return;
        const OrigWorker = page.Worker;
        if (typeof OrigWorker !== 'function') return;
        let ttPolicy = null;
        try {
            if (page.trustedTypes && typeof page.trustedTypes.createPolicy === 'function') {
                ttPolicy = page.trustedTypes.createPolicy('svt_mc_worker_fallback', { createScriptURL: (s) => s });
            }
        } catch (e) {}
        const WrappedWorker = function(scriptURL, options) {
            const urlStr = scriptURL == null ? '' : String(scriptURL);
            const name = (options && options.name) || '';
            if (/^(mc3|mcl3|mcs|mcl|mc|vtw|mvl|9ps|vt)/.test(name) || urlStr.includes('wtd,b,mc') || urlStr.includes('wtd,b,vtw') || urlStr.includes('mapcore') || urlStr.includes('/maps/')) {
                try {
                    const absUrl = new page.URL(urlStr, page.location.href).href;
                    const boot = buildCoverageWorkerBootstrap(absUrl, page.location.origin, getCoverageStyleConfig());
                    const blob = new page.Blob([boot], { type: 'text/javascript' });
                    const blobUrl = page.URL.createObjectURL(blob);
                    const safeUrl = ttPolicy ? ttPolicy.createScriptURL(blobUrl) : blobUrl;
                    const worker = new OrigWorker(safeUrl, options);
                    (page.__svtCoverageWorkers || (page.__svtCoverageWorkers = [])).push(worker);
                    return worker;
                } catch (e) {
                    console.warn('[SVT] Worker wrap failed, using native Worker:', e);
                }
            }
            return new OrigWorker(scriptURL, options);
        };
        WrappedWorker.prototype = OrigWorker.prototype;
        try { Object.setPrototypeOf(WrappedWorker, OrigWorker); } catch (e) {}
        page.Worker = WrappedWorker;
        page.__svtNewWorker = WrappedWorker;
        page.__svtCoverageWorkerHooked = true;
    };
    if (document.documentElement || document.head) {
        attempt();
    } else {
        const obs = new MutationObserver(() => {
            if (document.documentElement || document.head) {
                obs.disconnect();
                attempt();
            }
        });
        obs.observe(document, { childList: true, subtree: true });
    }
}

const svvCcOriginal = new WeakMap();
function mutateSvvLayerCc(layerObj, newCcValue) {
    if (!layerObj || typeof layerObj !== 'object') return false;
    let mutated = false;
    const writeCc = (node, index) => {
        if (!svvCcOriginal.has(node)) svvCcOriginal.set(node, node[index]);
        const next = newCcValue == null ? svvCcOriginal.get(node) : newCcValue;
        if (node[index] !== next) {
            node[index] = next;
            mutated = true;
        }
    };
    const visit = (node, depth) => {
        if (!node || typeof node !== 'object' || depth > 5) return;
        if (Array.isArray(node)) {
            // Direct JSPB pair: ["cc", "!1m3..."] or [null, "cc", "!1m3..."]
            if (node[0] === 'cc' && typeof node[1] === 'string') {
                writeCc(node, 1);
                return;
            }
            if (node[1] === 'cc' && typeof node[2] === 'string') {
                writeCc(node, 2);
                return;
            }
            for (let i = 0; i < node.length; i++) visit(node[i], depth + 1);
            return;
        }
        for (const key of Object.keys(node)) {
            const val = node[key];
            if (val && typeof val === 'object') visit(val, depth + 1);
        }
    };
    visit(layerObj, 0);
    return mutated;
}

function isSvvLayerObject(layerObj) {
    if (!layerObj || typeof layerObj !== 'object') return false;
    for (const key of Object.keys(layerObj)) {
        const val = layerObj[key];
        if (Array.isArray(val) && (val[1] === 'svv' || val[2] === 'svv')) return true;
    }
    return false;
}

let coveragePzbHookInstalled = false;
let coverageLayerSpecHookInstalled = false;
function applyCoverageFilterValue(value) {
    const filter = getCoverageStyleConfig().filter;
    if (value == null) return value;
    if (filter === 'off') {
        if (Array.isArray(value) && value.some(isSvvLayerObject)) return [];
        if (value && value.ui === 'svv') return { ui: 'svv', Yi: undefined };
        return value;
    }
    const cc = (!filter || filter === 'all') ? null : SV_CC_FILTERS[filter];
    if (filter && filter !== 'all' && !cc) return value;
    const paint = (node) => { if (node) mutateSvvLayerCc(node, cc); };
    if (Array.isArray(value)) {
        for (const layer of value) {
            if (isSvvLayerObject(layer)) paint(layer);
        }
    } else if (typeof value === 'object') {
        if (value.ui === 'svv' || isSvvLayerObject(value)) paint(value);
        if (value.Yi) paint(value.Yi);
    }
    return value;
}
function wrapCoverageFilterFn(ns, key, fn) {
    const origFn = fn;
    ns[key] = function(...args) {
        try {
            for (const arg of args) applyCoverageFilterValue(arg);
        } catch (e) {}
        let res = origFn.apply(this, args);
        try { res = applyCoverageFilterValue(res); } catch (e) {}
        return res;
    };
}
function tryInstallCoverageLayerFilterHook() {
    if (coveragePzbHookInstalled) return true;
    const ns = unsafeWindow._;
    if (!ns || typeof ns !== 'object') return false;
    for (const key of Object.keys(ns)) {
        const fn = ns[key];
        if (typeof fn !== 'function' || fn.__svtCoverageWrapped) continue;
        let src = '';
        try { src = Function.prototype.toString.call(fn); } catch (e) { continue; }
        const isPzb = !coveragePzbHookInstalled && src.length < 2500 && src.includes('"svv"') && src.includes('"cc"') && src.includes('"svl"') && src.includes('case 5:');
        const isLayerSpec = !coverageLayerSpecHookInstalled && (
            (src.includes('c==="svv"') && src.includes('Lzc(') && src.includes('"traffic"'))
            || (src.includes('_.aBb(') && src.includes('oBb') && src.length < 2500)
        );
        if (!isPzb && !isLayerSpec) continue;
        wrapCoverageFilterFn(ns, key, fn);
        ns[key].__svtCoverageWrapped = true;
        if (isPzb) coveragePzbHookInstalled = true;
        if (isLayerSpec) coverageLayerSpecHookInstalled = true;
        if (coveragePzbHookInstalled) return true;
    }
    return coveragePzbHookInstalled;
}

function startCoverageLayerFilterWatch() {
    if (tryInstallCoverageLayerFilterHook()) return;
    let attempts = 0;
    const timer = setInterval(() => {
        attempts++;
        if (tryInstallCoverageLayerFilterHook() || attempts > 80) {
            clearInterval(timer);
        }
    }, 250);
}

startCoverageLayerFilterWatch();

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

// Pegman ids from https://codepen.io/Alynva/full/yyYZzxy (v3 + v2-only archives)
const PEGMAN_RUNWAY = '.q2sIQ';
const PEGMAN_ROTATING = '.kDiHkf';
const PEGMAN_DANGLING = '.OGIvz.kWFqK';
const PEGMAN_DROPPING_WRAP = '.Jnutzc';
const PEGMAN_PAGE_NODES = '[style*="pegman_v"], img[src*="pegman_v"], ' + PEGMAN_RUNWAY + ', ' + PEGMAN_ROTATING + ', ' + PEGMAN_DANGLING;
const PEGMAN_V2_ONLY = new Set([ 'funkytown', 'happy', 'mardigras', 'zelda']);
const PEGMAN_SKINS = [
    { id: 'auto', label: 'Auto' },
    { id: 'default', label: 'Default' },
    { id: 'area51', label: 'Area 51' },
    { id: 'benson', label: 'Benson Boone' },
    { id: 'birthday', label: 'Birthday' },
    { id: 'blackpink', label: 'BLACKPINK' },
    { id: 'blohsh', label: 'Blohsh' },
    { id: 'dualipa2', label: 'Dua Lipa' },
    { id: 'funkytown', label: 'Funky Town' },
    { id: 'happy', label: 'Happy' },
    { id: 'lochness', label: 'Loch Ness' },
    { id: 'mardigras', label: 'Mardi Gras' },
    { id: 'merman', label: 'Merman' },
    { id: 'queen', label: 'Queen' },
    { id: 'rainbolt', label: 'Rainbolt' },
    { id: 'santa', label: 'Santa' },
    { id: 'summer', label: 'Summer' },
    { id: 'wnba', label: 'WNBA' },
    { id: 'zelda', label: 'Zelda' },
];
const PEGMAN_SPRITE_URL_RE = /((?:https?:)?\/\/maps\.gstatic\.com\/tactile\/pegman_v[23]\/[^/"')\s]+\.png)/gi;
const PEGMAN_V3_LAYOUT = {
    runway: { frames: 4, fw: 28, fh: 30 },
    dangling: { frames: 18, fw: 75, fh: 75 },
    dropping: { frames: 5, fw: 75, fh: 75 },
};
const PEGMAN_V2_LAYOUT = {
    runway: { frames: 4 },
    // v2 dangling is 17 frames (52x36 / 104x72). v3 is 18 frames of 75px.
    // Maps only animates frames 0-16.
    dangling: { frames: 17 },
    dropping: { frames: 5 },
};
const pegmanResolvedUrl = new Map();
const pegmanProbePending = new Map();
let pegmanCatalogIds = [];
let pegmanObserver = null;
startPegmanObserver();

function getPegmanStyle() {
    const id = CONFIG && CONFIG.PEGMAN_STYLE;
    return id && id !== 'auto' ? id : 'auto';
}

function pegmanAssetSuffix() {
    return (window.devicePixelRatio || 1) === 1 ? '1x' : '2x';
}

function pegmanSkinFolder(id) {
    return !id || id === 'auto' ? 'default' : id;
}

function pegmanSkinVersion(id) {
    if (!id || id === 'auto' || id === 'default') return 'v3';
    return PEGMAN_V2_ONLY.has(id) ? 'v2' : 'v3';
}

function pegmanV2ActionName(name) {
    if (name === 'runway') return 'pegman-runway';
    if (name === 'dangling') return 'pegman-dangling';
    if (name === 'dropping') return 'pegman-drop';
    if (name === 'rotating') return 'pegman';
    return '';
}

function parsePegmanSpriteUrl(url) {
    const m = String(url).match(/\/tactile\/pegman_(v[23])\/([^/]+)\/([^/"')\s]+)/);
    if (!m) return null;
    const file = m[3];
    const v3 = file.match(/^(runway|dangling|dropping|rotating)-(1x|2x|3x)\.png$/);
    if (v3) return { action: v3[1], suffix: v3[2] };
    const v2named = file.match(/^(pegman-runway|pegman-dangling|pegman-drop)-(1x|2x|3x)\.png$/);
    if (v2named) {
        const map = { 'pegman-runway': 'runway', 'pegman-dangling': 'dangling', 'pegman-drop': 'dropping' };
        return { action: map[v2named[1]], suffix: v2named[2] };
    }
    const v2rot = file.match(/^pegman-(1x|2x|3x)\.png$/);
    if (v2rot) return { action: 'rotating', suffix: v2rot[1] };
    return null;
}

function pegmanSpriteUrlWithSuffix(id, name, suffix) {
    const skin = pegmanSkinFolder(id);
    if (pegmanSkinVersion(id) === 'v2') {
        const action = pegmanV2ActionName(name);
        if (!action) return pegmanSpriteUrlWithSuffix('default', name, suffix);
        if (name === 'rotating') {
            return 'https://maps.gstatic.com/tactile/pegman_v2/' + skin + '/pegman-' + suffix + '.png';
        }
        return 'https://maps.gstatic.com/tactile/pegman_v2/' + skin + '/' + action + '-' + suffix + '.png';
    }
    return 'https://maps.gstatic.com/tactile/pegman_v3/' + skin + '/' + name + '-' + suffix + '.png';
}

function pegmanResolvedIsV2(id, name) {
    return /\/pegman_v2\//.test(pegmanSpriteUrlResolved(id, name));
}

function pegmanSpriteUrl(id, name) {
    return pegmanSpriteUrlWithSuffix(id, name, pegmanAssetSuffix());
}

function pegmanResolveKey(id, name) {
    return pegmanSkinVersion(id) + ':' + pegmanSkinFolder(id) + ':' + name + ':' + pegmanAssetSuffix();
}

function pegmanSpriteUrlResolved(id, name) {
    const key = pegmanResolveKey(id, name);
    if (pegmanResolvedUrl.has(key)) return pegmanResolvedUrl.get(key);
    // Unconverted v2 sheets keep native frame heights and will show multiple
    // pegmen under Maps' v3 background-position steps.
    if (pegmanSkinVersion(id) === 'v2' && name !== 'rotating') {
        return pegmanSpriteUrl('default', name);
    }
    return pegmanSpriteUrl(id, name);
}

function fetchPegmanBlob(url) {
    const fail = () => Promise.reject(new Error('pegman fetch failed'));
    return gmRequest({ url, responseType: 'blob' }).then((res) => {
        if (res.status >= 200 && res.status < 300 && res.response) return res.response;
        return fail();
    }, () => fetch(url).then((r) => r.ok ? r.blob() : Promise.reject()).catch(fail));
}

function loadPegmanImageFromUrl(url) {
    return fetchPegmanBlob(url).then((blob) => new Promise((resolve, reject) => {
        const obj = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(obj);
            resolve(img);
        };
        img.onerror = () => {
            URL.revokeObjectURL(obj);
            reject(new Error('pegman image failed'));
        };
        img.src = obj;
    }));
}

function isolatePegmanFrame(img, sx, sy, sw, sh) {
    const tile = document.createElement('canvas');
    tile.width = sw;
    tile.height = sh;
    const tctx = tile.getContext('2d');
    if (!tctx) return null;
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    return tile;
}

function convertV2SpriteToV3(img, action) {
    const srcLayout = PEGMAN_V2_LAYOUT[action];
    const dstLayout = PEGMAN_V3_LAYOUT[action];
    if (!srcLayout || !dstLayout || !img || !img.naturalWidth) return '';
    // Always emit the v3 CSS-pixel sheet. A 2x canvas shown without
    // background-size 75x1350 walks across dangling frames.
    const canvas = document.createElement('canvas');
    canvas.width = dstLayout.fw;
    canvas.height = dstLayout.fh * dstLayout.frames;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.imageSmoothingEnabled = true;
    const srcFw = img.naturalWidth;
    const srcFrames = srcLayout.frames;
    const srcFh = img.naturalHeight / srcFrames;
    const dstFw = dstLayout.fw;
    const dstFh = dstLayout.fh;
    const dstFrames = dstLayout.frames;
    // Keep v2 art at its native CSS size. 2x sheets are 2x pixels, so
    // a 104x72 dangling frame becomes 52x36 inside the 75x75 v3 cell.
    const srcPixelScale = action === 'dangling'
    ? img.naturalHeight / (36 * srcFrames)
    : (img.naturalWidth / (action === 'runway' ? 22 : 52));
    let fit = (1 / srcPixelScale);
    if (action !== 'dangling') {
        fit = Math.min(dstFw / srcFw, dstFh / srcFh);
    } else {
        fit = Math.min(fit, dstFw / srcFw, dstFh / srcFh);
    }
    const dw = srcFw * fit;
    const dh = srcFh * fit;
    const paintFrame = (srcIndex, dstIndex) => {
        const sy = Math.round(srcIndex * srcFh);
        const sh = Math.max(1, Math.round((srcIndex + 1) * srcFh) - sy);
        const tile = isolatePegmanFrame(img, 0, sy, srcFw, sh);
        if (!tile) return;
        const dx = (dstFw - dw) / 2;
        const dy = dstIndex * dstFh + (dstFh - dh) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, dstIndex * dstFh, dstFw, dstFh);
        ctx.clip();
        ctx.drawImage(tile, 0, 0, srcFw, sh, dx, dy, dw, dh);
        ctx.restore();
    };
    for (let i = 0; i < srcFrames; i++) paintFrame(i, i);
    for (let i = srcFrames; i < dstFrames; i++) paintFrame(srcFrames - 1, i);
    return canvas.toDataURL('image/png');
}

function finishPegmanProbe(key, url, cbs) {
    pegmanResolvedUrl.set(key, url);
    pegmanProbePending.delete(key);
    (cbs || []).forEach((fn) => fn(url));
}

function probePegmanAsset(id, name, cb) {
    const key = pegmanResolveKey(id, name);
    if (pegmanResolvedUrl.has(key)) {
        cb(pegmanResolvedUrl.get(key));
        return;
    }
    if (pegmanProbePending.has(key)) {
        pegmanProbePending.get(key).push(cb);
        return;
    }
    pegmanProbePending.set(key, [cb]);
    const cbs = pegmanProbePending.get(key);
    const primary = pegmanSpriteUrl(id, name);
    const fallback = pegmanSpriteUrl('default', name);
    if (pegmanSkinFolder(id) === 'default') {
        finishPegmanProbe(key, primary, cbs);
        return;
    }
    const useV2Convert = pegmanSkinVersion(id) === 'v2' && name !== 'rotating';
    if (!useV2Convert) {
        const img = new Image();
        img.onload = () => finishPegmanProbe(key, primary, cbs);
        img.onerror = () => finishPegmanProbe(key, fallback, cbs);
        img.src = primary;
        return;
    }
    loadPegmanImageFromUrl(primary).then((img) => {
        const converted = convertV2SpriteToV3(img, name);
        finishPegmanProbe(key, converted || fallback, cbs);
    }).catch(() => finishPegmanProbe(key, fallback, cbs));
}

function probePegmanSkinAssets(id, cb) {
    const names = ['runway', 'dangling', 'dropping', 'rotating'];
    let left = names.length;
    const done = () => {
        left -= 1;
        if (left <= 0 && cb) cb();
    };
    names.forEach((name) => probePegmanAsset(id, name, done));
}

function pegmanLabelForId(id) {
    const found = PEGMAN_SKINS.find(s => s.id === id);
    if (found) return found.label;
    return String(id).replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function rememberPegmanCatalog(payload) {
    try {
        const rows = Array.isArray(payload) ? payload[0] : null;
        if (!Array.isArray(rows)) return;
        const ids = [];
        for (const row of rows) {
            const id = row && row[10];
            if (typeof id === 'string' && id && !ids.includes(id)) ids.push(id);
        }
        pegmanCatalogIds = ids;
    } catch (e) {}
}

function listPegmanSkins() {
    const skins = PEGMAN_SKINS.slice();
    for (const id of pegmanCatalogIds) {
        if (!skins.some(s => s.id === id)) skins.push({ id, label: pegmanLabelForId(id) });
    }
    return skins;
}

function bindPegmanPreviewFallbacks(root) {
    if (!root) return;
    root.querySelectorAll('.svt-pegman-preview').forEach((el) => {
        const id = el.closest('[data-pegman-id]')?.dataset?.pegmanId;
        if (!id || id === 'auto') return;
        probePegmanAsset(id, 'runway', (url) => {
            el.style.backgroundImage = 'url("' + url + '")';
            el.style.backgroundSize = '';
            el.style.backgroundPosition = '';
        });
    });
}

function savePegmanStyle(id) {
    CONFIG = { ...CONFIG, PEGMAN_STYLE: id || 'auto' };
    GM_setValue('PANO_DETECTIVE_CONFIG', JSON.stringify(CONFIG));
    applyPegmanStyle();
    updatePegmanBarThumb();
}

function rewritePegmanUrl(value, skin) {
    if (!value || !skin || skin === 'auto') return value;
    return String(value).replace(PEGMAN_SPRITE_URL_RE, (match) => {
        const parsed = parsePegmanSpriteUrl(match);
        if (!parsed) return match;
        const next = pegmanSpriteUrlResolved(skin, parsed.action);
        if (match.startsWith('//')) return next.replace(/^https:/, '');
        if (/^http:\/\//i.test(match)) return next.replace(/^https:/i, 'http:');
        return next;
    });
}

function isOwnPegmanUi(node) {
    return !!(node && node.closest && node.closest('#svt-cov-bar, #svt-pegman-panel, #svt-settings'));
}

function rewritePegmanNode(node, skin) {
    if (!node || node.nodeType !== 1 || !skin || skin === 'auto' || isOwnPegmanUi(node)) return;
    const style = node.style;
    if (style && style.backgroundImage && /pegman_v[23]/.test(style.backgroundImage)) {
        const next = rewritePegmanUrl(style.backgroundImage, skin);
        if (next !== style.backgroundImage) style.backgroundImage = next;
    }
    if (node.tagName === 'IMG' && node.src && /pegman_v[23]/.test(node.src)) {
        const next = rewritePegmanUrl(node.src, skin);
        if (next !== node.src) node.src = next;
    }
}

function rewritePegmanTree(root, skin) {
    if (!root || !skin || skin === 'auto') return;
    rewritePegmanNode(root, skin);
    if (!root.querySelectorAll) return;
    root.querySelectorAll(PEGMAN_PAGE_NODES).forEach(el => rewritePegmanNode(el, skin));
}

function pegmanOverrideCss(skin) {
    const runway = pegmanSpriteUrlResolved(skin, 'runway');
    const dangling = pegmanSpriteUrlResolved(skin, 'dangling');
    const dropping = pegmanSpriteUrlResolved(skin, 'dropping');
    const rotating = pegmanSpriteUrlResolved(skin, 'rotating');
    const rules = [
        PEGMAN_RUNWAY + '{background-image:url("' + runway + '") !important;background-size:28px 120px !important;}',
        PEGMAN_DANGLING + '{background-image:url("' + dangling + '") !important;background-size:75px 1350px !important;background-repeat:no-repeat !important;width:75px !important;height:75px !important;}',
        PEGMAN_DROPPING_WRAP + ' ' + PEGMAN_DANGLING + ',' + PEGMAN_DROPPING_WRAP + ' .OGIvz{background-image:url("' + dropping + '") !important;background-size:75px 375px !important;width:75px !important;height:75px !important;}',
        PEGMAN_ROTATING + '{background-image:url("' + rotating + '") !important;}',
    ];
    if (pegmanResolvedIsV2(skin, 'rotating')) {
        rules.push(
            PEGMAN_ROTATING + '{background-size:49px 832px !important;width:49px !important;height:52px !important;}'
        );
    }
    return rules.join('');
}

function applyPegmanStyle() {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_PEGMAN_STYLE')) {
        document.getElementById('svt-pegman-style')?.remove();
        return;
    }
    const skin = getPegmanStyle();
    let tag = document.getElementById('svt-pegman-style');
    if (skin === 'auto') {
        if (tag) tag.remove();
        return;
    }
    if (!document.documentElement) return;
    if (!tag) {
        tag = document.createElement('style');
        tag.id = 'svt-pegman-style';
        document.documentElement.appendChild(tag);
    }
    const applyCss = () => {
        const css = pegmanOverrideCss(skin);
        if (tag.textContent !== css) tag.textContent = css;
        rewritePegmanTree(document, skin);
        updatePegmanBarThumb();
    };
    probePegmanSkinAssets(skin, applyCss);
    applyCss();
}

function schedulePegmanApply() {
    applyPegmanStyle();
}

function startPegmanObserver() {
    if (pegmanObserver || typeof MutationObserver !== 'function') return;
    pegmanObserver = new MutationObserver(() => schedulePegmanApply());
    const start = () => {
        if (!document.documentElement) return;
        pegmanObserver.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['style', 'src', 'class'],
        });
        applyPegmanStyle();
    };
    if (document.documentElement) start();
    else document.addEventListener('DOMContentLoaded', start, { once: true });
}

function updatePegmanBarThumb(bar) {
    const root = bar || document.getElementById('svt-cov-bar');
    if (!root) return;
    const thumb = root.querySelector('[data-svt-pegman-thumb]');
    if (!thumb) return;
    const skin = getPegmanStyle();
    probePegmanAsset(skin, 'runway', (url) => {
        thumb.style.backgroundImage = 'url("' + url + '")';
        thumb.style.backgroundSize = '';
        thumb.style.backgroundPosition = '';
    });
    const btn = root.querySelector('[data-svt-pegman-btn]');
    if (btn) btn.classList.toggle('is-on', skin !== 'auto');
}

function closePegmanPicker() {
    document.getElementById('svt-pegman-panel')?.remove();
    document.removeEventListener('keydown', onPegmanPickerKeydown, true);
    document.removeEventListener('pointerdown', onPegmanPickerPointerDown, true);
}

function onPegmanPickerPointerDown(e) {
    const panel = document.getElementById('svt-pegman-panel');
    if (!panel || panel.contains(e.target)) return;
    closePegmanPicker();
}

function onPegmanPickerKeydown(e) {
    if (e.key !== 'Escape' || !document.getElementById('svt-pegman-panel')) return;
    e.preventDefault();
    e.stopPropagation();
    closePegmanPicker();
}

function enablePegmanPanelDrag(panel) {
    const head = panel.querySelector('.svt-pegman-head');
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

function showPegmanPicker() {
    closePegmanPicker();
    closeCoverageStylePopup();
    const current = getPegmanStyle();
    const panel = document.createElement('div');
    panel.id = 'svt-pegman-panel';
    const skins = listPegmanSkins();
    panel.innerHTML = `
      <div class="svt-pegman-sheet" role="dialog" aria-label="Pegman style">
        <div class="svt-pegman-head">
          <strong>Pegman</strong>
          <button type="button" data-act="close" aria-label="Close">×</button>
        </div>
        <div class="svt-pegman-grid">
          ${skins.map(skin => `
            <button type="button" class="svt-pegman-card${skin.id === current ? ' is-active' : ''}" data-pegman-id="${skin.id}" title="${skin.label}">
              <span class="svt-pegman-preview" style="background-image:url('${pegmanSpriteUrl(skin.id, 'runway')}')"></span>
              <span class="svt-pegman-name">${skin.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    panel.addEventListener('click', (e) => {
        if (e.target.closest('[data-act="close"]')) {
            closePegmanPicker();
            return;
        }
        const card = e.target.closest('[data-pegman-id]');
        if (!card) return;
        savePegmanStyle(card.dataset.pegmanId);
        closePegmanPicker();
    });
    document.body.appendChild(panel);
    enablePegmanPanelDrag(panel);
    placePanelAboveCoverageBar(panel);
    document.addEventListener('keydown', onPegmanPickerKeydown, true);
    document.addEventListener('pointerdown', onPegmanPickerPointerDown, true);
    bindPegmanPreviewFallbacks(panel);
    refreshPegmanCatalog();
    requestAnimationFrame(() => placePanelAboveCoverageBar(panel));
}

function renderPegmanPickerGrid(panel) {
    const grid = panel && panel.querySelector('.svt-pegman-grid');
    if (!grid) return;
    const current = getPegmanStyle();
    grid.innerHTML = listPegmanSkins().map(skin => `
        <button type="button" class="svt-pegman-card${skin.id === current ? ' is-active' : ''}" data-pegman-id="${skin.id}" title="${skin.label}">
          <span class="svt-pegman-preview" style="background-image:url('${pegmanSpriteUrl(skin.id, 'runway')}')"></span>
          <span class="svt-pegman-name">${skin.label}</span>
        </button>
    `).join('');
    bindPegmanPreviewFallbacks(panel);
}

function refreshPegmanCatalog() {
    if (refreshPegmanCatalog.pending) return;
    refreshPegmanCatalog.pending = true;
    const seen = performance.getEntriesByType('resource').map(e => e.name).find(u => u.includes('/maps/preview/pegman'));
    const url = seen || ('/maps/preview/pegman?authuser=0&hl=' + encodeURIComponent(document.documentElement.lang || 'en')
                         + '&pb=!1e1!3s' + encodeURIComponent(new Date().toISOString()) + '!7e81');
    fetch(url, { credentials: 'include' }).then(r => r.text()).then(text => {
        const parsed = JSON.parse(String(text).replace(/^\)\]\}'\n?/, ''));
        rememberPegmanCatalog(parsed);
        renderPegmanPickerGrid(document.getElementById('svt-pegman-panel'));
    }).catch(() => {}).finally(() => {
        refreshPegmanCatalog.pending = false;
    });
}

const MINIMAP_HOST = '.F63Kk';
const MINIMAP_TILE_IMGS = '.SBV6Td img, ' + MINIMAP_HOST + ' .HwIhFe img, ' + MINIMAP_HOST + ' img';
const MINIMAP_EXPAND = 'button[jsaction*="minimap.split"][aria-label="Expand"], button[jsaction*="minimap.split"][aria-label="展开"]';
const MINIMAP_CONTEXT_TARGETS = [
    MINIMAP_HOST + ' .yHc72',
    MINIMAP_HOST + ' .SBV6Td',
    MINIMAP_HOST + ' .HwIhFe',
    '#svt-minimap-ruler',
    '[jsaction*="minimap.mainContextMenu"]',
    '[jsaction*="contextmenu:minimap.main"]',
];

function webMercatorTileToLatLng(z, xt, yt) {
    const n = Math.PI - 2 * Math.PI * yt / Math.pow(2, z);
    return {
        lat: (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))),
        lng: xt / Math.pow(2, z) * 360 - 180,
    };
}

function latLngToWebMercatorTile(z, lat, lng) {
    const sin = Math.sin(lat * Math.PI / 180);
    const xt = (lng + 180) / 360 * Math.pow(2, z);
    const yt = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * Math.pow(2, z);
    return { xt, yt };
}

function iterMinimapTileImgs() {
    return document.querySelectorAll(MINIMAP_TILE_IMGS);
}

// Google minimap often serves !4i128 tiles. Those use a denser XYZ grid than
// standard 256px Web Mercator at the same !1i zoom — convert via zEff.
function parseMinimapTileCoord(src) {
    const coord = String(src || '').match(/!1i(\d+)!2i(\d+)!3i(\d+)(?:!4i(\d+))?/);
    if (!coord) return null;
    const z = Number(coord[1]);
    const tileX = Number(coord[2]);
    const tileY = Number(coord[3]);
    const tileSize = Number(coord[4] || 256);
    if (![64, 128, 256, 512, 1024].includes(tileSize)) return null;
    const zEff = z + Math.log2(256 / tileSize);
    if (!Number.isFinite(zEff)) return null;
    return { z, zEff, tileX, tileY, tileSize };
}

function collectMinimapMercatorRefs() {
    const refs = [];
    for (const img of iterMinimapTileImgs()) {
        const rect = img.getBoundingClientRect();
        if (rect.width < 8 || rect.height < 8) continue;
        const src = img.currentSrc || img.src || '';
        const parsed = parseMinimapTileCoord(src);
        if (!parsed) continue;
        refs.push({
            z: parsed.z,
            zEff: parsed.zEff,
            tileSize: parsed.tileSize,
            tileX: parsed.tileX,
            tileY: parsed.tileY,
            left: rect.left,
            top: rect.top,
            w: rect.width,
            h: rect.height,
        });
    }
    // During pan, Maps briefly swaps tiles; keep last good refs so the
    // overlay does not vanish for a frame.
    if (refs.length) {
        minimapMeasureState.lastRefs = refs;
        return refs;
    }
    return minimapMeasureState.lastRefs || [];
}

function pickDominantMinimapZoomEff(refs) {
    if (!refs.length) return null;
    const counts = new Map();
    for (const r of refs) counts.set(r.zEff, (counts.get(r.zEff) || 0) + 1);
    let bestZ = refs[0].zEff;
    let bestC = -1;
    for (const [z, c] of counts) {
        if (c > bestC) {
            bestZ = z;
            bestC = c;
        }
    }
    return bestZ;
}

function latLngFromMinimapPointer(clientX, clientY) {
    const refs = collectMinimapMercatorRefs();
    // Prefer a tile that actually contains the pointer.
    for (const r of refs) {
        if (clientX < r.left || clientX >= r.left + r.w || clientY < r.top || clientY >= r.top + r.h) continue;
        const x = r.tileX + (clientX - r.left) / r.w;
        const y = r.tileY + (clientY - r.top) / r.h;
        return webMercatorTileToLatLng(r.zEff, x, y);
    }
    // Fallback: extrapolate from the dominant effective-zoom reference tile.
    const zEff = pickDominantMinimapZoomEff(refs);
    if (zEff != null) {
        const ref = refs.find((r) => r.zEff === zEff) || refs[0];
        if (ref) {
            const x = ref.tileX + (clientX - ref.left) / ref.w;
            const y = ref.tileY + (clientY - ref.top) / ref.h;
            return webMercatorTileToLatLng(ref.zEff, x, y);
        }
    }
    const params = extractParams(location.href);
    if (params && params.lat != null && params.lng != null) {
        return { lat: Number(params.lat), lng: Number(params.lng) };
    }
    return null;
}

function clientPointFromMinimapLatLng(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    const refs = collectMinimapMercatorRefs();
    if (!refs.length) return null;
    const zEff = pickDominantMinimapZoomEff(refs);
    const { xt, yt } = latLngToWebMercatorTile(zEff, lat, lng);
    // Extrapolate from the nearest tile at this zoom — do NOT require the
    // point to fall inside a loaded tile (fails during zoom/pan gaps).
    let best = null;
    let bestDist = Infinity;
    for (const r of refs) {
        if (r.zEff !== zEff) continue;
        const dx = (r.tileX + 0.5) - xt;
        const dy = (r.tileY + 0.5) - yt;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDist) {
            bestDist = d2;
            best = r;
        }
    }
    if (!best) best = refs[0];
    return {
        clientX: best.left + (xt - best.tileX) * best.w,
        clientY: best.top + (yt - best.tileY) * best.h,
    };
}

// Google Maps geometry uses WGS84 spherical radius 6378137 m.
function measureGeodesicMeters(lat1, lng1, lat2, lng2) {
    const R = 6378137;
    const toRad = Math.PI / 180;
    const φ1 = lat1 * toRad;
    const φ2 = lat2 * toRad;
    const Δφ = (lat2 - lat1) * toRad;
    const Δλ = (lng2 - lng1) * toRad;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2)
    + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function measureUsesImperial() {
    return CONFIG && CONFIG.LENGTH_UNITS === 'Imperial';
}

function formatMeasureSegment(meters) {
    if (!Number.isFinite(meters) || meters < 0) return '';
    if (measureUsesImperial()) {
        const feet = meters * 3.280839895;
        return feet < 5280 ? `${feet.toFixed(2)} ft` : `${(feet / 5280).toFixed(2)} mi`;
    }
    return meters < 1000 ? `${meters.toFixed(2)} m` : `${(meters / 1000).toFixed(2)} km`;
}

// Primary unit follows CONFIG.LENGTH_UNITS; the other system stays in parentheses.
function formatNativeMeasureDistance(meters) {
    if (!Number.isFinite(meters) || meters < 0) return '';
    const metric = meters < 1000
    ? `${meters.toFixed(2)} m`
    : `${(meters / 1000).toFixed(2)} km`;
    const feet = meters * 3.280839895;
    const imperial = feet < 5280
    ? `${feet.toFixed(2)} ft`
    : `${(feet / 5280).toFixed(2)} mi`;
    return measureUsesImperial() ? `${imperial} (${metric})` : `${metric} (${imperial})`;
}

function closeMinimapContextMenu() {
    document.getElementById('svt-map-ctx')?.remove();
    document.removeEventListener('pointerdown', onMinimapContextPointerDown, true);
    document.removeEventListener('keydown', onMinimapContextKeydown, true);
}

function onMinimapContextPointerDown(e) {
    const menu = document.getElementById('svt-map-ctx');
    if (!menu || menu.contains(e.target)) return;
    closeMinimapContextMenu();
}

function onMinimapContextKeydown(e) {
    if (e.key === 'Escape') closeMinimapContextMenu();
}

function showSvtCopyToast(ok) {
    showToast(ok ? 'Copy Succeeded ✔️' : 'Copy Failed ❌', ok ? 1800 : 1500);
}

const MINIMAP_MEASURE_VERTEX_HIT_PX = 16;
const MINIMAP_MEASURE_CLOSE_HIT_PX = 18;
const MINIMAP_MEASURE_DRAG_THRESHOLD_PX = 6;

const minimapMeasureState = {
    active: false,
    points: [],
    closed: false,
    root: null,
    host: null,
    observer: null,
    resizeObserver: null,
    drag: null,
    pendingAdd: null,
    skipNextClick: false,
    pointerDown: false,
    paintUntil: 0,
    lastRefs: null,
};

function ensureStreetViewMinimapExpanded() {
    const expand = document.querySelector(MINIMAP_EXPAND);
    if (expand && getComputedStyle(expand).display !== 'none') expand.click();
}

function getStreetViewMinimapHost() {
    return document.querySelector(MINIMAP_HOST);
}

function isMinimapMeasureUiTarget(el) {
    return !!(el && el.closest && (
        el.closest('#svt-minimap-ruler')
        || isStreetViewMinimapTarget(el)
    ));
}

function blockMinimapMeasureEvent(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
}

function detachMinimapMeasureListeners() {
    document.removeEventListener('pointerdown', onMinimapMeasurePointerDown, true);
    document.removeEventListener('pointermove', onMinimapMeasurePointerMove, true);
    document.removeEventListener('pointerup', onMinimapMeasurePointerUp, true);
    document.removeEventListener('pointercancel', onMinimapMeasurePointerUp, true);
    document.removeEventListener('click', onMinimapMeasureClick, true);
    document.removeEventListener('wheel', onMinimapMeasureWheel, true);
    document.removeEventListener('contextmenu', onMinimapMeasureContextMenu, true);
    document.removeEventListener('keydown', onMinimapMeasureKeydown, true);
    if (minimapMeasureState._redrawRaf) {
        try { cancelAnimationFrame(minimapMeasureState._redrawRaf); } catch (_) {}
        minimapMeasureState._redrawRaf = 0;
    }
    if (minimapMeasureState._paintLoop) {
        try { cancelAnimationFrame(minimapMeasureState._paintLoop); } catch (_) {}
        minimapMeasureState._paintLoop = 0;
    }
}

function isMinimapMeasureHostAlive() {
    if (!extractParams(location.href)?.panoId) return false;
    const host = getStreetViewMinimapHost();
    if (!host || !host.isConnected) return false;
    const rect = host.getBoundingClientRect();
    // Minimized thumbnail is small; expanded split fills the bottom pane.
    if (rect.width < 180 || rect.height < 120) return false;
    const expand = document.querySelector(MINIMAP_EXPAND);
    if (expand) {
        const er = expand.getBoundingClientRect();
        if (er.width > 0 && er.height > 0 && getComputedStyle(expand).display !== 'none') return false;
    }
    return true;
}

function syncMinimapMeasureLifecycle() {
    if (!minimapMeasureState.active) return;
    if (!isMinimapMeasureHostAlive()) stopMinimapDistanceMeasure();
}

function stopMinimapDistanceMeasure() {
    if (!minimapMeasureState.active && !minimapMeasureState.root) return;
    minimapMeasureState.active = false;
    minimapMeasureState.points = [];
    minimapMeasureState.closed = false;
    minimapMeasureState.drag = null;
    minimapMeasureState.pendingAdd = null;
    minimapMeasureState.skipNextClick = false;
    minimapMeasureState.pointerDown = false;
    minimapMeasureState.paintUntil = 0;
    minimapMeasureState._settleLeft = 0;
    minimapMeasureState.lastRefs = null;
    if (minimapMeasureState.observer) {
        try { minimapMeasureState.observer.disconnect(); } catch (_) {}
        minimapMeasureState.observer = null;
    }
    if (minimapMeasureState.resizeObserver) {
        try { minimapMeasureState.resizeObserver.disconnect(); } catch (_) {}
        minimapMeasureState.resizeObserver = null;
    }
    detachMinimapMeasureListeners();
    closeMinimapContextMenu();
    minimapMeasureState.root?.remove();
    minimapMeasureState.root = null;
    minimapMeasureState.host = null;
}

function measurePathTotalMeters(points, closed) {
    let total = 0;
    for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        total += measureGeodesicMeters(a.lat, a.lng, b.lat, b.lng);
    }
    if (closed && points.length >= 3) {
        const first = points[0];
        const last = points[points.length - 1];
        total += measureGeodesicMeters(last.lat, last.lng, first.lat, first.lng);
    }
    return total;
}

// Spherical polygon area (m²), same radius as Google Maps geometry.
function measurePolygonAreaSquareMeters(points) {
    if (!points || points.length < 3) return 0;
    const R = 6378137;
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const b = points[(i + 1) % points.length];
        const lat1 = a.lat * Math.PI / 180;
        const lat2 = b.lat * Math.PI / 180;
        const lng1 = a.lng * Math.PI / 180;
        const lng2 = b.lng * Math.PI / 180;
        sum += (lng2 - lng1) * (2 + Math.sin(lat1) + Math.sin(lat2));
    }
    return Math.abs(sum) * R * R / 2;
}

function formatNativeMeasureArea(squareMeters) {
    if (!Number.isFinite(squareMeters) || squareMeters < 0) return '';
    const km2 = squareMeters / 1e6;
    const mi2 = squareMeters / 2589988.110336;
    const ft2 = squareMeters * 10.76391041671;
    const metric = km2 >= 0.01 ? `${km2.toFixed(2)} km²` : `${squareMeters.toFixed(2)} m²`;
    const imperial = km2 >= 0.01 ? `${mi2.toFixed(2)} mi²` : `${ft2.toFixed(2)} ft²`;
    return measureUsesImperial() ? `${imperial} (${metric})` : `${metric} (${imperial})`;
}

function projectMinimapMeasurePoints(hostRect) {
    return minimapMeasureState.points.map((p) => {
        const c = clientPointFromMinimapLatLng(p.lat, p.lng);
        if (!c) return null;
        return {
            x: c.clientX - hostRect.left,
            y: c.clientY - hostRect.top,
        };
    });
}

// Lightweight follow loop: only while the pointer is down (pan/drag),
// plus a short settle burst afterward. Never driven by MutationObserver.
function startMinimapMeasurePaintLoop(settleFrames) {
    if (!minimapMeasureState.active) return;
    if (typeof settleFrames === 'number') {
        minimapMeasureState._settleLeft = Math.max(minimapMeasureState._settleLeft || 0, settleFrames);
    }
    if (minimapMeasureState._paintLoop) return;
    const tick = () => {
        minimapMeasureState._paintLoop = 0;
        if (!minimapMeasureState.active) return;
        ensureMinimapMeasureOverlay();
        redrawMinimapMeasureOverlay();
        let keepGoing = !!(minimapMeasureState.pointerDown || minimapMeasureState.drag);
        if (!keepGoing && (minimapMeasureState._settleLeft || 0) > 0) {
            minimapMeasureState._settleLeft -= 1;
            keepGoing = true;
        }
        if (keepGoing) {
            minimapMeasureState._paintLoop = requestAnimationFrame(tick);
        }
    };
    minimapMeasureState._paintLoop = requestAnimationFrame(tick);
}

function scheduleMinimapMeasureRedraw() {
    if (!minimapMeasureState.active) return;
    if (minimapMeasureState.pointerDown || minimapMeasureState.drag) {
        startMinimapMeasurePaintLoop();
        return;
    }
    if (minimapMeasureState._redrawRaf) return;
    minimapMeasureState._redrawRaf = requestAnimationFrame(() => {
        minimapMeasureState._redrawRaf = 0;
        if (!minimapMeasureState.active) return;
        ensureMinimapMeasureOverlay();
        redrawMinimapMeasureOverlay();
    });
}

function redrawMinimapMeasureOverlay() {
    const root = minimapMeasureState.root;
    const host = minimapMeasureState.host || getStreetViewMinimapHost();
    if (!root || !host || !host.isConnected) return;
    if (root.parentElement === host && host.lastElementChild !== root) {
        host.appendChild(root);
    }
    const hostRect = host.getBoundingClientRect();
    if (hostRect.width < 8 || hostRect.height < 8) return;
    const svg = root.querySelector('.svt-ruler-svg');
    const bodyEl = root.querySelector('.svt-ruler-body');
    if (!svg) return;

    const pts = minimapMeasureState.points;
    const closed = minimapMeasureState.closed;
    const projected = projectMinimapMeasurePoints(hostRect);

    let pathD = '';
    let pathStarted = false;
    for (const p of projected) {
        if (!p) continue;
        pathD += `${pathStarted ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
        pathStarted = true;
    }
    const projectedCount = projected.filter(Boolean).length;
    if (closed && projectedCount >= 3) pathD += 'Z';

    const circles = projected.map((p, i) => {
        if (!p) return '';
        const cls = i === 0 ? 'svt-ruler-vertex svt-ruler-vertex-start' : 'svt-ruler-vertex';
        return `<circle class="${cls}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" data-i="${i}" />`;
    }).join('');

    const labels = [];
    const pushSegLabel = (a, b, meters) => {
        if (!a || !b) return;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        // Compact segment chips; dual units live on the tip card total.
        const label = formatMeasureSegment(meters);
        labels.push(
            `<text x="${mx.toFixed(1)}" y="${(my - 8).toFixed(1)}" text-anchor="middle">${label}</text>`
        );
    };
    for (let i = 1; i < pts.length; i++) {
        pushSegLabel(
            projected[i - 1],
            projected[i],
            measureGeodesicMeters(pts[i - 1].lat, pts[i - 1].lng, pts[i].lat, pts[i].lng)
        );
    }
    if (closed && pts.length >= 3) {
        pushSegLabel(
            projected[pts.length - 1],
            projected[0],
            measureGeodesicMeters(pts[pts.length - 1].lat, pts[pts.length - 1].lng, pts[0].lat, pts[0].lng)
        );
    }

    const fillPath = closed && projectedCount >= 3
    ? `<path class="svt-ruler-fill" d="${pathD.trim()}" />`
    : '';

    svg.innerHTML = `
      ${fillPath}
      <path class="svt-ruler-line" d="${pathD.trim()}" />
      ${circles}
      ${labels.join('')}
    `;

    if (bodyEl) {
        const hasPath = pts.length >= 2 || (closed && pts.length >= 3);
        if (!pts.length) {
            bodyEl.innerHTML = `<div class="svt-ruler-hint">Click on the map to trace a path you want to measure</div>`;
        } else if (!hasPath) {
            bodyEl.innerHTML = `<div class="svt-ruler-hint">Click on the map to add to your path</div>`;
        } else {
            const distLine = `<div class="svt-ruler-total">Total distance: ${formatNativeMeasureDistance(measurePathTotalMeters(pts, closed))}</div>`;
            const areaLine = (closed && pts.length >= 3)
            ? `<div class="svt-ruler-total">Total area: ${formatNativeMeasureArea(measurePolygonAreaSquareMeters(pts))}</div>`
            : '';
            bodyEl.innerHTML = `
              <div class="svt-ruler-hint">Click on the map to add to your path</div>
              ${areaLine}
              ${distLine}
            `;
        }
    }
}

function ensureMinimapMeasureOverlay() {
    const host = getStreetViewMinimapHost();
    if (!host) return null;
    const style = getComputedStyle(host);
    if (style.position === 'static') host.style.position = 'relative';
    let root = document.getElementById('svt-minimap-ruler');
    if (!root) {
        root = document.createElement('div');
        root.id = 'svt-minimap-ruler';
        root.innerHTML = `
          <svg class="svt-ruler-svg" xmlns="http://www.w3.org/2000/svg"></svg>
          <div class="svt-ruler-card v2LnVd qX9gFe" role="dialog" aria-label="Measure distance">
            <button type="button" class="svt-ruler-close" data-svt-ruler="close" aria-label="Close">
              <span aria-hidden="true">×</span>
            </button>
            <h2 class="svt-ruler-title">Measure distance</h2>
            <div class="svt-ruler-body">
              <div class="svt-ruler-hint">Click on the map to trace a path you want to measure</div>
            </div>
          </div>
        `;
        root.querySelector('.svt-ruler-card')?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-svt-ruler]');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            if (btn.dataset.svtRuler === 'close') stopMinimapDistanceMeasure();
        });
        host.appendChild(root);
    } else if (root.parentElement !== host) {
        host.appendChild(root);
    } else if (host.lastElementChild !== root) {
        host.appendChild(root);
    }
    // Drop legacy full-screen hit / body-fixed leftovers.
    root.querySelector('.svt-ruler-hit')?.remove();
    root.style.position = '';
    root.style.left = '';
    root.style.top = '';
    root.style.width = '';
    root.style.height = '';
    root.style.right = '';
    root.style.bottom = '';
    root.style.inset = '';
    minimapMeasureState.root = root;
    minimapMeasureState.host = host;
    return root;
}

function hitMinimapMeasureVertex(clientX, clientY, radiusPx = MINIMAP_MEASURE_VERTEX_HIT_PX) {
    const host = minimapMeasureState.host || getStreetViewMinimapHost();
    if (!host) return -1;
    const hostRect = host.getBoundingClientRect();
    const lx = clientX - hostRect.left;
    const ly = clientY - hostRect.top;
    const pts = minimapMeasureState.points;
    let best = -1;
    let bestDist = radiusPx * radiusPx;
    for (let i = pts.length - 1; i >= 0; i--) {
        const c = clientPointFromMinimapLatLng(pts[i].lat, pts[i].lng);
        if (!c) continue;
        const dx = (c.clientX - hostRect.left) - lx;
        const dy = (c.clientY - hostRect.top) - ly;
        const d2 = dx * dx + dy * dy;
        if (d2 <= bestDist) {
            bestDist = d2;
            best = i;
        }
    }
    return best;
}

function isNearMinimapMeasureStart(clientX, clientY) {
    if (minimapMeasureState.points.length < 3 || minimapMeasureState.closed) return false;
    return hitMinimapMeasureVertex(clientX, clientY, MINIMAP_MEASURE_CLOSE_HIT_PX) === 0;
}

function addMinimapMeasurePointAt(clientX, clientY) {
    if (minimapMeasureState.closed) return;
    if (isNearMinimapMeasureStart(clientX, clientY)) {
        minimapMeasureState.closed = true;
        redrawMinimapMeasureOverlay();
        return;
    }
    const latLng = latLngFromMinimapPointer(clientX, clientY);
    if (!latLng || !Number.isFinite(latLng.lat) || !Number.isFinite(latLng.lng)) return;
    minimapMeasureState.points.push({ lat: latLng.lat, lng: latLng.lng });
    redrawMinimapMeasureOverlay();
}

function onMinimapMeasurePointerDown(e) {
    if (!minimapMeasureState.active) return;
    if (e.button !== 0) return;
    if (e.target.closest?.('#svt-minimap-ruler .svt-ruler-card')) return;
    if (e.target.closest?.('#svt-map-ctx')) return;
    if (!isMinimapMeasureUiTarget(e.target)) return;

    minimapMeasureState.pointerDown = true;
    startMinimapMeasurePaintLoop();

    const vertexIdx = hitMinimapMeasureVertex(e.clientX, e.clientY);
    if (vertexIdx >= 0) {
        // Only block native pan while dragging / clicking a vertex.
        blockMinimapMeasureEvent(e);
        minimapMeasureState.drag = {
            idx: vertexIdx,
            startX: e.clientX,
            startY: e.clientY,
            moved: false,
            pointerId: e.pointerId,
        };
        minimapMeasureState.pendingAdd = null;
        try { e.target.setPointerCapture?.(e.pointerId); } catch (_) {}
        return;
    }

    // Let pan / zoom reach the minimap; only remember coords for a later click.
    minimapMeasureState.drag = null;
    minimapMeasureState.pendingAdd = {
        x: e.clientX,
        y: e.clientY,
        moved: false,
    };
}

function onMinimapMeasurePointerMove(e) {
    if (!minimapMeasureState.active) return;
    const drag = minimapMeasureState.drag;
    if (drag) {
        if (drag.pointerId != null && e.pointerId != null && e.pointerId !== drag.pointerId) return;
        blockMinimapMeasureEvent(e);
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (!drag.moved && (dx * dx + dy * dy) >= MINIMAP_MEASURE_DRAG_THRESHOLD_PX * MINIMAP_MEASURE_DRAG_THRESHOLD_PX) {
            drag.moved = true;
        }
        if (!drag.moved) return;
        const latLng = latLngFromMinimapPointer(e.clientX, e.clientY);
        if (!latLng || !Number.isFinite(latLng.lat) || !Number.isFinite(latLng.lng)) return;
        const pt = minimapMeasureState.points[drag.idx];
        if (!pt) return;
        pt.lat = latLng.lat;
        pt.lng = latLng.lng;
        startMinimapMeasurePaintLoop();
        return;
    }

    const pending = minimapMeasureState.pendingAdd;
    if (pending) {
        const dx = e.clientX - pending.x;
        const dy = e.clientY - pending.y;
        if (!pending.moved && (dx * dx + dy * dy) >= MINIMAP_MEASURE_DRAG_THRESHOLD_PX * MINIMAP_MEASURE_DRAG_THRESHOLD_PX) {
            pending.moved = true;
        }
        if (pending.moved) startMinimapMeasurePaintLoop();
    } else if (minimapMeasureState.pointerDown) {
        startMinimapMeasurePaintLoop();
    }
}

function onMinimapMeasureWheel(e) {
    if (!minimapMeasureState.active) return;
    if (!isMinimapMeasureUiTarget(e.target)) return;
    // Do not preventDefault — zoom must keep working; only reproject overlays.
    startMinimapMeasurePaintLoop(24);
}

function onMinimapMeasurePointerUp(e) {
    if (!minimapMeasureState.active) return;
    if (e.button !== 0 && e.type !== 'pointercancel') return;

    minimapMeasureState.pointerDown = false;
    startMinimapMeasurePaintLoop(24);

    const drag = minimapMeasureState.drag;
    if (drag) {
        blockMinimapMeasureEvent(e);
        minimapMeasureState.drag = null;
        // Native: click vertex (no drag) removes it; click start closes when open.
        // Suppress the trailing click so we do not immediately re-add a point.
        minimapMeasureState.skipNextClick = true;
        minimapMeasureState.pendingAdd = null;
        if (!drag.moved) {
            const idx = drag.idx;
            if (idx === 0 && minimapMeasureState.points.length >= 3 && !minimapMeasureState.closed) {
                minimapMeasureState.closed = true;
            } else {
                minimapMeasureState.points.splice(idx, 1);
                if (minimapMeasureState.points.length < 3) minimapMeasureState.closed = false;
            }
            redrawMinimapMeasureOverlay();
        } else {
            redrawMinimapMeasureOverlay();
        }
        return;
    }

    // Non-vertex pointerup: do not block — pan/zoom must remain usable.
    // Point placement happens on the subsequent click if this was not a drag.
}

function onMinimapMeasureClick(e) {
    if (!minimapMeasureState.active) return;
    if (e.target.closest?.('#svt-minimap-ruler .svt-ruler-card')) return;
    if (e.target.closest?.('#svt-map-ctx')) return;
    if (!isMinimapMeasureUiTarget(e.target)) return;

    const pending = minimapMeasureState.pendingAdd;
    minimapMeasureState.pendingAdd = null;

    // Always stop coverage-line navigation clicks; still allow pan via pointer drag.
    blockMinimapMeasureEvent(e);

    if (minimapMeasureState.skipNextClick) {
        minimapMeasureState.skipNextClick = false;
        return;
    }
    if (minimapMeasureState.drag) return;
    if (pending?.moved) return;
    // Native: click on an existing vertex removes/closes — handled on pointerup.
    if (hitMinimapMeasureVertex(e.clientX, e.clientY) >= 0) return;
    addMinimapMeasurePointAt(e.clientX, e.clientY);
}

function onMinimapMeasureContextMenu(e) {
    if (!minimapMeasureState.active) return;
    if (!isMinimapMeasureUiTarget(e.target)) return;
    blockMinimapMeasureEvent(e);
    openMinimapClearMeasureMenu(e.clientX, e.clientY);
}

function onMinimapMeasureKeydown(e) {
    if (!minimapMeasureState.active) return;
    if (e.key === 'Escape') {
        e.preventDefault();
        stopMinimapDistanceMeasure();
    }
}

function openMinimapClearMeasureMenu(clientX, clientY) {
    closeMinimapContextMenu();
    const menu = document.createElement('div');
    menu.id = 'svt-map-ctx';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = `
      <button type="button" role="menuitem" data-svt-ctx="clear-measure">Clear measurement</button>
    `;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    menu.style.left = `${Math.min(clientX, vw - 200)}px`;
    menu.style.top = `${Math.min(clientY, vh - 80)}px`;
    menu.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-svt-ctx]');
        if (!btn) return;
        closeMinimapContextMenu();
        if (btn.dataset.svtCtx === 'clear-measure') stopMinimapDistanceMeasure();
    });
    document.body.appendChild(menu);
    document.addEventListener('pointerdown', onMinimapContextPointerDown, true);
    document.addEventListener('keydown', onMinimapContextKeydown, true);
}

function startMinimapDistanceMeasure(seedLatLng) {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_MINIMAP_MEASURE')) {
        showToast('Measure disabled');
        return false;
    }
    ensureStreetViewMinimapExpanded();
    const host = getStreetViewMinimapHost();
    if (!host) {
        showToast('Measure Unavailable ❌');
        return false;
    }
    stopMinimapDistanceMeasure();
    minimapMeasureState.active = true;
    minimapMeasureState.points = [];
    minimapMeasureState.closed = false;
    minimapMeasureState.drag = null;
    minimapMeasureState.pendingAdd = null;
    minimapMeasureState.skipNextClick = false;
    minimapMeasureState.pointerDown = false;
    minimapMeasureState.paintUntil = 0;
    minimapMeasureState._settleLeft = 0;
    minimapMeasureState.lastRefs = null;
    if (seedLatLng && Number.isFinite(seedLatLng.lat) && Number.isFinite(seedLatLng.lng)) {
        minimapMeasureState.points.push({ lat: seedLatLng.lat, lng: seedLatLng.lng });
    }
    ensureMinimapMeasureOverlay();
    redrawMinimapMeasureOverlay();

    document.addEventListener('pointerdown', onMinimapMeasurePointerDown, true);
    document.addEventListener('pointermove', onMinimapMeasurePointerMove, true);
    document.addEventListener('pointerup', onMinimapMeasurePointerUp, true);
    document.addEventListener('pointercancel', onMinimapMeasurePointerUp, true);
    document.addEventListener('click', onMinimapMeasureClick, true);
    document.addEventListener('wheel', onMinimapMeasureWheel, true);
    document.addEventListener('contextmenu', onMinimapMeasureContextMenu, true);
    document.addEventListener('keydown', onMinimapMeasureKeydown, true);

    try {
        minimapMeasureState.observer = new MutationObserver(() => {
            if (!minimapMeasureState.active) return;
            // Single-shot redraw only — never start an unbounded paint loop here.
            if (minimapMeasureState.pointerDown || minimapMeasureState.drag) {
                startMinimapMeasurePaintLoop();
            } else {
                scheduleMinimapMeasureRedraw();
            }
        });
        minimapMeasureState.observer.observe(host, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['src', 'style', 'class'],
        });
    } catch (_) {}
    try {
        minimapMeasureState.resizeObserver = new ResizeObserver(() => {
            if (!minimapMeasureState.active) return;
            scheduleMinimapMeasureRedraw();
        });
        minimapMeasureState.resizeObserver.observe(host);
    } catch (_) {}
    return true;
}

function openMinimapContextMenu(clientX, clientY, latLng) {
    closeMinimapContextMenu();
    if (!latLng || !Number.isFinite(latLng.lat) || !Number.isFinite(latLng.lng)) return;
    const latStr = Number(latLng.lat).toFixed(6);
    const lngStr = Number(latLng.lng).toFixed(6);
    const q = `${latStr},${lngStr}`;
    const menu = document.createElement('div');
    menu.id = 'svt-map-ctx';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = `
      <button type="button" role="menuitem" data-svt-ctx="copy">${latStr}, ${lngStr}</button>
      <button type="button" role="menuitem" data-svt-ctx="measure">Measure distance</button>
    `;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    menu.style.left = `${Math.min(clientX, vw - 200)}px`;
    menu.style.top = `${Math.min(clientY, vh - 100)}px`;
    menu.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-svt-ctx]');
        if (!btn) return;
        const act = btn.dataset.svtCtx;
        closeMinimapContextMenu();
        if (act === 'copy') {
            let ok = false;
            try {
                GM_setClipboard(q);
                ok = true;
            } catch (_) {
                try {
                    navigator.clipboard?.writeText?.(q);
                    ok = true;
                } catch (err) {
                    ok = false;
                }
            }
            showSvtCopyToast(ok);
            return;
        }
        if (act === 'measure') startMinimapDistanceMeasure(latLng);
    });
    document.body.appendChild(menu);
    document.addEventListener('pointerdown', onMinimapContextPointerDown, true);
    document.addEventListener('keydown', onMinimapContextKeydown, true);
}

function isStreetViewMinimapTarget(el) {
    if (!el || !el.closest) return false;
    if (!extractParams(location.href)?.panoId && !document.querySelector(MINIMAP_HOST)) return false;
    return MINIMAP_CONTEXT_TARGETS.some((selector) => el.closest(selector));
}

function installMinimapMainContextMenu() {
    if (window.__svtMinimapCtxHooked) return;
    window.__svtMinimapCtxHooked = true;
    document.addEventListener('contextmenu', (e) => {
        if (minimapMeasureState.active) return;
        if (!isStreetViewMinimapTarget(e.target)) return;
        // Replace empty/limited minimap.mainContextMenu with the main-map style menu
        // without leaving Street View.
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const latLng = latLngFromMinimapPointer(e.clientX, e.clientY);
        openMinimapContextMenu(e.clientX, e.clientY, latLng);
    }, true);
}

installMinimapMainContextMenu();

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

const matchGen = (gen, pref) => {
    if (pref === 25) return gen === 2 || gen === 3 || gen === 25;
    if (pref === 6) return gen !== 1 && gen !== 5;
    return gen === pref;
};

const origParse = unsafeWindow.JSON.parse;
unsafeWindow.JSON.parse = function(text, reviver) {
    const obj = origParse(text, reviver);
    try {
        if (Array.isArray(obj) && obj.length==2 && obj[1]?.[0]?.length == 20) {
            if(roadNameLabelsHidden()){
                let roadLabel = obj[1]?.[0]?.[5]?.[0]?.[12];
                if(roadLabel){
                    roadLabel.forEach(el => {
                        el[0][0][2] = null;
                    });
                }
            }

            if (!CONFIG.POI_VISIBILITY){
                obj[1][0][5][0][9] = [];
            }
        }
        else if (Array.isArray(obj) && obj.length === 1 && Array.isArray(obj[0]) && obj[0].length > 0 && obj[0][0]?.[3]?.includes?.('pegman_v3')) {
            rememberPegmanCatalog(obj);
        }
        else if (Array.isArray(obj) && obj.length === 11 && obj[0]?.length > 1 && CONFIG.COVERAGE_PREFERENCE!= 0) {
            const rootPanoId = obj[0][0][0];
            if (!rootPanoId || rootPanoId?.startsWith('CIHM0')) return obj;

            const metadata = origParse(fetchGooglePanoramaSync('GetMetadata', rootPanoId));
            if (!metadata || metadata.length < 2) return obj;

            const year = metadata[1][0][6][7][0];
            const month = metadata[1][0][6][7][1];
            const date = new Date(year, month - 1);

            const rootGen = getGeneration(metadata[1][0][2][2][0], metadata[1][0][5][0][1][4], metadata[1][0][5][0][1][0][2], date, true)

            if (CONFIG.COVERAGE_PREFERENCE != 6 && rootGen === CONFIG.COVERAGE_PREFERENCE) return obj;
            else if(CONFIG.COVERAGE_PREFERENCE == 6 && rootGen!= 5 && rootGen!= 1) return obj;

            const panoEntries = metadata[1][0][5][0][8];
            const panoMap = metadata[1][0][5][0][3][0];

            const panoIds = panoEntries.map(e => panoMap?.[e[0]]?.[0]?.[0] != 10 && panoMap?.[e[0]]?.[0]?.[1]);
            if(panoIds.length < 1) return obj;
            const metas = origParse(fetchGooglePanoramaSync('GetMetadata', panoIds));
            for (const meta of metas[1]) {
                const year = meta?.[6]?.[7]?.[0];
                const month = meta?.[6]?.[7]?.[1];
                const date = new Date(year, month - 1);
                const gen = getGeneration(meta?.[2]?.[2]?.[0], meta?.[5]?.[0]?.[1]?.[4], meta?.[5]?.[0]?.[1]?.[0]?.[2], date, true);
                if (matchGen(gen, CONFIG.COVERAGE_PREFERENCE)) {
                    const panoId = meta?.[1]?.[1];
                    obj[0][0][0] = panoId;
                    obj[0][0][21][1] = panoId;
                    break;
                }
            }
        }
    } catch(e) {
    }
    finally{
        return obj;
    }
};

const origFetch = unsafeWindow.fetch;

unsafeWindow.fetch = async function(input, init) {
    const request = input instanceof Request ? input : null;
    const url = request ? request.url : String(input);

    if (url.includes("batchexecute?rpcids=hspqX") && !CONFIG.UNOFFICIAL_COVERAGE) {
        let body = init?.body;

        if (body === undefined && request) body = await request.clone().text();

        if (typeof body === "string" && body.includes("f.req")) {
            let params = body.split("&").map(kv => kv.split("="));

            for (let i = 0; i < params.length; i++) {
                if (params[i][0] === "f.req") {
                    let raw = decodeURIComponent(params[i][1]);
                    let outer = JSON.parse(raw);
                    let inner = JSON.parse(outer[0][0][1]);

                    inner[4][6][0][4] = [2, 0, 3];
                    inner[4][6][0][5] = [2, 1, 2];
                    inner[4][6][0][6] = [2, 0, 4];

                    outer[0][0][1] = JSON.stringify(inner);
                    params[i][1] = encodeURIComponent(JSON.stringify(outer));
                }
            }

            const newBody = params.map(kv => kv.join("=")).join("&");

            if (request) {
                const newRequest = new Request(request, {body: newBody});
                return origFetch.call(this, newRequest, init);
            }

            return origFetch.call(this, input, {...init, body: newBody});
        }
    }

    return origFetch.call(this, input, init);
};

const COMPARE_CHROME_BAR = '.cE0Abd';
const COMPARE_CLOSE_BTN = 'button.zmX2Df';
const COMPARE_TIMELINE_SHEET = '.wzj68e';

let compareOn = false;
let compareExiting = false;
let compareChromeStyle = null;
let compareMode = 'overlap';
let compareRatio = 0.5;
// The street view Google is showing is always one side of the comparison; the other
// side is the date the user picked in the timeline (or the closest date at a new spot).
let compareCur = null;
let compareOther = null;
let compareTarget = null;
let compareResolving = '';
let compareFailed = {id: '', at: 0};
let compareNoOther = false;
let compareFollowAt = 0;
let compareUrlId = '';
let compareShown = false;
let comparePoseKey = '';
let compareDateMenu = '';
let compareHoldId = '';
let compareSideRev = 0;
let compareLeft = null;
let compareRight = null;
let comparePickAt = 0;
let compareNativeTimelineClick = false;
let compareRev = 0;
let compareRaf = 0;
let compareGL = null;
let compareProgram = null;
let compareUniforms = null;
let compareUiAt = 0;
let compareCanvas = null;
let compareHud = null;
let compareCam = null;
let compareHudKey = '';
let compareOffset = 12;
let compareOffsetAt = 0;
const compareTex = new Map();

const compareIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="7" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.8"></rect><rect x="9" y="5" width="12" height="12" rx="2" stroke="currentColor" stroke-width="1.8"></rect></svg>`;

function compareAddress() {
    if (!LOCATION) return 'Street View compare';
    const parts = [LOCATION.road, LOCATION.locality, LOCATION.region].filter(Boolean);
    return (parts.join(' ') || 'Street View compare').replace(/[&<>"']/g, (ch) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
}

function compareMonthKey(date) {
    if (!date || !date.year) return 0;
    return date.year * 12 + ((date.month || 1) - 1);
}

function compareLabel(date) {
    if (!date || !date.year) return 'Unknown date';
    return `${months[Math.max(0, Math.min(11, (date.month || 1) - 1))]} ${date.year}`;
}

// Everything the compare view needs to know about one panorama: where it is, how big
// it is, which other dates exist at the same spot and which panoramas are next to it.
async function describeComparePano(panoId) {
    if (!panoId) return null;
    let meta;
    try {
        meta = await fetchGooglePanorama('GetMetadata', panoId);
    } catch (e) {
        return null;
    }
    const block = meta?.[1]?.[0];
    if (!Array.isArray(block)) return null;
    const node = block[5]?.[0];
    const id = block[1]?.[1] || panoId;
    const place = node?.[1];
    const stamp = block[6]?.[7];
    const links = node?.[3]?.[0] || [];
    const history = node?.[8] || [];
    const dateLinks = new Set();
    const dates = [];
    const self = {
        panoId: id,
        type: block[1]?.[0] === 10 ? 10 : 2,
        year: stamp?.[0] || 0,
        month: stamp?.[1] || 1,
    };
    dates.push(self);
    for (const entry of history) {
        const link = links[entry?.[0]];
        const ym = entry?.[1];
        const otherId = link?.[0]?.[1];
        if (!otherId || !Array.isArray(ym)) continue;
        dateLinks.add(entry[0]);
        if (dates.some((d) => d.panoId === otherId)) continue;
        dates.push({panoId: otherId, type: link?.[0]?.[0] === 10 ? 10 : 2, year: ym[0], month: ym[1]});
    }
    const neighbors = [];
    links.forEach((link, index) => {
        const otherId = link?.[0]?.[1];
        const lat = link?.[2]?.[0]?.[2];
        const lng = link?.[2]?.[0]?.[3];
        if (!otherId || otherId === id || dateLinks.has(index) || typeof lat !== 'number' || typeof lng !== 'number') return;
        if (neighbors.some((n) => n.panoId === otherId)) return;
        neighbors.push({panoId: otherId, lat, lng});
    });
    const info = {
        panoId: id,
        type: self.type,
        year: self.year,
        month: self.month,
        heading: place?.[2]?.[0] || 0,
        lat: place?.[0]?.[2],
        lng: place?.[0]?.[3],
        world: panoWorldSize(meta),
        dates,
        neighbors,
        raw: {
            name: block[3]?.[2]?.[0],
            place,
            stamp,
        },
    };
    info.label = compareLabel(info);
    return info;
}

let compareSheetCollapsed = false;
const sheetHideIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
const sheetShowIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 15l6-6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

function tabButtonStyle() {
    return {
        width: '28px',
        height: '27px',
        minWidth: '28px',
        maxWidth: '28px',
        margin: '0',
        padding: '0',
        border: '0',
        borderRadius: '8px 8px 0 0',
        background: '#000',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'fixed',
        right: 'auto',
        bottom: 'auto',
        zIndex: '5',
        cursor: 'pointer',
        pointerEvents: 'auto',
        overflow: 'hidden',
        boxSizing: 'border-box',
    };
}

// These buttons must not be children of .cE0Abd. That bar is a flex row packed to
// the right, so an absolute child with an auto offset is given the same static
// position as the native close button and paints over it. Google also rewrites
// styles inside the bar, which drops any offset we set. Keep the buttons on
// document.body and place them from the close button's viewport box.
function layoutCompareTabs() {
    const compare = document.getElementById('svt-compare-btn');
    const sheet = document.getElementById('svt-sheet-btn');
    const closeBtn = document.querySelector(COMPARE_CHROME_BAR + ' ' + COMPARE_CLOSE_BTN);
    const closeRect = closeBtn ? closeBtn.getBoundingClientRect() : null;
    const visible = closeRect && closeRect.width > 0 && closeRect.height > 0;
    const place = (el, left) => {
        if (!visible) {
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
            return;
        }
        const size = 28;
        let x = Math.floor(left);
        if (x + size > closeRect.left - 8) x = Math.floor(closeRect.left - 8 - size);
        const y = Math.floor(closeRect.top);
        el.style.visibility = 'visible';
        el.style.pointerEvents = 'auto';
        if (el.style.left !== x + 'px') el.style.left = x + 'px';
        if (el.style.top !== y + 'px') el.style.top = y + 'px';
    };
    const gap = 28;
    if (sheet) place(sheet, visible ? closeRect.left - gap - 28 : 0);
    if (compare) place(compare, visible ? closeRect.left - gap - 28 - (sheet ? 16 + 28 : 0) : 0);
}

function keepTabClick(e) {
    e.stopPropagation();
}

function syncCompareButton() {
    const btn = document.getElementById('svt-compare-btn');
    if (!btn) return;
    btn.setAttribute('aria-pressed', compareOn ? 'true' : 'false');
    btn.style.background = compareOn ? '#fff' : '#000';
    btn.style.color = compareOn ? '#202124' : '#fff';
}

function syncTimelineSheet() {
    const sheet = document.querySelector(COMPARE_TIMELINE_SHEET);
    if (!sheet) return;
    const collapsed = compareOn && compareSheetCollapsed;
    sheet.style.overflow = collapsed ? 'hidden' : '';
    sheet.style.maxHeight = collapsed ? '0px' : '';
    sheet.style.opacity = collapsed ? '0' : '';
    sheet.style.pointerEvents = collapsed ? 'none' : '';
    sheet.style.transition = 'max-height .18s ease, opacity .18s ease';
    const btn = document.getElementById('svt-sheet-btn');
    if (!btn) return;
    const label = collapsed ? 'Show timeline' : 'Hide timeline';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', collapsed ? 'true' : 'false');
    btn.innerHTML = collapsed ? sheetShowIcon : sheetHideIcon;
    btn.style.background = collapsed ? '#fff' : '#000';
    btn.style.color = collapsed ? '#202124' : '#fff';
}

function mountSheetButton() {
    const existing = document.getElementById('svt-sheet-btn');
    if (!compareOn) {
        existing?.remove();
        return;
    }
    if (existing) {
        syncTimelineSheet();
        return;
    }
    const btn = document.createElement('button');
    btn.id = 'svt-sheet-btn';
    btn.type = 'button';
    Object.assign(btn.style, tabButtonStyle());
    btn.addEventListener('pointerdown', keepTabClick);
    btn.addEventListener('pointerup', keepTabClick);
    btn.addEventListener('click', (e) => {
        keepTabClick(e);
        compareSheetCollapsed = !compareSheetCollapsed;
        syncTimelineSheet();
    });
    document.body.appendChild(btn);
    syncTimelineSheet();
}

function mountCompareButton() {
    const bar = document.querySelector(COMPARE_CHROME_BAR);
    const closeBtn = bar && bar.querySelector(COMPARE_CLOSE_BTN);
    if (!bar || !closeBtn) {
        document.getElementById('svt-compare-btn')?.remove();
        document.getElementById('svt-sheet-btn')?.remove();
        return;
    }
    if (!document.getElementById('svt-compare-btn')) {
        const btn = document.createElement('button');
        btn.id = 'svt-compare-btn';
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Compare Street View dates');
        btn.title = 'Compare Street View dates';
        btn.innerHTML = compareIcon;
        Object.assign(btn.style, tabButtonStyle());
        btn.addEventListener('pointerdown', keepTabClick);
        btn.addEventListener('pointerup', keepTabClick);
        btn.addEventListener('click', (e) => {
            keepTabClick(e);
            toggleCompare();
        });
        document.body.appendChild(btn);
    }
    syncCompareButton();
    mountSheetButton();
    layoutCompareTabs();
    syncTimelineSheet();
}

// ---- Compare renderer: tiled panorama engine (modelled on Kakao panorama.js) ----
// Each panorama keeps a pyramid of 512px tiles. Only tiles inside the current view are
// fetched (fetch + createImageBitmap, decoded off the main thread), uploaded once as
// GPU textures and drawn as sphere patches. Coarse tiles stay resident as a fallback so
// there are never holes while sharper tiles stream in.
const COMPARE_TILE = 512;
const STREETVIEW_CANVAS_HOST = '.D21QYe';
const STREETVIEW_OUTER_HOST = '.UL7Qtf';
const TIMELINE_DATE_BUTTON = 'button.aLPB6c';
const MAP_SEARCH_INPUT = '#searchboxinput, input[name="q"]';
const COMPARE_MAX_TILES = 96;
const COMPARE_MAX_FETCH = 8;
const COMPARE_UPLOADS_PER_FRAME = 3;
let compareQueue = [];
let compareInflight = 0;
let compareUploads = [];
let compareDrawNo = 0;
let compareDirty = true;
let compareMeshes = null;
let compareObserver = null;

function compareTileUrl(date, zoom, x, y) {
    if (date.type === 10) {
        return `https://lh3.ggpht.com/jsapi2/a/b/c/x${x}-y${y}-z${zoom}/${encodeURIComponent(date.panoId)}`;
    }
    return `https://streetviewpixels-pa.googleapis.com/v1/tile?cb_client=apiv3&panoid=${encodeURIComponent(date.panoId)}&output=tile&zoom=${zoom}&nbt=0&fover=2&x=${x}&y=${y}`;
}

function panoWorldSize(meta) {
    const world = meta?.[1]?.[0]?.[2]?.[2];
    let height = world?.[0];
    let width = world?.[1];
    if (!width || !height) return {width: 16384, height: 8192};
    if (width < height) {
        const swap = width;
        width = height;
        height = swap;
    }
    return {width, height};
}

// Google's pyramid: the top zoom holds the full-resolution panorama and every lower
// zoom halves it, so a panorama of any size maps onto 2^(zoom - zmax).
function compareZoomMax(world) {
    return Math.max(1, Math.min(5, Math.ceil(Math.log2(Math.max(world.width, COMPARE_TILE) / COMPARE_TILE))));
}

function compareGrid(entry, zoom) {
    let grid = entry.grids[zoom];
    if (grid) return grid;
    const scale = 2 ** (zoom - entry.zmax);
    const width = Math.max(1, Math.round(entry.world.width * scale));
    const height = Math.max(1, Math.round(entry.world.height * scale));
    grid = {
        zoom,
        width,
        height,
        cols: Math.ceil(width / COMPARE_TILE),
        rows: Math.ceil(height / COMPARE_TILE),
    };
    entry.grids[zoom] = grid;
    return grid;
}

function compareTile(entry, zoom, x, y) {
    const key = (zoom << 16) | (y << 8) | x;
    let tile = entry.tiles.get(key);
    if (!tile) {
        tile = {
            entry,
            zoom,
            x,
            y,
            key,
            state: 'idle',
            tex: null,
            bitmap: null,
            want: 0,
            used: 0,
            pri: 0,
            retryAt: 0,
            pinned: zoom <= 2,
        };
        entry.tiles.set(key, tile);
    }
    return tile;
}

function wantCompareTile(tile, pri) {
    tile.want = compareDrawNo;
    if (tile.state === 'error' && performance.now() > tile.retryAt) tile.state = 'idle';
    if (tile.state === 'queued') {
        if (pri < tile.pri) tile.pri = pri;
        return;
    }
    if (tile.state !== 'idle') return;
    tile.state = 'queued';
    tile.pri = pri;
    compareQueue.push(tile);
}

async function fetchCompareTile(tile) {
    const entry = tile.entry;
    const rev = compareRev;
    tile.state = 'loading';
    compareInflight++;
    try {
        const res = await fetch(compareTileUrl(entry.date, tile.zoom, tile.x, tile.y), {credentials: 'omit'});
        if (!res.ok) throw new Error('tile ' + res.status);
        const bitmap = await createImageBitmap(await res.blob());
        if (rev !== compareRev || entry.dead || tile.state !== 'loading') {
            bitmap.close?.();
            if (tile.state === 'loading') tile.state = 'idle';
            return;
        }
        tile.bitmap = bitmap;
        tile.state = 'bitmap';
        compareUploads.push(tile);
    } catch (e) {
        if (tile.state === 'loading') {
            tile.state = 'error';
            tile.retryAt = performance.now() + 5000;
        }
    } finally {
        compareInflight--;
        compareDirty = true;
    }
}

function pumpCompareQueue() {
    if (!compareQueue.length) return;
    compareQueue = compareQueue.filter((tile) => {
        if (tile.state !== 'queued') return false;
        if (!tile.pinned && tile.want < compareDrawNo - 3) {
            tile.state = 'idle';
            return false;
        }
        return true;
    });
    if (!compareQueue.length || compareInflight >= COMPARE_MAX_FETCH) return;
    compareQueue.sort((a, b) => a.pri - b.pri);
    while (compareInflight < COMPARE_MAX_FETCH && compareQueue.length) {
        fetchCompareTile(compareQueue.shift());
    }
}

function evictCompareTiles(entry) {
    const gl = compareGL;
    if (!gl) return;
    const resident = [];
    entry.tiles.forEach((tile) => {
        if (tile.tex) resident.push(tile);
    });
    let extra = resident.length - COMPARE_MAX_TILES;
    if (extra <= 0) return;
    resident
        .filter((tile) => !tile.pinned && tile.used < compareDrawNo - 1)
        .sort((a, b) => a.used - b.used)
        .some((tile) => {
        gl.deleteTexture(tile.tex);
        tile.tex = null;
        tile.state = 'idle';
        extra--;
        return extra <= 0;
    });
}

function uploadCompareTiles() {
    const gl = compareGL;
    if (!gl || !compareUploads.length) return false;
    const isPot = (n) => n > 0 && (n & (n - 1)) === 0;
    let count = 0;
    let changed = false;
    while (compareUploads.length && count < COMPARE_UPLOADS_PER_FRAME) {
        const tile = compareUploads.shift();
        const bitmap = tile.bitmap;
        tile.bitmap = null;
        if (!bitmap) continue;
        if (tile.entry.dead || tile.state !== 'bitmap') {
            bitmap.close?.();
            continue;
        }
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bitmap);
        const mips = isPot(bitmap.width) && isPot(bitmap.height);
        if (mips) gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        bitmap.close?.();
        tile.tex = tex;
        tile.state = 'ready';
        tile.used = compareDrawNo;
        count++;
        changed = true;
        evictCompareTiles(tile.entry);
    }
    return changed;
}

function refreshCompareEntry(entry) {
    if (entry.status === 'ready') return;
    let ready = 0;
    let failed = false;
    entry.base.forEach((tile) => {
        if (tile.state === 'ready') {
            ready++;
            return;
        }
        if (tile.state === 'error') failed = true;
        wantCompareTile(tile, -1);
    });
    const status = ready === entry.base.length ? 'ready' : failed ? 'error' : 'loading';
    if (status !== entry.status) {
        entry.status = status;
        compareDirty = true;
    }
}

function resetCompareEntryTextures(entry) {
    entry.tiles.forEach((tile) => {
        tile.tex = null;
        if (tile.bitmap) {
            tile.bitmap.close?.();
            tile.bitmap = null;
        }
        if (tile.state === 'ready' || tile.state === 'bitmap' || tile.state === 'queued') tile.state = 'idle';
    });
    entry.status = 'loading';
}

function disposeCompareEntry(entry) {
    entry.dead = true;
    entry.tiles.forEach((tile) => {
        if (tile.tex && compareGL && !compareGL.isContextLost()) compareGL.deleteTexture(tile.tex);
        tile.tex = null;
        if (tile.bitmap) {
            tile.bitmap.close?.();
            tile.bitmap = null;
        }
        tile.state = 'dead';
    });
    entry.tiles.clear();
}

function pruneCompareEntries() {
    const keep = new Set([compareLeft?.panoId, compareRight?.panoId, compareHoldId].filter(Boolean));
    compareTex.forEach((entry, id) => {
        if (keep.has(id)) return;
        disposeCompareEntry(entry);
        compareTex.delete(id);
    });
}

function disposeAllCompareEntries() {
    compareTex.forEach(disposeCompareEntry);
    compareTex.clear();
    compareQueue = [];
    compareUploads = [];
}

function loadCompareTexture(date) {
    const current = compareTex.get(date.panoId);
    if (current && !current.dead) return current;
    const world = date.world || {width: 16384, height: 8192};
    const entry = {
        panoId: date.panoId,
        date,
        world,
        zmax: compareZoomMax(world),
        grids: [],
        tiles: new Map(),
        base: [],
        status: 'loading',
        dead: false,
    };
    compareTex.set(date.panoId, entry);
    const low = compareGrid(entry, 1);
    for (let y = 0; y < low.rows; y++) {
        for (let x = 0; x < low.cols; x++) {
            const tile = compareTile(entry, 1, x, y);
            entry.base.push(tile);
            wantCompareTile(tile, -1);
        }
    }
    if (entry.zmax >= 2) {
        const mid = compareGrid(entry, 2);
        for (let y = 0; y < mid.rows; y++) {
            for (let x = 0; x < mid.cols; x++) wantCompareTile(compareTile(entry, 2, x, y), -0.5);
        }
    }
    compareDirty = true;
    return entry;
}

function createCompareMesh(gl, n) {
    const verts = new Float32Array((n + 1) * (n + 1) * 2);
    let k = 0;
    for (let j = 0; j <= n; j++) {
        for (let i = 0; i <= n; i++) {
            verts[k++] = i / n;
            verts[k++] = j / n;
        }
    }
    const idx = new Uint16Array(n * n * 6);
    k = 0;
    for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
            const a = j * (n + 1) + i;
            const b = a + 1;
            const c = a + n + 1;
            const d = c + 1;
            idx[k++] = a;
            idx[k++] = b;
            idx[k++] = c;
            idx[k++] = b;
            idx[k++] = d;
            idx[k++] = c;
        }
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    return {vbo, ibo, count: idx.length};
}

function initCompareGL(canvas) {
    const gl = canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
    });
    if (!gl) return null;
    // Tile patch on the unit sphere: the grid (g) is placed by direction, rotated into
    // camera space and perspective-projected in the vertex shader. The texture only
    // needs plain per-tile coordinates, so panning/zooming never touches texture data.
    const vs = [
        'attribute vec2 g;',
        'uniform vec4 uRect;',
        'uniform vec4 uRot;',
        'uniform vec2 uTan;',
        'uniform vec2 uFill;',
        'uniform float uH0;',
        'varying vec2 vUv;',
        'void main(){',
        'float u=mix(uRect.x,uRect.y,g.x);',
        'float t=mix(uRect.z,uRect.w,g.y);',
        'float az=(u-0.5)*6.2831853+uH0;',
        'float lat=(t-0.5)*3.14159265;',
        'float cl=cos(lat);',
        'vec3 w=vec3(cl*sin(az),sin(lat),cl*cos(az));',
        'float x=w.x*uRot.x-w.z*uRot.y;',
        'float dz2=w.x*uRot.y+w.z*uRot.x;',
        // Tilt below 90 looks down, so a positive pitch (90-tilt) drops the view.
        'float y=w.y*uRot.z+dz2*uRot.w;',
        'float z=-w.y*uRot.w+dz2*uRot.z;',
        'gl_Position=vec4(x/uTan.x,y/uTan.y,z-0.02,z);',
        'vUv=vec2(g.x*uFill.x,(1.0-g.y)*uFill.y);',
        '}',
    ].join('');
    const fs = [
        'precision mediump float;',
        'uniform sampler2D uTex;',
        'varying vec2 vUv;',
        'void main(){gl_FragColor=vec4(texture2D(uTex,vUv).rgb,1.0);}',
    ].join('');
    const compile = (type, source) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };
    const vertex = compile(gl.VERTEX_SHADER, vs);
    const fragment = compile(gl.FRAGMENT_SHADER, fs);
    if (!vertex || !fragment) return null;
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, 'g');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.enableVertexAttribArray(0);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.uniform1i(gl.getUniformLocation(program, 'uTex'), 0);
    compareProgram = program;
    compareMeshes = {fine: createCompareMesh(gl, 12), coarse: createCompareMesh(gl, 32)};
    compareUniforms = {
        rect: gl.getUniformLocation(program, 'uRect'),
        rot: gl.getUniformLocation(program, 'uRot'),
        tan: gl.getUniformLocation(program, 'uTan'),
        fill: gl.getUniformLocation(program, 'uFill'),
        h0: gl.getUniformLocation(program, 'uH0'),
    };
    return gl;
}

function sizeCompareCanvas() {
    if (!compareCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(compareCanvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(compareCanvas.clientHeight * dpr));
    if (compareCanvas.width !== w || compareCanvas.height !== h) {
        compareCanvas.width = w;
        compareCanvas.height = h;
    }
    compareDirty = true;
}

// The compare view never owns a camera. Hold Google's viewer once, then each frame only
// call camera.get() (their getPov equivalent) so both sides stay locked to the live view.
function makeStreetViewPose(heading, tilt, fov) {
    return {
        yaw: heading * Math.PI / 180,
        pitch: (90 - tilt) * Math.PI / 180,
        fov: fov * Math.PI / 180,
        heading,
        tilt,
        fovDeg: fov,
    };
}

function cameraTuple(cam) {
    if (!cam) return null;
    if (Array.isArray(cam.zg) && cam.zg[1] != null) return cam.zg;
    // Google often returns an array-like camera object, not a real Array.
    if (cam[1] != null && typeof cam[1][0] === 'number' && typeof cam[3] === 'number') return cam;
    if (typeof cam.Re === 'function') {
        try {
            const tuple = cam.Re();
            if (tuple && tuple[1] != null && typeof tuple[1][0] === 'number') return tuple;
        } catch (e) {}
    }
    return null;
}

function getStreetViewPov(view) {
    if (!view || !view.camera || typeof view.camera.get !== 'function') return null;
    try {
        const cam = view.camera.get();
        if (!cam) return null;
        // Proven path first: Google's own heading/tilt/fov helpers.
        const root = pageRoot();
        if (root && typeof root.im === 'function' && typeof root.tx === 'function' && typeof root.lm === 'function') {
            try {
                const pov = root.im(cam);
                if (pov && typeof pov.od === 'function') {
                    const heading = root.tx(pov);
                    const tilt = pov.od();
                    const fov = root.lm(cam);
                    if (Number.isFinite(heading) && Number.isFinite(tilt) && Number.isFinite(fov) && fov > 1 && fov < 179) {
                        return makeStreetViewPose(heading, tilt, fov);
                    }
                }
            } catch (e) {}
        }
        const tuple = cameraTuple(cam);
        if (tuple) {
            const heading = Number(tuple[1][0]);
            const tilt = Number(tuple[1][1]);
            const fov = Number(tuple[3]);
            if (Number.isFinite(heading) && Number.isFinite(tilt) && Number.isFinite(fov) && fov > 1 && fov < 179) {
                return makeStreetViewPose(heading, tilt, fov);
            }
        }
    } catch (e) {}
    return null;
}

function readStreetViewPose() {
    let view = streetViewCtl;
    if (!view || !isStreetViewLive(view)) {
        view = findStreetView();
    }
    if (view) {
        const pose = getStreetViewPov(view);
        if (pose) {
            streetViewLastPose = pose;
            return pose;
        }
    }
    // Prefer the last live sample over the URL — URL h/t/y lag behind drag/inertia.
    if (streetViewLastPose) return streetViewLastPose;
    const params = extractParams(location.href);
    if (!params || params.y == null || params.h == null || params.t == null) return null;
    return makeStreetViewPose(Number(params.h), Number(params.t), Number(params.y || 75));
}

function ensureCompareLayers(force) {
    if (!force && compareCanvas && compareCanvas.isConnected && compareGL && !compareGL.isContextLost()) return true;
    const host = document.querySelector(STREETVIEW_CANVAS_HOST) || document.querySelector(STREETVIEW_OUTER_HOST);
    if (!host) return false;
    if (compareCanvas && compareCanvas.isConnected && compareGL && !compareGL.isContextLost() && compareCanvas.parentElement === host) {
        return true;
    }
    compareObserver?.disconnect();
    compareCanvas?.remove();
    compareHud?.remove();
    compareShown = false;
    compareQueue = [];
    compareUploads = [];
    compareTex.forEach(resetCompareEntryTextures);
    compareCanvas = document.createElement('canvas');
    compareCanvas.id = 'svt-compare-view';
    compareHud = document.createElement('div');
    compareHud.id = 'svt-compare-hud';
    host.appendChild(compareCanvas);
    document.body.appendChild(compareHud);
    compareCanvas.style.visibility = 'visible';
    compareGL = initCompareGL(compareCanvas);
    compareCanvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    if (typeof ResizeObserver === 'function') {
        compareObserver = new ResizeObserver(sizeCompareCanvas);
        compareObserver.observe(compareCanvas);
    }
    sizeCompareCanvas();
    compareHudKey = '';
    compareHud.addEventListener('click', onCompareHudClick);
    compareHud.addEventListener('pointerdown', onCompareSliderDown);
    if (compareLeft) loadCompareTexture(compareLeft);
    if (compareRight) loadCompareTexture(compareRight);
    return !!compareGL;
}

function timelineButtons() {
    return [...document.querySelectorAll(TIMELINE_DATE_BUTTON)];
}

function panoidOf(btn) {
    const style = btn.getAttribute('style') || '';
    const match = style.match(/[?&]panoid=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function markTimelinePicks() {
    for (const btn of timelineButtons()) {
        const id = panoidOf(btn);
        btn.classList.toggle('svt-pick-left', !!(compareLeft && id && id === compareLeft.panoId));
        btn.classList.toggle('svt-pick-right', !!(compareRight && id && id === compareRight.panoId));
    }
}

function scrollTimelinePano(panoId) {
    const btn = timelineButtons().find((el) => panoidOf(el) === panoId);
    btn?.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'smooth'});
}

// Prefer the native timeline button so Google rebuilds arrows/links itself.
// moveTo() swaps imagery but often drops the ground arrow layer.
function clickTimelinePano(panoId) {
    if (!panoId) return false;
    const btn = timelineButtons().find((el) => panoidOf(el) === panoId);
    if (!btn) return false;
    btn.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'auto'});
    compareNativeTimelineClick = true;
    try {
        btn.click();
    } finally {
        queueMicrotask(() => { compareNativeTimelineClick = false; });
    }
    return true;
}

function sideIsLive(side) {
    const date = side === 'left' ? compareLeft : compareRight;
    if (date) return !!(compareCur && date.panoId === compareCur.panoId);
    return side === 'right' && !!compareCur;
}

function noteCompareHold() {
    for (const date of [compareLeft, compareRight]) {
        if (!date || (compareCur && date.panoId === compareCur.panoId)) continue;
        const entry = compareTex.get(date.panoId);
        if (entry && entry.status === 'ready' && !entry.dead) compareHoldId = date.panoId;
    }
}

function compareDateChoices() {
    const map = new Map();
    for (const date of [...(compareCur?.dates || []), ...(compareOther?.dates || []), ...(compareLeft?.dates || []), ...(compareRight?.dates || [])]) {
        if (!date || !date.panoId) continue;
        const prev = map.get(date.panoId);
        if (!prev || compareMonthKey(date) > compareMonthKey(prev)) map.set(date.panoId, date);
    }
    return [...map.values()].sort((a, b) => compareMonthKey(b) - compareMonthKey(a));
}

// Left is the older picture when the timeline chooses the pair. A date menu
// or a walk keeps whichever side the user already put each picture on.
function setCompareSides() {
    noteCompareHold();
    const cur = compareCur;
    const other = compareOther;
    let left = null;
    let right = null;
    if (cur && other) {
        if (compareMonthKey(other) <= compareMonthKey(cur)) {
            left = other;
            right = cur;
        } else {
            left = cur;
            right = other;
        }
    }
    compareLeft = left;
    compareRight = right;
    if (left) loadCompareTexture(left);
    if (right) loadCompareTexture(right);
    pruneCompareEntries();
    compareHudKey = '';
    compareDirty = true;
    markTimelinePicks();
}

function writeOtherSide(info) {
    const live = compareCur && compareCur.panoId;
    compareOther = info || null;
    compareNoOther = !info;
    if (compareLeft && compareLeft.panoId !== live) compareLeft = info;
    else if (compareRight && compareRight.panoId !== live) compareRight = info;
    else if (!compareLeft) compareLeft = info;
    else compareRight = info;
    if (info) loadCompareTexture(info);
    pruneCompareEntries();
    compareHudKey = '';
    compareDirty = true;
    markTimelinePicks();
}

function adoptLivePano(info) {
    const prev = compareCur && compareCur.panoId;
    if (compareLeft && (compareLeft.panoId === info.panoId || compareLeft.panoId === prev)) compareLeft = info;
    else if (compareRight && (compareRight.panoId === info.panoId || compareRight.panoId === prev)) compareRight = info;
    compareCur = info;
    compareHudKey = '';
    compareDirty = true;
    if (compareLeft && compareLeft.panoId === info.panoId) loadCompareTexture(info);
    if (compareRight && compareRight.panoId === info.panoId) loadCompareTexture(info);
    markTimelinePicks();
}

// The other side at the current spot: the picked date, or the closest one that exists
// here when the user has walked somewhere that was not photographed on that date.
async function refreshCompareOther(rev) {
    const cur = compareCur;
    const sideRev = compareSideRev;
    if (!cur) return;
    if (!compareTarget) {
        compareOther = null;
        compareNoOther = false;
        setCompareSides();
        return;
    }
    const goal = compareMonthKey(compareTarget);
    let best = null;
    let bestDist = Infinity;
    for (const date of cur.dates) {
        if (date.panoId === cur.panoId) continue;
        const dist = Math.abs(compareMonthKey(date) - goal);
        if (dist < bestDist) {
            best = date;
            bestDist = dist;
        }
    }
    if (!best) {
        if (rev !== compareRev || compareCur !== cur || sideRev !== compareSideRev) return;
        compareHoldId = '';
        writeOtherSide(null);
        return;
    }
    noteCompareHold();
    let info = compareOther && compareOther.panoId === best.panoId ? compareOther : null;
    if (!info && compareLeft && compareLeft.panoId === best.panoId) info = compareLeft;
    if (!info && compareRight && compareRight.panoId === best.panoId) info = compareRight;
    if (!info) info = await describeComparePano(best.panoId);
    if (rev !== compareRev || compareCur !== cur || sideRev !== compareSideRev) return;
    writeOtherSide(info);
}

async function resolveCompareCurrent(id) {
    const rev = compareRev;
    compareResolving = id;
    const info = await describeComparePano(id);
    if (rev !== compareRev || compareResolving !== id) return;
    compareResolving = '';
    if (!info) {
        compareFailed = {id, at: performance.now()};
        return;
    }
    compareFailed = {id: '', at: 0};
    adoptLivePano(info);
    await refreshCompareOther(rev);
}

// Follow whatever panorama Google is showing, so walking around keeps the comparison.
function followCompareCurrent(now) {
    if (now - compareFollowAt < 80) return;
    compareFollowAt = now;
    const params = extractParams(location.href);
    const id = (params && params.panoId) || '';
    compareUrlId = id;
    if (!id || (compareCur && compareCur.panoId === id) || compareResolving === id) return;
    if (compareFailed.id === id && now - compareFailed.at < 3000) return;
    // New pano may keep the same viewer; allow one more deep find if the cache went stale.
    streetViewDeepTried = false;
    resolveCompareCurrent(id);
}

async function assignTimelinePano(panoId) {
    if (!compareOn || !panoId) return;
    if (compareCur && compareCur.panoId === panoId) return;
    const rev = compareRev;
    compareSideRev++;
    const info = compareOther && compareOther.panoId === panoId ? compareOther : await describeComparePano(panoId);
    if (!info || !compareOn || rev !== compareRev) return;
    compareTarget = {year: info.year, month: info.month};
    compareOther = info;
    compareNoOther = false;
    setCompareSides();
    scrollTimelinePano(info.panoId);
    scrollTimelinePano(compareCur && compareCur.panoId);
}

async function pickCompareDate(side, panoId) {
    if (!compareOn || !panoId || (side !== 'left' && side !== 'right')) return;
    const current = side === 'left' ? compareLeft : compareRight;
    const other = side === 'left' ? compareRight : compareLeft;
    if (current && current.panoId === panoId) {
        compareDateMenu = '';
        compareHudKey = '';
        return;
    }
    if (other && other.panoId === panoId) return;
    const rev = compareRev;
    compareSideRev++;
    compareDateMenu = '';
    compareHudKey = '';
    const wasLive = sideIsLive(side);
    const info = await describeComparePano(panoId);
    if (!info || !compareOn || rev !== compareRev) return;
    noteCompareHold();
    if (side === 'left') compareLeft = info;
    else compareRight = info;
    loadCompareTexture(info);
    if (wasLive && (!compareCur || info.panoId !== compareCur.panoId)) {
        if (other) compareTarget = {year: other.year, month: other.month};
        compareOther = other || null;
        if (!clickTimelinePano(info.panoId)) streetViewMoveTo(info);
    } else if (!wasLive) {
        compareOther = info;
        compareTarget = {year: info.year, month: info.month};
        compareNoOther = false;
        if (side === 'left' && !compareRight && compareCur) {
            compareRight = compareCur;
            loadCompareTexture(compareCur);
        }
        if (side === 'right' && !compareLeft && compareCur && compareCur.panoId !== info.panoId) {
            compareLeft = compareCur;
            loadCompareTexture(compareCur);
        }
    }
    pruneCompareEntries();
    compareDirty = true;
    compareHudKey = '';
    markTimelinePicks();
    scrollTimelinePano(info.panoId);
    renderCompareHud();
}

function onTimelinePointer(e) {
    if (!compareOn) return;
    const inDate = e.target.closest && e.target.closest('.svt-side');
    if (compareDateMenu && !inDate && (e.type === 'pointerdown' || e.type === 'click')) {
        compareDateMenu = '';
        compareHudKey = '';
        renderCompareHud();
    }
    const btn = e.target.closest && e.target.closest(TIMELINE_DATE_BUTTON);
    if (!btn) return;
    // Programmatic live-date switches must reach Google's own handler.
    if (compareNativeTimelineClick) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (e.type !== 'pointerdown') return;
    const now = Date.now();
    if (now - comparePickAt < 350) return;
    comparePickAt = now;
    assignTimelinePano(panoidOf(btn));
}

function compareSideText(side) {
    const date = side === 'left' ? compareLeft : compareRight;
    if (date) return date.label;
    if (side === 'right') return compareCur ? compareCur.label : '';
    return compareNoOther ? 'No other date here' : 'Pick a date below';
}

function compareSideHtml(name) {
    const date = name === 'left' ? compareLeft : compareRight;
    const text = compareSideText(name);
    const choices = compareDateChoices();
    const open = compareDateMenu === name;
    const latest = choices[0];
    const selectedId = date ? date.panoId : (name === 'right' && compareCur ? compareCur.panoId : '');
    const items = choices.map((choice) => {
        const on = choice.panoId === selectedId;
        const tag = latest && choice.panoId === latest.panoId ? '<i>Latest</i>' : '';
        return `<li><button type="button" data-date="${choice.panoId}" data-side="${name}" class="${on ? 'on' : ''}" aria-selected="${on ? 'true' : 'false'}">${compareLabel(choice)}${tag}</button></li>`;
    }).join('');
    const canOpen = choices.length > 1;
    return `<div class="svt-side ${name}${date ? '' : ' is-empty'}${open ? ' is-open' : ''}" data-side="${name}">
        <button type="button" class="svt-date" data-side="${name}" aria-haspopup="listbox" aria-expanded="${open ? 'true' : 'false'}"${canOpen ? '' : ' disabled'}>
            <span>${text}</span>
            ${canOpen ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>' : ''}
        </button>
        ${open && canOpen ? `<ul class="svt-date-menu" role="listbox">${items}</ul>` : ''}
    </div>`;
}

function renderCompareHud() {
    if (!compareHud) return;
    const choices = compareDateChoices().map((date) => date.panoId).join(',');
    const key = [
        compareMode,
        compareLeft ? compareLeft.panoId : '',
        compareRight ? compareRight.panoId : '',
        compareSideText('left'),
        compareSideText('right'),
        compareDateMenu,
        choices,
    ].join('|');
    if (key === compareHudKey) {
        placeCompareChrome();
        return;
    }
    compareHudKey = key;
    compareDirty = true;
    const modeBtn = (mode, label) => `<button type="button" data-mode="${mode}" class="${compareMode === mode ? 'on' : ''}">${label}</button>`;
    compareHud.innerHTML = `
        <div class="svt-top">
            <div class="svt-address">${compareAddress()}</div>
            <div class="svt-modes">
                ${modeBtn('overlap', 'Overlap')}
                ${modeBtn('split', 'Split')}
            </div>
            <button type="button" class="svt-x" data-close="1" aria-label="Exit compare">×</button>
        </div>
        <div class="svt-dates">
            ${compareSideHtml('left')}
            ${compareSideHtml('right')}
        </div>
        <div id="svt-slider"><span class="svt-handle"></span></div>
        <div id="svt-divider"></div>
        <div class="svt-status"></div>`;
    placeCompareChrome();
}

function compareChromeOffset() {
    const now = performance.now();
    if (now - compareOffsetAt < 400) return compareOffset;
    compareOffsetAt = now;
    const host = compareHud?.getBoundingClientRect();
    const input = document.querySelector(MAP_SEARCH_INPUT);
    if (!host || !input) {
        compareOffset = 16;
        return compareOffset;
    }
    const below = input.getBoundingClientRect().bottom - host.top + 12;
    compareOffset = Math.max(12, Math.min(110, Math.round(below)));
    return compareOffset;
}

function placeCompareHudBox() {
    if (!compareHud || !compareCanvas || !compareCanvas.parentElement) return;
    const host = compareCanvas.parentElement.getBoundingClientRect();
    compareHud.style.left = host.left + 'px';
    compareHud.style.top = host.top + 'px';
    compareHud.style.width = host.width + 'px';
    compareHud.style.height = host.height + 'px';
}

function placeCompareChrome() {
    if (!compareHud) return;
    const offset = compareChromeOffset();
    const topBar = compareHud.querySelector('.svt-top');
    if (topBar) topBar.style.top = offset + 'px';
    const dates = compareHud.querySelector('.svt-dates');
    if (dates) dates.style.top = (offset + 46) + 'px';
    const slider = compareHud.querySelector('#svt-slider');
    const divider = compareHud.querySelector('#svt-divider');
    const left = compareHud.querySelector('.svt-side.left');
    const right = compareHud.querySelector('.svt-side.right');
    if (!slider || !left || !right) return;
    const both = !!(compareLeft && compareRight);
    const leftPct = compareMode === 'overlap' && both ? compareRatio * 100 : 50;
    left.style.width = leftPct + '%';
    right.style.width = (100 - leftPct) + '%';
    left.style.visibility = leftPct < 8 ? 'hidden' : '';
    right.style.visibility = (100 - leftPct) < 8 ? 'hidden' : '';
    if (compareMode === 'overlap' && both) {
        slider.style.display = 'block';
        divider.style.display = 'none';
        slider.style.left = `${compareRatio * 100}%`;
    } else {
        slider.style.display = 'none';
        divider.style.display = both && compareMode === 'split' ? 'block' : 'none';
    }
    const picked = [compareLeft, compareRight].filter(Boolean);
    const failed = picked.filter((d) => compareTex.get(d.panoId)?.status === 'error').map((d) => d.label);
    const status = compareHud.querySelector('.svt-status');
    if (status) {
        let text = '';
        if (failed.length) text = `Could not load ${failed.join(', ')}`;
        else if (compareNoOther) text = 'No other imagery at this spot';
        else if (!compareTarget) text = 'Pick a date from the timeline below';
        else if (compareOther && compareTex.get(compareOther.panoId)?.status !== 'ready' && !(compareHoldId && compareTex.get(compareHoldId)?.status === 'ready')) text = 'Loading';
        status.style.top = (offset + 90) + 'px';
        status.textContent = text;
    }
}

function onCompareHudClick(e) {
    const pick = e.target.closest('[data-date]');
    if (pick) {
        e.preventDefault();
        e.stopPropagation();
        pickCompareDate(pick.dataset.side, pick.dataset.date);
        return;
    }
    const dateBtn = e.target.closest('.svt-date');
    if (dateBtn && !dateBtn.disabled) {
        e.preventDefault();
        e.stopPropagation();
        const side = dateBtn.dataset.side;
        compareDateMenu = compareDateMenu === side ? '' : side;
        compareHudKey = '';
        renderCompareHud();
        return;
    }
    const mode = e.target.closest('[data-mode]');
    if (mode) {
        e.preventDefault();
        e.stopPropagation();
        compareMode = mode.dataset.mode;
        compareDateMenu = '';
        compareDirty = true;
        compareHudKey = '';
        renderCompareHud();
        return;
    }
    if (e.target.closest('[data-close]')) {
        e.preventDefault();
        e.stopPropagation();
        compareUnloadAfterStop = true;
        stopCompare();
        return;
    }
}

function onCompareSliderDown(e) {
    const slider = e.target.closest('#svt-slider');
    if (!slider || compareMode !== 'overlap' || !compareCanvas || compareExiting) return;
    e.preventDefault();
    e.stopPropagation();
    slider.setPointerCapture(e.pointerId);
    const move = (ev) => {
        const rect = compareCanvas.getBoundingClientRect();
        if (!rect.width) return;
        compareRatio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
        compareDirty = true;
        placeCompareChrome();
        updateCompareClip();
    };
    const up = () => {
        slider.removeEventListener('pointermove', move);
        slider.removeEventListener('pointerup', up);
        slider.removeEventListener('pointercancel', up);
    };
    slider.addEventListener('pointermove', move);
    slider.addEventListener('pointerup', up);
    slider.addEventListener('pointercancel', up);
    move(e);
}

// Tiles of `zoom` that intersect the (slightly enlarged) view frustum.
function compareViewTiles(entry, zoom, cam, tanH, tanV) {
    const grid = compareGrid(entry, zoom);
    const cy = Math.cos(cam.yaw);
    const sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch);
    const sp = Math.sin(cam.pitch);
    const h0 = (entry.date.heading || 0) * Math.PI / 180;
    const found = new Map();
    const steps = 20;
    const reach = 1.25;
    for (let j = 0; j <= steps; j++) {
        const ny = (j / steps * 2 - 1) * reach;
        const y = ny * tanV;
        const dy2 = y * cp - sp;
        const dz2 = y * sp + cp;
        for (let i = 0; i <= steps; i++) {
            const nx = (i / steps * 2 - 1) * reach;
            const x = nx * tanH;
            const dx3 = x * cy + dz2 * sy;
            const dz3 = -x * sy + dz2 * cy;
            const az = Math.atan2(dx3, dz3);
            const lat = Math.atan2(dy2, Math.hypot(dx3, dz3));
            let u = (az - h0) / (Math.PI * 2) + 0.5;
            u -= Math.floor(u);
            const t = 0.5 + lat / Math.PI;
            const col = Math.min(grid.cols - 1, Math.max(0, Math.floor(u * grid.width / COMPARE_TILE)));
            const row = Math.min(grid.rows - 1, Math.max(0, Math.floor((1 - t) * grid.height / COMPARE_TILE)));
            const key = row * 64 + col;
            const r = nx * nx + ny * ny;
            const prev = found.get(key);
            if (!prev) found.set(key, {x: col, y: row, r});
            else if (r < prev.r) prev.r = r;
        }
    }
    return found;
}

function drawComparePano(entry, cam, tanH, tanV, viewH) {
    const gl = compareGL;
    if (!gl || !entry || entry.dead || entry.status !== 'ready') return;
    const uniforms = compareUniforms;
    // Pick the pyramid level whose texel density matches the screen (1 texel : 1 pixel).
    const needTexels = (viewH / 2 / tanV) * Math.PI * 2;
    let zoom = entry.zmax;
    for (let k = 1; k <= entry.zmax; k++) {
        if (entry.world.width * 2 ** (k - entry.zmax) >= needTexels) {
            zoom = k;
            break;
        }
    }
    const visible = compareViewTiles(entry, zoom, cam, tanH, tanV);
    const drawSet = new Map();
    visible.forEach((v) => {
        for (let z = zoom; z >= 1; z--) {
            const shift = zoom - z;
            const tile = compareTile(entry, z, v.x >> shift, v.y >> shift);
            if (tile.state === 'ready') {
                tile.used = compareDrawNo;
                drawSet.set(tile.key, tile);
                break;
            }
            if (shift <= 1) wantCompareTile(tile, v.r + shift * 0.3);
        }
    });
    if (!drawSet.size) return;
    const list = [...drawSet.values()].sort((a, b) => a.zoom - b.zoom);
    gl.uniform2f(uniforms.tan, tanH, tanV);
    gl.uniform1f(uniforms.h0, (entry.date.heading || 0) * Math.PI / 180);
    let mesh = null;
    for (const tile of list) {
        const grid = compareGrid(entry, tile.zoom);
        const want = tile.zoom >= 4 ? compareMeshes.fine : compareMeshes.coarse;
        if (want !== mesh) {
            mesh = want;
            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ibo);
        }
        const u0 = tile.x * COMPARE_TILE / grid.width;
        const u1 = Math.min(1, (tile.x + 1) * COMPARE_TILE / grid.width);
        const t1 = 1 - tile.y * COMPARE_TILE / grid.height;
        const t0 = 1 - Math.min(1, (tile.y + 1) * COMPARE_TILE / grid.height);
        gl.uniform4f(uniforms.rect, u0, u1, t0, t1);
        gl.uniform2f(uniforms.fill, (u1 - u0) * grid.width / COMPARE_TILE, (t1 - t0) * grid.height / COMPARE_TILE);
        gl.bindTexture(gl.TEXTURE_2D, tile.tex);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }
}

function drawCompare() {
    const gl = compareGL;
    const cam = compareCam;
    if (!gl || !cam || !compareCanvas || gl.isContextLost()) return;
    compareDrawNo++;
    const w = compareCanvas.width;
    const h = compareCanvas.height;
    gl.useProgram(compareProgram);
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(compareUniforms.rot, Math.cos(cam.yaw), Math.sin(cam.yaw), Math.cos(cam.pitch), Math.sin(cam.pitch));
    const aspect = w / h;
    // Google's fov (URL y, _.lm) is the vertical field of view. Horizontal extent is
    // tan(fov/2) times the canvas aspect, which is also how far the view opens at min zoom.
    const tanV = Math.tan(cam.fov / 2);
    const tanHFull = tanV * aspect;
    const liveId = compareCur && compareCur.panoId;
    const paint = (entry, x, sw, tanH) => {
        if (!entry || entry.dead || entry.status !== 'ready' || sw <= 0) return;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(x, 0, sw, h);
        gl.viewport(0, 0, w, h);
        drawComparePano(entry, cam, tanH, tanV, h);
    };
    for (const side of ['left', 'right']) {
        const date = side === 'left' ? compareLeft : compareRight;
        const leftW = Math.round(w * (compareMode === 'split' ? 0.5 : compareRatio));
        const x = side === 'left' ? 0 : leftW;
        const sw = side === 'left' ? leftW : w - leftW;
        const native = date && liveId && date.panoId === liveId;
        if (native) continue;
        let entry = date && compareTex.get(date.panoId);
        if (entry && entry.status === 'ready' && !entry.dead) {
            if (!liveId || date.panoId !== liveId) compareHoldId = date.panoId;
        } else if (compareHoldId) {
            entry = compareTex.get(compareHoldId);
        } else {
            entry = null;
        }
        paint(entry, x, sw, tanHFull);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, w, h);
}

function compareSidesReady() {
    const cur = compareCur;
    if (!cur || !compareLeft || !compareRight || compareUrlId !== cur.panoId) return false;
    if (compareLeft.panoId !== cur.panoId && compareRight.panoId !== cur.panoId) return false;
    return [compareLeft, compareRight].every((date) => compareTex.get(date.panoId)?.status === 'ready');
}

function syncComparePose() {
    const pose = readStreetViewPose();
    if (!pose) return false;
    const key = pose.heading.toFixed(4) + '|' + pose.tilt.toFixed(4) + '|' + pose.fovDeg.toFixed(4);
    if (key !== comparePoseKey) {
        comparePoseKey = key;
        compareDirty = true;
    }
    compareCam = pose;
    return true;
}

// Keep our WebGL canvas off the live half so that side is the native canvas itself
// (arrows, motion, zero compositing lag). Only the historical half is overpainted.
function updateCompareClip() {
    if (!compareCanvas) return;
    const both = !!(compareLeft && compareRight);
    if (!both || compareExiting) {
        compareCanvas.style.clipPath = '';
        return;
    }
    const liveOnLeft = !!(compareLeft && compareCur && compareLeft.panoId === compareCur.panoId);
    if (compareMode === 'split') {
        compareCanvas.style.clipPath = liveOnLeft ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)';
        return;
    }
    const pct = Math.max(0, Math.min(100, compareRatio * 100));
    compareCanvas.style.clipPath = liveOnLeft
        ? `inset(0 0 0 ${pct}%)`
    : `inset(0 ${100 - pct}% 0 0)`;
}

function presentCompare() {
    if (!compareOn || !compareGL || compareGL.isContextLost()) return false;
    syncComparePose();
    if (!compareCam) return false;
    if (compareDirty) {
        compareDirty = false;
        drawCompare();
        updateCompareClip();
        return true;
    }
    return false;
}

// Run after the current rAF turn so we sample the camera Google just wrote.
// Same pose source as native is necessary but not sufficient — present order matters.
function queueComparePresent() {
    if (comparePresentQueued || !compareOn) return;
    comparePresentQueued = true;
    const run = () => {
        comparePresentQueued = false;
        try {
            compareDirty = true;
            presentCompare();
        } catch (e) {}
    };
    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
            if (typeof MessageChannel === 'function') {
                const ch = new MessageChannel();
                ch.port1.onmessage = run;
                ch.port2.postMessage(null);
            } else {
                setTimeout(run, 0);
            }
        });
    } else {
        setTimeout(run, 0);
    }
}

function stepCompareMaintenance(now) {
    compareTex.forEach(refreshCompareEntry);
    followCompareCurrent(now);
    const ready = compareSidesReady();
    if (ready !== compareShown) {
        compareShown = ready;
        compareDirty = true;
        compareHudKey = '';
    }
    if (compareCanvas && compareCanvas.style.visibility !== 'visible') compareCanvas.style.visibility = 'visible';
    if (uploadCompareTiles()) compareDirty = true;
    pumpCompareQueue();
}

function compareFrame(now) {
    compareRaf = 0;
    try {
        if (!compareOn) return;
        if (ensureCompareLayers(false)) {
            now = now || performance.now();
            // Maintenance first; actual present is deferred so it lands after Google's
            // own rAF camera write whenever possible.
            stepCompareMaintenance(now);
            queueComparePresent();
            if (now - compareUiAt > 200) {
                compareUiAt = now;
                placeCompareHudBox();
                ensureCompareLayers(true);
                if (!streetViewCtl || !getStreetViewPov(streetViewCtl)) {
                    streetViewDeepTried = false;
                    findStreetView();
                }
                syncTimelineSheet();
                markTimelinePicks();
                renderCompareHud();
                layoutCompareTabs();
                updateCompareClip();
            }
        }
    } catch (e) {}
    if (compareOn) compareRaf = requestAnimationFrame(compareFrame);
}

const STREETVIEW_CANVAS = '.D21QYe canvas, .UL7Qtf canvas';
const TIMELINE_DATE_BUTTON_SEL = 'button.aLPB6c';
const TIMELINE_MACHINE_CLICK = '[jsaction*="timemachineClick"]';
const COMPARE_CLOSE_ALT_HOST = '.Hk4XGb';

function streetViewOpen() {
    return !!(extractParams(location.href)?.panoId) || !!document.querySelector(STREETVIEW_CANVAS);
}

function hideComparePageChrome() {
    if (compareChromeStyle) return;
    compareChromeStyle = GM_addStyle(`
.tGgADf,
.C5SiJf,
.Owrmqf,
#omnibox-container {
display: none !important;
}
    `);
}

function showComparePageChrome() {
    if (!compareChromeStyle) return;
    compareChromeStyle.remove();
    compareChromeStyle = null;
}

let streetViewCtl = null;
let streetViewCtor = null;
let streetViewHooked = false;
let streetViewLastPose = null;
let streetViewDeepTried = false;
let streetViewFlowClass = null;
let streetViewFlowMgr = null;
let streetViewFlowMgrView = null;
let compareSession = false;
let compareLifecycleBound = false;
let compareUnloadAfterStop = false;
let compareTimelineMissAt = 0;
let comparePresentQueued = false;

function pageWindow() {
    return typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
}

function pageRoot() {
    const root = pageWindow()._;
    return root && typeof root === 'object' ? root : null;
}

function isStreetViewLive(view) {
    if (!view || !view.camera || typeof view.camera.get !== 'function') return false;
    try {
        const cam = view.camera.get();
        if (!cam) return false;
        if (cameraTuple(cam)) return true;
        const root = pageRoot();
        if (root && typeof root.im === 'function') {
            const pov = root.im(cam);
            return !!(pov && typeof pov.od === 'function');
        }
        return false;
    } catch (e) {
        return false;
    }
}

function acceptStreetView(view) {
    if (!view || !view.camera || typeof view.camera.get !== 'function') return false;
    const root = pageRoot();
    try {
        const cam = view.camera.get();
        if (!cam) return false;
        if (root && typeof root.im === 'function') {
            const pov = root.im(cam);
            if (!pov || typeof pov.od !== 'function') return false;
        } else if (!cameraTuple(cam)) {
            return false;
        }
    } catch (e) {
        return false;
    }
    streetViewCtl = view;
    return true;
}

function isWalkable(value, allowPageWindow) {
    if (!value || (typeof value !== 'object' && typeof value !== 'function')) return false;
    try {
        if (Object.prototype.toString.call(value) === '[object Window]') {
            return !!allowPageWindow && value === pageWindow();
        }
        return typeof value.nodeType !== 'number';
    } catch (e) {
        return false;
    }
}

function poseMatchScore(pose, params) {
    if (!pose) return -1;
    if (!params || params.h == null || params.t == null) return 0;
    const dh = Math.abs(pose.heading - Number(params.h));
    const dt = Math.abs(pose.tilt - Number(params.t));
    const df = params.y == null ? 0 : Math.abs(pose.fovDeg - Number(params.y));
    return -(dh + dt + df);
}

// One-shot deep walk. The live viewer is rarely a direct window._ value; io() may
// already have fired before we hook, so this recovers it without scanning every frame.
function findStreetViewDeep() {
    if (streetViewDeepTried) return null;
    streetViewDeepTried = true;
    const page = pageWindow();
    const seen = new Set();
    const queue = [];
    if (page._) queue.push(page._);
    let scanned = 0;
    while (queue.length && scanned < 5000) {
        const obj = queue.pop();
        if (!isWalkable(obj, true) || seen.has(obj)) continue;
        seen.add(obj);
        scanned++;
        if (acceptStreetView(obj)) return streetViewCtl;
        let keys;
        try { keys = Object.keys(obj); } catch (e) { continue; }
        const limit = Math.min(keys.length, 250);
        for (let i = 0; i < limit; i++) {
            let value;
            try { value = obj[keys[i]]; } catch (e) { continue; }
            if (isWalkable(value, false) && !seen.has(value)) queue.push(value);
        }
    }
    return null;
}

// Capture the viewer class once via io(), then resolve the live instance from window._
// by constructor identity. Deep walk runs at most once per Street View session.
function findStreetView() {
    if (streetViewCtl && isStreetViewLive(streetViewCtl) && getStreetViewPov(streetViewCtl)) return streetViewCtl;
    streetViewCtl = null;
    const root = pageRoot();
    if (!root) return null;
    if (!streetViewCtor) hookStreetView();
    const keys = Object.keys(root);
    const candidates = [];
    const consider = (value) => {
        if (!value || (typeof value !== 'object' && typeof value !== 'function')) return;
        try {
            if (streetViewCtor && value.constructor !== streetViewCtor) return;
        } catch (e) {
            return;
        }
        if (!acceptStreetView(value)) return;
        if (!getStreetViewPov(value)) return;
        candidates.push(value);
    };
    if (streetViewCtor) {
        for (let i = 0; i < keys.length; i++) {
            let value;
            try { value = root[keys[i]]; } catch (e) { continue; }
            consider(value);
        }
    }
    if (!candidates.length) {
        for (let i = 0; i < keys.length; i++) {
            let value;
            try { value = root[keys[i]]; } catch (e) { continue; }
            if (acceptStreetView(value) && getStreetViewPov(value)) candidates.push(value);
        }
    }
    if (candidates.length) {
        const params = extractParams(location.href);
        candidates.sort((a, b) => poseMatchScore(getStreetViewPov(b), params) - poseMatchScore(getStreetViewPov(a), params));
        streetViewCtl = candidates[0];
        return streetViewCtl;
    }
    return findStreetViewDeep();
}

function hookStreetView() {
    if (streetViewHooked && streetViewCtor) return true;
    const root = pageRoot();
    if (!root) return false;
    for (const key of Object.keys(root)) {
        const Ctor = root[key];
        const io = Ctor && Ctor.prototype && Ctor.prototype.io;
        if (typeof io !== 'function') continue;
        if (io.__svt) {
            streetViewCtor = Ctor;
            streetViewHooked = true;
            return true;
        }
        let src;
        try { src = Function.prototype.toString.call(io); } catch (e) { continue; }
        if (!src.includes('this.camera') || !src.includes('.notify')) continue;
        const wrapped = function (cam, flow) {
            streetViewCtor = Ctor;
            acceptStreetView(this);
            const result = io.apply(this, arguments);
            if (compareOn) queueComparePresent();
            return result;
        };
        wrapped.__svt = true;
        Ctor.prototype.io = wrapped;
        streetViewCtor = Ctor;
        streetViewHooked = true;
        return true;
    }
    return false;
}

function timelineSheetOpen() {
    return !!document.querySelector(TIMELINE_DATE_BUTTON_SEL);
}

function activateCompareSession() {
    if (!timelineSheetOpen()) return false;
    hookStreetView();
    streetViewDeepTried = false;
    if (!streetViewCtl) findStreetView();
    compareSession = true;
    mountCompareButton();
    return true;
}

function teardownCompareSession() {
    if (compareOn || compareExiting) {
        compareExiting = false;
        if (compareRaf) {
            cancelAnimationFrame(compareRaf);
            compareRaf = 0;
        }
        finishStopCompare();
    }
    compareSession = false;
    streetViewLastPose = null;
    streetViewCtl = null;
    streetViewDeepTried = false;
    streetViewFlowMgr = null;
    streetViewFlowMgrView = null;
    document.getElementById('svt-compare-btn')?.remove();
    document.getElementById('svt-sheet-btn')?.remove();
}

function waitForTimelineThenActivate() {
    if (timelineSheetOpen()) {
        activateCompareSession();
        return;
    }
    const started = performance.now();
    const tick = () => {
        if (timelineSheetOpen()) {
            activateCompareSession();
            return;
        }
        if (performance.now() - started > 8000) return;
        requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}

function syncCompareSession() {
    if (typeof coreServiceOn === 'function' && !coreServiceOn('CORE_COMPARE')) {
        if (compareOn || compareSession) teardownCompareSession();
        return;
    }
    // Timeline thumbs remount when walking between panos. Never tear down an active
    // compare just because button.aLPB6c briefly disappears.
    if (timelineSheetOpen()) {
        compareTimelineMissAt = 0;
        if (!compareSession) activateCompareSession();
        else mountCompareButton();
        return;
    }
    if (compareOn || compareExiting) {
        compareTimelineMissAt = 0;
        return;
    }
    if (!compareSession && !document.getElementById('svt-compare-btn')) {
        compareTimelineMissAt = 0;
        return;
    }
    const now = performance.now();
    if (!compareTimelineMissAt) compareTimelineMissAt = now;
    if (now - compareTimelineMissAt < 1200) return;
    if (streetViewOpen()) {
        // Still in Street View without the date strip — drop the idle compare tab only.
        compareSession = false;
        document.getElementById('svt-compare-btn')?.remove();
        document.getElementById('svt-sheet-btn')?.remove();
        return;
    }
    teardownCompareSession();
}

function onCompareLifecycleClick(e) {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest(TIMELINE_MACHINE_CLICK)) {
        waitForTimelineThenActivate();
        return;
    }
    if (t.closest(COMPARE_CHROME_BAR + ' ' + COMPARE_CLOSE_BTN) || t.closest(COMPARE_CLOSE_ALT_HOST + ' ' + COMPARE_CLOSE_BTN)) {
        teardownCompareSession();
    }
}

function bindCompareLifecycle() {
    if (compareLifecycleBound) return;
    compareLifecycleBound = true;
    document.addEventListener('click', onCompareLifecycleClick, true);
    syncCompareSession();
}

// moveTo() wants a real "flow" (Google's telemetry/lifecycle object). Its class is the
// one whose source mentions "beforedone"; its manager is the object with start(a, b, flow).
function findStreetViewFlowClass() {
    if (streetViewFlowClass) return streetViewFlowClass;
    const root = pageRoot();
    if (!root) return null;
    for (const key of Object.keys(root)) {
        let fn;
        try { fn = root[key]; } catch (e) { continue; }
        if (typeof fn !== 'function' || !fn.prototype) continue;
        const proto = fn.prototype;
        if (typeof proto.isActive !== 'function' || typeof proto.tick !== 'function' || typeof proto.H !== 'function') continue;
        try {
            if (!/beforedone/.test(Function.prototype.toString.call(fn))) continue;
        } catch (e) {
            continue;
        }
        streetViewFlowClass = fn;
        return fn;
    }
    return null;
}

function findStreetViewFlowManager(view) {
    if (streetViewFlowMgr && streetViewFlowMgrView === view) return streetViewFlowMgr;
    const seen = new Set();
    const queue = [view];
    let scanned = 0;
    while (queue.length && scanned < 6000) {
        const obj = queue.shift();
        if (!isWalkable(obj, false) || seen.has(obj)) continue;
        seen.add(obj);
        scanned++;
        try {
            if (obj !== view && typeof obj.start === 'function' && typeof obj.isActive === 'function' && obj.isActive.length >= 1 && !('tick' in obj)) {
                streetViewFlowMgr = obj;
                streetViewFlowMgrView = view;
                return obj;
            }
        } catch (e) {}
        let keys;
        try { keys = Object.keys(obj); } catch (e) { continue; }
        const limit = Math.min(keys.length, 200);
        for (let i = 0; i < limit; i++) {
            let value;
            try { value = obj[keys[i]]; } catch (e) { continue; }
            if (isWalkable(value, false) && !seen.has(value)) queue.push(value);
        }
    }
    return null;
}

// Walk to another panorama exactly the way Google's own timeline and arrows do:
// view.moveTo(camera, content, transition, flow). The camera is rebuilt from the live
// pose so heading, tilt and zoom carry over untouched.
function streetViewMoveTo(info) {
    const view = findStreetView();
    const Flow = findStreetViewFlowClass();
    const mgr = view && findStreetViewFlowManager(view);
    const pose = readStreetViewPose();
    if (!view || !Flow || !mgr || !pose || typeof view.moveTo !== 'function' || !info || typeof info.lat !== 'number' || !info.raw || !info.raw.place) return false;
    try {
        const cam = view.camera.get();
        const content = view.content.get();
        if (!cam || !content) return false;
        const size = [Math.max(1, Math.round(compareCanvas?.clientWidth || window.innerWidth)), Math.max(1, Math.round(compareCanvas?.clientHeight || window.innerHeight))];
        const aim = () => [[3, info.lng, info.lat], [pose.heading, pose.tilt], size.slice(), pose.fovDeg];
        const place = info.raw.place;
        const stamp = info.raw.stamp;
        const inner = [
            null,
            [info.type === 10 ? 10 : 2, info.panoId],
            null,
            [null, null, info.raw.name ? [info.raw.name] : null],
            null,
            [[[1], [place[0], place[1], place[2]]]],
            [null, null, null, null, null, null, null, stamp || null],
        ];
        const entry = new Array(22).fill(null);
        entry[0] = info.panoId;
        entry[1] = 0;
        entry[8] = aim();
        entry[21] = inner;
        const target = new content.constructor([1, null, null, null, entry]);
        const camera = new cam.constructor(aim());
        const flow = new Flow(mgr, 'pane.svt');
        try { flow.H('show_pano', 'show_pano'); } catch (e) {}
        return view.moveTo(camera, target, null, flow) !== false;
    } catch (e) {
        console.warn('Street View move failed', e);
        return false;
    }
}

function startCompare() {
    if (!activateCompareSession()) {
        showToast('Open See more dates first', 1600);
        return;
    }
    hookStreetView();
    if (!streetViewCtl) findStreetView();
    streetViewLastPose = null;
    compareExiting = false;
    compareOn = true;
    compareRev++;
    compareMode = 'overlap';
    compareRatio = 0.5;
    compareCur = null;
    compareOther = null;
    compareTarget = null;
    compareResolving = '';
    compareFailed = {id: '', at: 0};
    compareNoOther = false;
    compareFollowAt = 0;
    compareUrlId = '';
    compareShown = false;
    comparePoseKey = '';
    compareDateMenu = '';
    compareHoldId = '';
    compareSideRev = 0;
    compareLeft = null;
    compareRight = null;
    compareHudKey = '';
    disposeAllCompareEntries();
    compareCam = null;
    compareDirty = true;
    syncCompareButton();
    document.addEventListener('pointerdown', onTimelinePointer, true);
    document.addEventListener('click', onTimelinePointer, true);
    if (!ensureCompareLayers()) {
        compareOn = false;
        document.removeEventListener('pointerdown', onTimelinePointer, true);
        document.removeEventListener('click', onTimelinePointer, true);
        syncCompareButton();
        showComparePageChrome();
        showToast('This browser cannot show the comparison', 1600);
        return;
    }
    hideComparePageChrome();
    mountCompareButton();
    renderCompareHud();
    markTimelinePicks();
    if (!compareRaf) compareRaf = requestAnimationFrame(compareFrame);
}

function stopCompare() {
    if (!compareOn || compareExiting) return;
    compareExiting = true;
    const liveOnLeft = compareLeft && compareCur && compareLeft.panoId === compareCur.panoId;
    const target = liveOnLeft ? 1 : 0;
    const start = compareMode === 'split' ? 0.5 : compareRatio;
    const began = performance.now();
    compareMode = 'overlap';
    compareHud?.classList.add('is-leaving');
    compareHudKey = '';
    const slide = (now) => {
        if (!compareExiting) return;
        const t = Math.min(1, (now - began) / 280);
        const eased = 1 - (1 - t) ** 3;
        compareRatio = start + (target - start) * eased;
        compareDirty = true;
        placeCompareChrome();
        if (t < 1) requestAnimationFrame(slide);
        else finishStopCompare();
    };
    requestAnimationFrame(slide);
}

function finishStopCompare() {
    // Nothing to hand back: the camera was Google's all along, so leaving compare mode
    // only removes our layers.
    compareOn = false;
    compareExiting = false;
    compareRev++;
    compareCur = null;
    compareOther = null;
    compareTarget = null;
    compareResolving = '';
    compareNoOther = false;
    compareShown = false;
    compareLeft = null;
    compareRight = null;
    compareSheetCollapsed = false;
    syncTimelineSheet();
    document.getElementById('svt-sheet-btn')?.remove();
    layoutCompareTabs();
    if (compareRaf) cancelAnimationFrame(compareRaf);
    compareRaf = 0;
    document.removeEventListener('pointerdown', onTimelinePointer, true);
    document.removeEventListener('click', onTimelinePointer, true);
    document.querySelectorAll(TIMELINE_DATE_BUTTON_SEL + '.svt-pick-left, ' + TIMELINE_DATE_BUTTON_SEL + '.svt-pick-right').forEach((btn) => {
        btn.classList.remove('svt-pick-left', 'svt-pick-right');
    });
    disposeAllCompareEntries();
    compareObserver?.disconnect();
    compareObserver = null;
    compareCam = null;
    compareCanvas?.remove();
    compareHud?.remove();
    compareCanvas = null;
    compareHud = null;
    compareGL = null;
    compareProgram = null;
    compareMeshes = null;
    compareUniforms = null;
    showComparePageChrome();
    syncCompareButton();
    if (compareUnloadAfterStop) {
        compareUnloadAfterStop = false;
        compareSession = false;
        streetViewLastPose = null;
        streetViewCtl = null;
        streetViewFlowMgr = null;
        streetViewFlowMgrView = null;
        document.getElementById('svt-compare-btn')?.remove();
        document.getElementById('svt-sheet-btn')?.remove();
    }
}

function toggleCompare() {
    if (compareOn || compareExiting) {
        if (compareExiting) return;
        compareUnloadAfterStop = true;
        stopCompare();
        return;
    }
    const params = extractParams(location.href);
    if (!params || !params.panoId) {
        showToast('Open Street View first', 1400);
        return;
    }
    if (!timelineButtons().length) {
        showToast('Open See more dates first', 1600);
        return;
    }
    startCompare();
}

const SCENE_FOOTER = "[role='contentinfo']";
const SCENE_NAV = "[role='navigation']";
const TITLECARD_ATTRIBUTION = '[jsaction^="titlecard.attributionClick"]';

function onPageLoad() {
    if (pageLoaded) return;
    pageLoaded = true;
    bindCompareLifecycle();
    if (typeof coreServiceOn !== 'function' || coreServiceOn('CORE_MMA_PREFETCH')) prefetchMmaMaps();

    waitForElement(SCENE_FOOTER, (sceneFooter) => {
        document.addEventListener("keydown", onKeyDown, true);

        if (sceneFooterObserver) {
            sceneFooterObserver.disconnect();
        }

        sceneFooterObserver = new MutationObserver(() => {
            const navigationDiv = document.querySelector(SCENE_NAV);

            if (navigationDiv) {
                addCustomButton();
                addUploadButtonToPage();
                addNoteButtonToPage();
                addSettingsButtonToPage();
                if (coreServiceOn('CORE_COMPARE')) syncCompareSession();
            } else {
                document.getElementById('mwstmm-main')?.remove();
                document.getElementById('note-btn')?.remove();
                document.getElementById('settings-btn')?.remove();
                // Footer/nav flickers during pano walks — keep compare if Street View remains.
                if (!streetViewOpen() && !compareOn && !compareExiting) teardownCompareSession();
            }
        });

        sceneFooterObserver.observe(sceneFooter, {
            childList: true,
            subtree: true,
            attributes: true,
        });
    });
}

if (!pageLoaded) {
    applyStreetViewChromeVisibility();
    if (document.readyState === 'complete') {
        onPageLoad();
    } else {
        window.addEventListener('load', onPageLoad);
    }
    setInterval(async () => {
        try {
            if (document.body) {
                if (coreServiceOn('CORE_COVERAGE_FILTER') && (!coveragePzbHookInstalled || !coverageLayerSpecHookInstalled)) tryInstallCoverageLayerFilterHook();
                if (coreServiceOn('CORE_COVERAGE_STYLE') || coreServiceOn('CORE_COVERAGE_FILTER')) installCoverageStyleWorkerHook();
                if (coreServiceOn('CORE_MINIMAP_COVERAGE')) {
                    installMinimapCoverageTileHook();
                    refreshMinimapCoverageTiles();
                }
                syncCoverageBarVisibility();
                applyStreetViewChromeVisibility();
                applyPegmanStyle();
                if (coreServiceOn('CORE_MINIMAP_MEASURE')) syncMinimapMeasureLifecycle();
            }
            if (coreServiceOn('CORE_COMPARE')) syncCompareSession();
            const result = extractParams(window.location.href);
            if (result && result.panoId) {
                if(!document.getElementById('note-btn')) return;
                if( currentPano !== result.panoId){
                    currentPano = result.panoId;
                    panoType = panoMapsFrontend(result.panoId);
                    const provider = document.querySelector(TITLECARD_ATTRIBUTION)?.href;
                    if (provider && !isThirdPartyPanoid(result.panoId)) {
                        panoType = provider.slice(29).startsWith('v') ? 2 : 10;
                    }
                    await getLOCATION(result);
                    if(LOCATION && LOCATION)updateAltitudeNGeneration();
                    if (LOCATION && coreServiceOn('CORE_REALTIME_EXACT_TIME')) fetchExactCaptureTime();
                    if (LOCATION) recordStreetViewVisit(LOCATION);
                    else if (result.panoId) recordStreetViewVisit({ panoId: result.panoId, type: panoType });
                    if (compareOn) markTimelinePicks();
                }
                else {
                    if(currentPano && LOCATION){
                        if(result.h)LOCATION.heading=result.h;
                        if(result.t)LOCATION.pitch=parseInt(result.t)-90;
                        if(result.y)LOCATION.zoom = Math.log2(180 / result.y);
                        touchStreetViewVisit(LOCATION);
                    }
                }
            } else if (!streetViewOpen() && (compareSession || compareOn) && !compareExiting) {
                teardownCompareSession();
            }
        } catch (e) {}
    }, 200);
}

const focus_canvas = document.createElement("canvas");
focus_canvas.style.zIndex=0
focus_canvas.style.position = "fixed";
focus_canvas.style.top = "0";
focus_canvas.style.left = "0";
focus_canvas.style.width = "100vw";
focus_canvas.style.height = "100vh";
focus_canvas.style.pointerEvents = "none";

focus_canvas.width = window.innerWidth;
focus_canvas.height = window.innerHeight;
const ctx = focus_canvas.getContext("2d");

drawSegmentedLine(ctx, 0, 0, focus_canvas.width, focus_canvas.height,0.8);
drawSegmentedLine(ctx, focus_canvas.width, 0, 0, focus_canvas.height,0.8);

let onKeyDown = async (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
        return;
    }
    if (document.getElementById('svt-settings')?.__svtBindCapture) return;
    if (e.key === 'Escape' && (compareOn || compareExiting)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        compareUnloadAfterStop = true;
        if (!compareExiting) stopCompare();
        return;
    }
    const binds = mergeKeybinds(CONFIG.KEYBINDS);
    if (matchKeybind(e, binds.toggleSettings)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (document.getElementById('svt-settings')) closeSettingsPanel();
        else showSettingsPopup();
        return;
    }
    if (matchKeybind(e, binds.openMma)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        clickedMapButton();
        return;
    }
    if (matchKeybind(e, binds.exactTime)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        fetchExactCaptureTime();
        return;
    }
    if (matchKeybind(e, binds.importPrevious)) {
        if(!previousMapId) return
        e.stopImmediatePropagation();
        importLocations(previousMapId, [{
            id: -1,
            location: {lat: LOCATION.lat, lng: LOCATION.lng},
            panoId: LOCATION.panoId ?? null,
            heading: LOCATION.heading ?? 0,
            pitch: LOCATION.pitch ?? 0,
            zoom: 0, //LOCATION.zoom ?? 0,
            tags: LOCATION.tags,
            flags: LOCATION.panoId ? 1 : 0
        }]);
        showToast('Import Succeeded ✔️');
    }

    if (matchKeybind(e, binds.focusGuide)){
        if (!onFocus){
            onFocus=true
            document.body.appendChild(focus_canvas)
        }
        else{
            onFocus=false
            document.body.removeChild(focus_canvas)
        }
    }

    if (matchKeybind(e, binds.hideUi)) {
        e.stopImmediatePropagation();
        if (!e.repeat) toggleElementHidden()
    }

    if (matchKeybind(e, binds.copyLink)) {
        e.stopImmediatePropagation();
        const currentLink=await getShortUrl()
        if(!currentLink) return
        GM_setClipboard(currentLink, 'text');
        showToast('Copy Succeeded ✔️');
    }

    if (matchKeybind(e, binds.updateReport)) {
        e.stopImmediatePropagation();
        await generateUpdateReportText()
    }

    if (matchKeybind(e, binds.copyMeta)) {
        e.stopImmediatePropagation();
        await copyStreetViewMetadata();
    }

    if (matchKeybind(e, binds.bookmarkLocation)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.repeat) return;
        try {
            const result = bookmarkCurrentStreetView(LOCATION);
            if (!result.ok) showToast('Bookmark Failed ❌');
            else showToast(result.already ? 'Already Bookmarked ✔️' : 'Bookmark Succeeded ✔️');
        } catch (err) {
            showToast('Bookmark Failed ❌');
        }
    }

    if (matchKeybind(e, binds.toggleMinimapSplit)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) toggleMinimapSplit();
    }

}

GM_addStyle(`
.svt-modal {
	position: fixed;
	inset: 0;
	z-index: 99999;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
}

.svt-modal .dim {
	position: fixed;
	inset: 0;
	z-index: 0;
	background: rgba(0,0,0,0.75);
}

.svt-modal .text {
	position: relative;
	z-index: 1;
}

.svt-modal .inner {
	box-sizing: border-box;
	position: relative;
	z-index: 1;
	background: #fff;
	padding: 20px;
	margin: 20px;
	width: calc(100% - 40px);
	max-width: 500px;
	overflow: auto;
	color: #000;
	flex: 0 1 auto;
}

#mwstmm-loader {
	color: #fff;
	font-weight: bold;
}
.mwstmm-settings {
	position: absolute;
	top: 1rem;
	left: 1rem;
	z-index: 9;
	display: flex;
	flex-direction: column;
	gap: 5px;
	align-items: flex-start;
}
.svt-icon-glyph {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 22px;
	height: 22px;
	color: currentColor;
	pointer-events: none;
	flex-shrink: 0;
}
.svt-icon-glyph svg {
	display: block;
	width: 100%;
	height: 100%;
}
#note-btn.svt-map-float-btn,
#settings-btn.svt-map-float-btn,
#mwstmm-main.svt-map-float-btn {
	color: #fff;
	justify-content: center;
	align-items: center;
}
#mwstmm-main > .mwstmm-settings-option {
	position: absolute;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	border: 0;
	opacity: 0;
	pointer-events: none;
}
.svt-map-float-btn .svt-icon-glyph {
	width: 20px;
	height: 20px;
}
.svt-titlecard-icon-btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	color: #9aa0a6;
	transition: color 0.15s ease;
}
.svt-titlecard-icon-btn:hover {
	color: #fff;
}
#note-btn {
 	position: absolute;
width:40px;
height:40px;
	top: 0.85rem;
right: 7.2rem;
 	z-index: 9;
 	display: flex;
border: none;
border-radius: 50%;
background: #00000099;
 	flex-direction: column;
 	gap: 5px;
 	align-items: flex-start;
 }
#note-btn:hover{
cursor: pointer;
opacity:0.8;
}
#note-btn::after{
display:none;
content: attr(data-text);
position:absolute;
top:120%;
left:50%;
transform: translateX(-50%);
background-color: rgba(0, 0, 0, 1);
color: #fff;
padding: 5px;
border-radius: 5px;
font-weight:normal;
font-size: 11px;
line-height: 1;
height: auto;
white-space: nowrap;
transition: opacity 0.5s ease;
}
#note-btn:hover::after {
opacity: 1;
display: block;
}
#settings-btn {
 	position: absolute;
width:40px;
height:40px;
	top: 0.85rem;
right: 7.2rem;
 	z-index: 9;
 	display: flex;
border: none;
border-radius: 50%;
background: #00000099;
 	flex-direction: column;
 	gap: 5px;
 	align-items: flex-start;
 }
#settings-btn:hover{
cursor: pointer;
opacity:0.8;
}
#settings-btn::after{
display:none;
content: attr(data-text);
position:absolute;
top:120%;
left:50%;
transform: translateX(-50%);
background-color: rgba(0, 0, 0, 1);
color: #fff;
padding: 5px;
border-radius: 5px;
font-weight:normal;
font-size: 11px;
line-height: 1;
height: auto;
white-space: nowrap;
transition: opacity 0.5s ease;
}
#settings-btn:hover::after {
opacity: 1;
display: block;
}
#coordinate-altitude-control {
display: flex;
left: 300px;
align-items: flex-end;
text-align: left;
padding: 0 0.3rem;
gap:0.15rem;
color: #fff !important;
font-size: 10px;
margin-bottom: 0;
background: #1f1f1f;
opacity:0.8;
box-shadow: 0 1px 4px -1px #0000004d;
}
#mwstmm-main {
 	position: absolute;
width:40px;
height:40px;
	top: 0.85rem;
right: 4rem;
 	z-index: 9;
 	display: flex;
border: none;
border-radius: 50%;
background: #00000099;
 	flex-direction: column;
 	gap: 5px;
 	align-items: flex-start;
}
#mwstmm-main:hover{
cursor: pointer;
opacity:0.8;
}
#mwstmm-main::after{
display:none;
content: attr(data-text);
position:absolute;
top:120%;
transform: translateX(-50%);
background-color: rgba(0, 0, 0, 1);
color: #fff;
padding: 5px;
border-radius: 5px;
font-weight:normal;
font-size: 11px;
line-height: 1;
height: auto;
white-space: nowrap;
transition: opacity 0.5s ease;
}
#mwstmm-main:hover::after {
opacity: 1;
display: block;
}
.mwstmm-settings.extra-pad {
	top: 2.5rem;
}
.mwstmm-title {
	font-size: 15px;
	font-weight: bold;
	text-shadow: rgb(204, 48, 46) 2px 0px 0px, rgb(204, 48, 46) 1.75517px 0.958851px 0px, rgb(204, 48, 46) 1.0806px 1.68294px 0px, rgb(204, 48, 46) 0.141474px 1.99499px 0px, rgb(204, 48, 46) -0.832294px 1.81859px 0px, rgb(204, 48, 46) -1.60229px 1.19694px 0px, rgb(204, 48, 46) -1.97998px 0.28224px 0px, rgb(204, 48, 46) -1.87291px -0.701566px 0px, rgb(204, 48, 46) -1.30729px -1.5136px 0px, rgb(204, 48, 46) -0.421592px -1.95506px 0px, rgb(204, 48, 46) 0.567324px -1.91785px 0px, rgb(204, 48, 46) 1.41734px -1.41108px 0px, rgb(204, 48, 46) 1.92034px -0.558831px 0px;
	position: relative;
	z-index: 1;
}
.mwstmm-subtitle {
	font-size: 12px;
	background: rgba(204, 48, 46, 0.4);
	padding: 3px 5px;
	border-radius: 5px;
	position: relative;
	z-index: 0;
	top: -8px;
	text-shadow: 0 1px 2px rgba(0,0,0,0.5);
}
.mwstmm-subtitle a:hover {
	text-decoration: underline;
}
.mwstmm-settings-option {
	background: var(--ds-color-purple-100);
	padding: 6px 10px;
	border-radius: 5px;
	font-size: 12px;
	cursor: pointer;
	opacity: 0.75;
	transition: opacity 0.2s;
	pointer-events: auto;
}
.mwstmm-settings-option:hover {
	opacity: 1;
}
#svt-map-list h3 {
	margin-bottom: 10px;
}
#svt-map-list .tag-input {
	display: block;
	width: 100%;
	font: inherit;
border:1px solid #ccc;
}
#svt-map-list .maps {
	max-height: 200px;
	overflow-x: hidden;
	overflow-y: auto;
	font-size: 15px;
}
#svt-map-list .map {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 20px;
	padding: 8px;
	transition: background 0.2s;
}
#svt-map-list .map:nth-child(2n) {
	background: #f0f0f0;
}
#svt-map-list .map-buttons:not(.is-added) .map-added {
	display: none !important;
}
#svt-map-list .map-buttons.is-added .map-add {
	display: none !important;
}
#svt-map-list .map-add {
	background: green;
	color: #fff;
	padding: 3px 6px;
	border-radius: 5px;
	font-size: 13px;
	font-weight: bold;
	cursor: pointer;
}
#svt-map-list .map-added {
	background: green;
	color: #fff;
	padding: 3px 6px;
	border-radius: 5px;
	font-size: 13px;
	font-weight: bold;
}
div[class^="result-list_listItemWrapper__"] {
	position: relative;
}
div[class^="result-list_listItemWrapper__"] .mwstmm-settings-option {
	margin-left: auto;
	line-height: 1;
	align-self: center;
}
.tag-buttons {
margin-top: 10px;
}
.tag-button {
margin: 5px 5px 0 0;
padding: 4px 10px;
border: 1px solid #ccc;
background: #f0f0f0;
border-radius: 4px;
cursor: pointer;
transition: 0.2s;
	font-size: 16px;
	font-weight: bold;
}
.tag-button:hover {
background: #e0e0e0;
}
.tag-button.active {
background-color: green;
color: white;
border-color: green;
}
#svt-compare-btn.zmX2Df {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 27px;
  margin: 0 4px 0 0;
  padding: 0;
  color: #fff;
  cursor: pointer;
}
#svt-compare-btn.zmX2Df[aria-pressed="true"] {
  background: #fff;
  color: #202124;
}
#svt-compare-view {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
  background: transparent;
  user-select: none;
  -webkit-user-select: none;
}
#svt-compare-hud {
  position: fixed;
  z-index: 1000000;
  pointer-events: none;
  font-family: Roboto, Arial, sans-serif;
  color: #fff;
}
#svt-compare-hud .svt-top {
  position: absolute;
  left: 0;
  right: 0;
  top: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  box-sizing: border-box;
}
#svt-compare-hud .svt-address {
  max-width: calc(50% - 90px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0,0,0,.85), 0 0 8px rgba(0,0,0,.45);
}
#svt-compare-hud .svt-modes {
  pointer-events: auto;
  position: absolute;
  left: 50%;
  top: 0;
  transform: translateX(-50%);
  display: flex;
  height: 38px;
  padding: 2px;
  border-radius: 19px;
  background: rgba(0,0,0,.6);
  box-sizing: border-box;
}
#svt-compare-hud .svt-modes button {
  border: 0;
  background: transparent;
  color: #fff;
  height: 34px;
  min-width: 58px;
  padding: 0 14px;
  border-radius: 17px;
  font-size: 14px;
  cursor: pointer;
}
#svt-compare-hud .svt-modes button.on {
  background: #fff;
  color: #1a73e8;
  font-weight: 600;
}
#svt-compare-hud .svt-dates {
  position: absolute;
  left: 0;
  right: 0;
  top: 58px;
  display: flex;
  height: 40px;
}
#svt-compare-hud.is-leaving .svt-top,
#svt-compare-hud.is-leaving .svt-dates,
#svt-compare-hud.is-leaving .svt-status {
  opacity: 0;
  transition: opacity .22s ease;
}
#svt-compare-hud .svt-side {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-width: 0;
}
#svt-compare-hud .svt-date {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  max-width: calc(100% - 28px);
  height: 36px;
  margin: 0;
  padding: 0 10px 0 14px;
  border: 0;
  border-radius: 8px;
  background: rgba(0,0,0,.55);
  color: #fff;
  font-size: 14px;
  line-height: 36px;
  cursor: pointer;
}
#svt-compare-hud .svt-date span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
#svt-compare-hud .svt-date svg {
  width: 16px;
  height: 16px;
  flex: none;
}
#svt-compare-hud .svt-side.is-open .svt-date svg {
  transform: rotate(180deg);
}
#svt-compare-hud .svt-date:disabled {
  cursor: default;
  padding-right: 14px;
}
#svt-compare-hud .svt-side.is-empty .svt-date {
  opacity: .85;
}
#svt-compare-hud .svt-date-menu {
  pointer-events: auto;
  position: absolute;
  top: 42px;
  left: 50%;
  transform: translateX(-50%);
  min-width: 168px;
  max-height: 280px;
  margin: 0;
  padding: 6px;
  overflow: auto;
  list-style: none;
  border-radius: 10px;
  background: rgba(32,33,36,.94);
  box-shadow: 0 8px 24px rgba(0,0,0,.35);
  z-index: 3;
}
#svt-compare-hud .svt-date-menu button {
  pointer-events: auto;
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 32px;
  margin: 0;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #fff;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
#svt-compare-hud .svt-date-menu button.on,
#svt-compare-hud .svt-date-menu button:hover {
  background: rgba(255,255,255,.14);
}
#svt-compare-hud .svt-date-menu i {
  font-style: normal;
  color: #9aa0a6;
  font-size: 12px;
}
button.aLPB6c.svt-pick-left,
button.aLPB6c.svt-pick-right {
  position: relative;
  box-shadow: inset 0 0 0 3px #1a73e8;
}
button.aLPB6c.svt-pick-right {
  box-shadow: inset 0 0 0 3px #f9ab00;
}
button.aLPB6c.svt-pick-left .e7mild,
button.aLPB6c.svt-pick-right .e7mild {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
button.aLPB6c.svt-pick-left .e7mild::after,
button.aLPB6c.svt-pick-right .e7mild::after {
  position: absolute;
  left: 6px;
  top: 6px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 9px;
  background: #1a73e8;
  color: #fff;
  font-size: 12px;
  line-height: 18px;
  text-align: center;
}
button.aLPB6c.svt-pick-left .e7mild::after { content: "L"; }
button.aLPB6c.svt-pick-right .e7mild::after { content: "R"; background: #e37400; }
#svt-compare-hud .svt-x {
  pointer-events: auto;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: rgba(32,33,36,.55);
  color: #fff;
  font-size: 22px;
  line-height: 36px;
  cursor: pointer;
}
#svt-slider {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 28px;
  transform: translateX(-50%);
  pointer-events: none;
  cursor: ew-resize;
  touch-action: none;
}
#svt-slider .svt-handle {
  pointer-events: auto;
}
#svt-slider::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 2px;
  transform: translateX(-50%);
  background: #fff;
  box-shadow: 0 0 4px rgba(0,0,0,.45);
}
#svt-slider .svt-handle {
  position: absolute;
  top: 42%;
  left: 50%;
  width: 36px;
  height: 36px;
  transform: translate(-50%, -50%);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 1px 6px rgba(0,0,0,.35);
}
#svt-slider .svt-handle::before,
#svt-slider .svt-handle::after {
  content: "";
  position: absolute;
  top: 13px;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
}
#svt-slider .svt-handle::before {
  left: 8px;
  border-right: 6px solid #5f6368;
}
#svt-slider .svt-handle::after {
  right: 8px;
  border-left: 6px solid #5f6368;
}
#svt-divider {
  display: none;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 2px;
  transform: translateX(-50%);
  background: rgba(255,255,255,.9);
  box-shadow: 0 0 4px rgba(0,0,0,.4);
  pointer-events: none;
}
#svt-compare-hud .svt-status {
  position: absolute;
  left: 50%;
  top: 92px;
  transform: translateX(-50%);
  font-size: 13px;
  text-shadow: 0 1px 2px rgba(0,0,0,.8);
  pointer-events: none;
}
#svt-cov-bar {
  position: fixed;
  transform: translateX(-50%);
  z-index: 10050;
  display: none;
  align-items: center;
  gap: 4px;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.24);
  font-family: "Google Sans", Roboto, Arial, sans-serif;
  font-size: 12px;
  user-select: none;
}
#svt-map-ctx {
  position: fixed;
  z-index: 10060;
  min-width: 220px;
  max-width: min(280px, calc(100vw - 16px));
  padding: 8px 0;
  border-radius: 4px;
  background: #fff;
  color: #202124;
  box-shadow: 0 2px 6px rgba(0,0,0,.3), 0 4px 24px rgba(0,0,0,.2);
  font-family: "Google Sans", Roboto, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.3;
  user-select: none;
}
#svt-map-ctx button {
  display: block;
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  padding: 10px 16px;
  color: #202124;
  font: inherit;
  cursor: pointer;
}
#svt-map-ctx button:hover {
  background: #f1f3f4;
}
#svt-map-ctx button[data-svt-ctx="copy"] {
  font-weight: 500;
  color: #1a73e8;
}
#svt-minimap-ruler {
  position: absolute;
  inset: 0;
  z-index: 10040;
  pointer-events: none;
  font-family: Roboto, Arial, sans-serif;
  overflow: visible;
  box-sizing: border-box;
}
#svt-minimap-ruler .svt-ruler-card {
  position: absolute;
  left: 50%;
  bottom: 5px;
  transform: translateX(-50%);
  z-index: 9;
  width: min(280px, calc(100% - 24px));
  pointer-events: auto;
  padding: 8px 10px 8px 10px;
  border-radius: 8px;
  background: #fff;
  color: #000;
  box-shadow: 0 1px 2px rgba(60, 64, 67, 0.3), 0 1px 3px 1px rgba(60, 64, 67, 0.15);
  line-height: 1.2;
  user-select: none;
}
#svt-minimap-ruler .svt-ruler-close {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #5f6368;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
#svt-minimap-ruler .svt-ruler-close:hover {
  background: #f1f3f4;
  color: #202124;
}
#svt-minimap-ruler .svt-ruler-title {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 500;
  color: #202124;
}
#svt-minimap-ruler .svt-ruler-hint {
  font-size: 13px;
  color: #5f6368;
}
#svt-minimap-ruler .svt-ruler-total {
  margin-top: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #202124;
}
#svt-minimap-ruler .svt-ruler-svg {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
#svt-minimap-ruler .svt-ruler-fill {
  fill: rgba(32, 33, 36, 0.12);
  stroke: none;
}
#svt-minimap-ruler .svt-ruler-line {
  fill: none;
  stroke: #202124;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
#svt-minimap-ruler .svt-ruler-vertex {
  fill: #fff;
  stroke: #202124;
  stroke-width: 2.5;
}
#svt-minimap-ruler .svt-ruler-vertex-start {
  stroke-width: 3;
}
#svt-minimap-ruler text {
  fill: #202124;
  font-size: 11px;
  font-weight: 600;
  paint-order: stroke;
  stroke: #fff;
  stroke-width: 3px;
  stroke-linejoin: round;
  pointer-events: none;
}
#svt-cov-bar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 10px;
  background: transparent;
  color: #3c4043;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
#svt-cov-bar button:hover {
  background: #e8f0fe;
  color: #1a73e8;
}
#svt-cov-bar button.is-active {
  background: #1a73e8;
  color: #ffffff;
}
#svt-cov-bar button[data-svt-style-btn].is-on,
#svt-cov-bar button[data-svt-pegman-btn].is-on {
  background: #fce8f3;
  color: #c2185b;
}
#svt-cov-bar button[data-svt-pegman-btn] {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px 2px 4px;
}
#svt-cov-bar .svt-pegman-thumb,
.svt-pegman-preview {
  display: inline-block;
  width: 22px;
  height: 24px;
  background-repeat: no-repeat;
  background-size: 22px 96px;
  background-position: 0 -25px;
  flex: 0 0 auto;
}
#svt-pegman-panel {
  --svt-cyan: #1a73e8;
  --svt-ink: #202124;
  --svt-muted: #5f6368;
  position: fixed;
  z-index: 10080;
  left: 50%;
  top: 40%;
  transform: translateX(-50%);
  width: min(420px, calc(100vw - 24px));
  font-family: "Google Sans", "Product Sans", Roboto, Arial, sans-serif;
  color: var(--svt-ink);
  color-scheme: light;
}
#svt-pegman-panel .svt-pegman-sheet {
  background: #fff;
  border: 1px solid #dadce0;
  border-radius: 16px;
  box-shadow: 0 16px 40px rgba(60, 64, 67, 0.28);
  overflow: hidden;
}
#svt-pegman-panel .svt-pegman-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  border-bottom: 1px solid #dadce0;
  font-size: 14px;
  cursor: grab;
  touch-action: none;
}
#svt-pegman-panel.is-dragging .svt-pegman-head { cursor: grabbing; }
#svt-pegman-panel .svt-pegman-head button {
  border: 0;
  background: transparent;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  color: var(--svt-muted);
}
#svt-pegman-panel .svt-pegman-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  padding: 12px;
  max-height: min(420px, calc(100vh - 160px));
  overflow: auto;
}
#svt-pegman-panel .svt-pegman-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  border: 1px solid #dadce0;
  border-radius: 10px;
  background: #f8f9fa;
  padding: 8px 4px;
  cursor: pointer;
  color: var(--svt-ink);
}
#svt-pegman-panel .svt-pegman-card:hover,
#svt-pegman-panel .svt-pegman-card.is-active {
  border-color: var(--svt-cyan);
  background: #e8f0fe;
}
#svt-pegman-panel .svt-pegman-preview {
  width: 29px;
  height: 30px;
  background-size: 28px 120px;
  background-position: 0 -31px;
}
#svt-pegman-panel .svt-pegman-name {
  font-size: 11px;
  color: var(--svt-muted);
}
#svt-cov-bar .svt-cov-sep {
  width: 1px;
  height: 16px;
  background: #dadce0;
  margin: 0 2px;
}
#svt-cov-panel,
#svt-settings .svt-set-covstyle {
  --svt-cyan: #1a73e8;
  --svt-ink: #202124;
  --svt-muted: #5f6368;
}
#svt-cov-panel {
  position: fixed;
  z-index: 10080;
  left: 50%;
  top: 28%;
  transform: translateX(-50%);
  width: min(460px, calc(100vw - 24px));
  font-family: "Google Sans", "Product Sans", Roboto, Arial, sans-serif;
  color: var(--svt-ink);
  color-scheme: light;
}
#svt-cov-panel .svt-cov-sheet {
  width: 100%;
  max-height: min(560px, calc(100vh - 96px));
  display: flex;
  flex-direction: column;
  background: #fff;
  color: var(--svt-ink);
  border: 1px solid #dadce0;
  border-radius: 16px;
  box-shadow: 0 16px 40px rgba(60, 64, 67, 0.28);
  overflow: hidden;
}
#svt-cov-panel .svt-cov-head,
#svt-cov-panel .svt-cov-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  flex: 0 0 auto;
}
#svt-cov-panel .svt-cov-head {
  justify-content: space-between;
  border-bottom: 1px solid #dadce0;
  cursor: grab;
  touch-action: none;
}
#svt-cov-panel.is-dragging .svt-cov-head { cursor: grabbing; }
#svt-cov-panel .svt-cov-head strong { font-size: 13px; }
#svt-cov-panel .svt-cov-head button {
  border: 0;
  background: transparent;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  color: var(--svt-muted);
  padding: 0 4px;
}
#svt-cov-panel .svt-cov-body,
#svt-settings .svt-set-covstyle {
  overflow: auto;
  padding: 8px 0 4px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#svt-cov-panel .svt-cov-body { padding: 10px 12px 6px; }
#svt-cov-panel .svt-cov-preset-row,
#svt-cov-panel .svt-cov-checks,
#svt-settings .svt-set-covstyle .svt-cov-preset-row,
#svt-settings .svt-set-covstyle .svt-cov-checks {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--svt-muted);
}
#svt-cov-panel select,
#svt-cov-panel input[type="number"],
#svt-settings .svt-set-covstyle select,
#svt-settings .svt-set-covstyle input[type="number"] {
  box-sizing: border-box;
  border: 1px solid #dadce0;
  border-radius: 6px;
  background: #fff;
  color: var(--svt-ink);
  font-size: 12px;
  padding: 3px 6px;
}
#svt-cov-panel select,
#svt-settings .svt-set-covstyle select { width: 68%; height: 26px; }
#svt-cov-panel .svt-cov-preview,
#svt-settings .svt-set-covstyle .svt-cov-preview {
  background: #f8f9fa;
  border: 1px solid #dadce0;
  border-radius: 8px;
  padding: 2px 6px 0;
}
#svt-cov-panel .svt-cov-cols,
#svt-settings .svt-set-covstyle .svt-cov-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
#svt-cov-panel section,
#svt-settings .svt-set-covstyle section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  align-items: end;
}
#svt-cov-panel .svt-cov-title,
#svt-settings .svt-set-covstyle .svt-cov-title {
  grid-column: 1 / -1;
  font-size: 11px;
  font-weight: 600;
  color: var(--svt-ink);
}
#svt-cov-panel section label,
#svt-settings .svt-set-covstyle section label {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 10.5px;
  color: var(--svt-muted);
}
#svt-cov-panel input[type="color"],
#svt-settings .svt-set-covstyle input[type="color"] {
  width: 100%;
  height: 24px;
  padding: 0;
  border: 1px solid #dadce0;
  border-radius: 5px;
  background: #fff;
  cursor: pointer;
}
#svt-cov-panel input[type="number"],
#svt-settings .svt-set-covstyle input[type="number"] { width: 100%; height: 24px; }
#svt-cov-panel .svt-cov-check,
#svt-settings .svt-set-covstyle .svt-cov-check {
  flex-direction: row !important;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: var(--svt-muted);
  cursor: pointer;
}
#svt-cov-panel .svt-cov-checks,
#svt-settings .svt-set-covstyle .svt-cov-checks { justify-content: flex-start; gap: 14px; }
#svt-cov-panel .svt-cov-foot {
  justify-content: flex-end;
  border-top: 1px solid #dadce0;
}
#svt-cov-panel .svt-cov-foot button,
#svt-cov-toast button {
  border: 0;
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
#svt-cov-panel .svt-cov-foot button[data-act="save"],
#svt-cov-toast button[data-act="reload"] {
  background: #1a73e8;
  color: #fff;
}
#svt-cov-panel .svt-cov-foot button[data-act="reset"],
#svt-cov-toast button[data-act="dismiss"] {
  background: #f1f3f4;
  color: #3c4043;
}
#svt-settings {
  --svt-cyan: #7af4ff;
  --svt-teal: #12b5cb;
  --svt-coverage: #129eaf;
  --svt-halo: #a1e4f2;
  --svt-blue: #1a73e8;
  --svt-gold: #fbbc04;
  --svt-ink: #e7f7fb;
  --svt-muted: #8eacb8;
  --svt-snail-size: 28px;
  --svt-track-space: calc(var(--svt-snail-size) + 4px);
  color-scheme: dark;
  position: fixed;
  inset: 0;
  z-index: 100050;
  display: grid;
  place-items: center;
  padding: var(--svt-track-space);
  font-family: "Google Sans", "Product Sans", Roboto, Arial, sans-serif;
  color: var(--svt-ink);
  opacity: 0;
  pointer-events: none;
}
#svt-settings.is-open {
  opacity: 1;
  pointer-events: auto;
  animation: svt-set-fade 0.38s ease both;
}
#svt-settings.is-leaving {
  pointer-events: none;
  animation: svt-set-fade-out 0.42s ease both;
}
#svt-settings *,
#svt-settings *::before,
#svt-settings *::after { box-sizing: border-box; }
#svt-settings .svt-set-backdrop {
  position: absolute;
  inset: 0;
  background:
radial-gradient(ellipse at 50% 42%, rgba(18, 181, 203, 0.16), transparent 42%),
radial-gradient(circle at 18% 80%, rgba(251, 188, 4, 0.08), transparent 28%),
rgba(3, 8, 14, 0.72);
}
#svt-settings .svt-set-shell {
  position: relative;
  container-type: inline-size;
  width: min(920px, calc(100vw - 2 * var(--svt-track-space)));
  max-height: min(760px, calc(100vh - 2 * var(--svt-track-space)));
  border-radius: 22px;
  box-shadow:
0 0 0 1px rgba(18, 158, 175, 0.18),
0 24px 80px rgba(0, 0, 0, 0.55),
0 0 48px rgba(18, 181, 203, 0.18),
inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transform-origin: 50% 60%;
  outline: none;
}
#svt-settings.is-pegman-live .svt-set-head { overflow: visible; }
#svt-settings .svt-set-deco {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
  z-index: 1;
}
#svt-settings .svt-set-surface {
  position: relative;
  display: flex;
  flex-direction: column;
  max-height: inherit;
  overflow: hidden;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(14, 36, 48, 0.92), rgba(6, 16, 24, 0.94)), #07141c;
  border: 1px solid rgba(122, 244, 255, 0.28);
}
#svt-settings .svt-set-snail {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--svt-snail-size);
  height: var(--svt-snail-size);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  offset-anchor: center;
  offset-rotate: reverse;
}
#svt-settings .svt-set-snail::before { content: ""; position: absolute; inset: -4px; }
#svt-settings .svt-set-snail img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  transition: filter 140ms ease, transform 100ms ease;
}
#svt-settings .svt-set-snail:hover img { filter: drop-shadow(0 0 4px var(--svt-cyan)); }
#svt-settings .svt-set-snail:focus-visible { outline: 2px solid var(--svt-cyan); outline-offset: 1px; }
#svt-settings .svt-set-snail:active img { transform: scale(0.9); }
#svt-settings .svt-set-snail.is-paused img { filter: saturate(0.45); }
#svt-settings.is-open:where(:not(.has-dragged)) .svt-set-shell {
  animation: svt-set-rise 0.62s cubic-bezier(0.16, 1, 0.3, 1) both;
}
#svt-settings.is-leaving .svt-set-shell {
  animation: svt-set-fall 0.42s cubic-bezier(0.4, 0, 1, 1) both;
}
#svt-settings.is-saved .svt-set-shell {
  animation: svt-set-commit 0.7s ease both;
}
#svt-settings .svt-set-frame i {
  position: absolute;
  width: 22px;
  height: 22px;
  z-index: 4;
  pointer-events: none;
  border: 1.5px solid rgba(122, 244, 255, 0.72);
  filter: drop-shadow(0 0 6px rgba(18, 181, 203, 0.7));
}
#svt-settings .svt-set-frame i:nth-child(1) { top: 10px; left: 10px; border-right: 0; border-bottom: 0; }
#svt-settings .svt-set-frame i:nth-child(2) { top: 10px; right: 10px; border-left: 0; border-bottom: 0; }
#svt-settings .svt-set-frame i:nth-child(3) { bottom: 10px; left: 10px; border-right: 0; border-top: 0; }
#svt-settings .svt-set-frame i:nth-child(4) { bottom: 10px; right: 10px; border-left: 0; border-top: 0; }
#svt-settings .svt-set-grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.28;
  background-image:
linear-gradient(rgba(122, 244, 255, 0.09) 1px, transparent 1px),
linear-gradient(90deg, rgba(122, 244, 255, 0.09) 1px, transparent 1px);
  background-size: 28px 28px;
  mask-image: radial-gradient(ellipse at 50% 30%, #000 20%, transparent 78%);
  animation: svt-set-grid 18s linear infinite;
}
#svt-settings .svt-set-scan {
  position: absolute;
  left: 0;
  right: 0;
  height: 28%;
  pointer-events: none;
  background: linear-gradient(180deg, transparent, rgba(122, 244, 255, 0.08), transparent);
  animation: svt-set-scan 4.8s ease-in-out infinite;
}
#svt-settings .svt-set-beam {
  position: absolute;
  top: 0;
  left: -30%;
  width: 36%;
  height: 100%;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent);
  transform: skewX(-18deg);
  animation: svt-set-beam 7.5s ease-in-out infinite;
}
#svt-settings .svt-set-orbit {
  position: absolute;
  top: -46px;
  right: -36px;
  width: 168px;
  height: 168px;
  pointer-events: none;
  clip-path: inset(46px 36px 0 0);
}
#svt-settings .svt-set-orbit i {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px solid rgba(161, 228, 242, 0.28);
}
#svt-settings .svt-set-orbit i:nth-child(1) { animation: svt-set-spin 14s linear infinite; border-top-color: var(--svt-cyan); }
#svt-settings .svt-set-orbit i:nth-child(2) { inset: 18px; animation: svt-set-spin 9s linear infinite reverse; border-right-color: var(--svt-gold); }
#svt-settings .svt-set-orbit i:nth-child(3) { inset: 36px; animation: svt-set-spin 6s linear infinite; border-bottom-color: var(--svt-teal); }
#svt-settings .svt-set-pegman-slot {
  position: relative;
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  z-index: 4;
  overflow: visible;
  pointer-events: none;
}
#svt-settings .svt-set-pegman {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 52px;
  height: 52px;
  margin: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0.96;
  background-repeat: no-repeat;
  background-position: 0 0;
  transform: translate(-50%, -50%);
  transform-origin: center center;
  filter: drop-shadow(0 0 8px rgba(251, 188, 4, 0.35));
  will-change: transform;
  overflow: visible;
}
#svt-settings .svt-set-pegman.is-dropping { visibility: hidden; }
.svt-set-pegman-fly {
  position: fixed;
  z-index: 100070;
  pointer-events: none;
  opacity: 0.96;
  background-repeat: no-repeat;
  filter: drop-shadow(0 0 8px rgba(251, 188, 4, 0.35));
}
#svt-settings .svt-set-pegman::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -6px;
  width: 28px;
  height: 8px;
  margin-left: -14px;
  border-radius: 50%;
  border: 1px solid rgba(251, 188, 4, 0.55);
  box-shadow: 0 0 10px rgba(251, 188, 4, 0.35);
}
#svt-settings .svt-set-pegman[data-action="dropping"]::after {
  opacity: 0.35;
}
#svt-settings .svt-set-pegman[data-action="rotating"]::after,
#svt-settings .svt-set-pegman[data-action="dangling"]::after {
  opacity: 0;
}
#svt-settings .svt-set-head,
#svt-settings .svt-set-body,
#svt-settings .svt-set-foot { position: relative; z-index: 3; }
#svt-settings .svt-set-head {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  gap: 14px;
  align-items: center;
  padding: 20px 22px 14px;
  border-bottom: 1px solid rgba(122, 244, 255, 0.12);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
#svt-settings.is-dragging .svt-set-head { cursor: grabbing; }
#svt-settings .svt-set-resize {
  position: absolute;
  z-index: 6;
  background: transparent;
}
#svt-settings .svt-set-resize[data-resize="e"] { top: 18px; right: -3px; width: 10px; bottom: 18px; cursor: ew-resize; }
#svt-settings .svt-set-resize[data-resize="s"] { left: 18px; right: 18px; bottom: -3px; height: 10px; cursor: ns-resize; }
#svt-settings .svt-set-resize[data-resize="se"] { right: -2px; bottom: -2px; width: 16px; height: 16px; cursor: nwse-resize; }
#svt-settings.has-resized .svt-set-surface { height: 100%; }
#svt-settings.has-resized .svt-set-main { height: auto; flex: 1; }
#svt-settings .svt-set-find {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 8px;
  padding: 0 8px;
  border: 1px solid rgba(122, 244, 255, 0.18);
  border-radius: 10px;
  background: #091923;
}
#svt-settings .svt-set-find svg { width: 14px; height: 14px; color: #8eacb8; }
#svt-settings .svt-set-find input { width: 100%; height: 30px; border: 0; background: transparent; color: #eafcff; font: inherit; font-size: 14px; text-align: center; outline: none; }
#svt-settings .svt-set-pane .is-miss { display: none; }
#svt-settings .svt-set-field-reset {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(122, 244, 255, 0.18);
  border-radius: 8px;
  background: #091923;
  color: #dffaff;
  cursor: pointer;
}
#svt-settings .svt-set-field-reset[hidden] { display: none; }
#svt-settings .svt-set-field-reset svg { width: 14px; height: 14px; }
#svt-settings .svt-set-pane label { grid-template-columns: minmax(0, 1fr) minmax(0, 42%) 28px; }
#svt-settings .svt-set-titles p {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--svt-halo);
}
#svt-settings .svt-set-titles h2 {
  margin: 2px 0 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0.02em;
  background: linear-gradient(90deg, #fff, var(--svt-cyan) 55%, var(--svt-gold));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
#svt-settings .svt-set-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(18, 181, 203, 0.1);
  border: 1px solid rgba(122, 244, 255, 0.18);
  color: var(--svt-halo);
  font-size: 11px;
  letter-spacing: 0.04em;
}
#svt-settings .svt-set-status i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 8px #34d399;
  animation: svt-set-pulse 1.6s ease-in-out infinite;
}
#svt-settings.is-saved .svt-set-status i { background: var(--svt-gold); box-shadow: 0 0 10px var(--svt-gold); }
#svt-settings .svt-set-close {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(122, 244, 255, 0.22);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  color: var(--svt-ink);
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}
#svt-settings .svt-set-close:hover {
  transform: rotate(90deg);
  border-color: var(--svt-cyan);
  background: rgba(18, 181, 203, 0.16);
}
#svt-settings svg { display: block; flex-shrink: 0; overflow: visible; }
#svt-settings button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
#svt-settings button svg { margin: 0; }
#svt-settings .svt-set-close,
#svt-settings .svt-set-field-reset,
#svt-settings .svt-set-api-toggle,
#svt-settings .svt-hist-actions button {
  padding: 0;
  display: grid;
  place-items: center;
}
#svt-settings .svt-set-close svg,
#svt-settings .svt-set-nav svg { width: 18px; height: 18px; }
#svt-settings .svt-set-nav button { justify-content: flex-start; }
#svt-settings .svt-set-nav svg { flex: 0 0 18px; }
#svt-settings .svt-set-body {
  display: grid;
  grid-template-columns: 168px 1fr;
  min-height: 0;
  flex: 1;
}
#svt-settings .svt-set-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 12px 10px;
  border-right: 1px solid rgba(122, 244, 255, 0.1);
  background: linear-gradient(180deg, rgba(18, 181, 203, 0.06), transparent);
}
#svt-settings .svt-set-nav button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--svt-muted);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}
#svt-settings .svt-set-nav button:hover {
  color: var(--svt-ink);
  background: rgba(122, 244, 255, 0.06);
  transform: translateX(2px);
}
#svt-settings .svt-set-nav button.is-active {
  color: #041016;
  background: linear-gradient(90deg, var(--svt-cyan), var(--svt-halo));
  border-color: rgba(255, 255, 255, 0.35);
  box-shadow: 0 0 18px rgba(18, 181, 203, 0.35);
  animation: svt-set-nav 0.35s ease both;
}
#svt-settings .svt-set-main {
  position: relative;
  min-height: 0;
  padding: 18px 22px 8px;
  overflow: auto;
  overflow-anchor: none;
}
#svt-settings .svt-set-pane {
  display: none;
  flex-direction: column;
  gap: 12px;
}
#svt-settings .svt-set-pane.is-active {
  display: flex;
  animation: svt-set-pane 0.42s cubic-bezier(0.16, 1, 0.3, 1) both;
}
#svt-settings .svt-set-pane h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--svt-cyan);
}
#svt-settings .svt-set-pane h3 svg {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
}
#svt-settings .svt-set-pane h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--svt-halo);
}
#svt-settings .svt-set-pane h4 svg {
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
}
#svt-settings .svt-set-promo-card {
  padding: 12px;
  border: 1px solid rgba(122,244,255,.12);
  border-radius: 14px;
  background: rgba(255,255,255,.03);
}
#svt-settings .svt-set-promo-head {
  display: flex;
  align-items: center;
  gap: 9px;
}
#svt-settings .svt-set-promo-head img {
  width:24px;
  height:24px;
  border-radius:6px;
  object-fit:contain;
}
#svt-settings .svt-set-promo-head a {
  color:#7af4ff;
  font-size:13px;
  font-weight:600;
  text-decoration:none;
}
#svt-settings .svt-set-promo-head a:hover { text-decoration:underline; }
#svt-settings .svt-set-promo-card p {
  margin:7px 0 0;
  color:var(--svt-muted);
  font-size:12px;
  line-height:1.45;
}
#svt-settings .svt-set-about-card + h3 { margin-top: 18px; }
#svt-settings .svt-set-about-card {
  display:flex;
  flex-direction:column;
  align-items:center;
  padding:18px;
  border:1px solid rgba(122,244,255,.12);
  border-radius:14px;
  background:rgba(255,255,255,.03);
  text-align:center;
}
#svt-settings .svt-set-about-logo {
  width:48px;
  height:48px;
  display:grid;
  place-items:center;
  border-radius:10px;
  background:#fff;
  color:#041016;
}
#svt-settings .svt-set-about-logo svg { width:24px; height:24px; margin:auto; }
#svt-settings .svt-set-about-links a svg { width:16px; height:16px; flex:0 0 16px; fill:currentColor; }
#svt-settings .svt-set-about-links a { display:inline-flex; align-items:center; gap:6px; }
#svt-settings .svt-set-about-title { margin-top:10px; font-size:16px; font-weight:600; color:var(--svt-ink); }
#svt-settings .svt-set-about-version { margin-top:3px; color:var(--svt-cyan); font-size:11px; }
#svt-settings .svt-set-about-desc { margin-top:8px; color:var(--svt-muted); font-size:12px; }
#svt-settings .svt-set-about-divider { width:100%; height:1px; margin:14px 0; background:rgba(122,244,255,.12); }
#svt-settings .svt-set-about-info { width:100%; margin:0; }
#svt-settings .svt-set-about-info div { display:flex; justify-content:space-between; gap:12px; padding:3px 0; font-size:12px; }
#svt-settings .svt-set-about-info dt { color:var(--svt-muted); }
#svt-settings .svt-set-about-info dd { margin:0; color:var(--svt-ink); }
#svt-settings .svt-set-about-links { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; }
#svt-settings .svt-set-about-links a { padding:7px 10px; border:1px solid rgba(122,244,255,.18); border-radius:999px; color:#7af4ff; background:rgba(18,181,203,.08); font-size:12px; text-decoration:none; }
#svt-settings .svt-set-about-footer { margin-top:14px; color:var(--svt-muted); font-size:11px; }
#svt-settings .svt-set-pane label {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 46%) 28px;
  gap: 12px;
  align-items: center;
  min-height: 42px;
  padding: 8px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(122, 244, 255, 0.08);
  color: var(--svt-ink);
  font-size: 13px;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
#svt-settings .svt-set-pane label:hover,
#svt-settings .svt-set-pane label:focus-within {
  border-color: rgba(122, 244, 255, 0.32);
  background: rgba(18, 181, 203, 0.08);
  box-shadow: inset 0 0 0 1px rgba(122, 244, 255, 0.08);
}
#svt-settings .svt-set-pane input,
#svt-settings .svt-set-pane select {
  width: 100%;
  height: 34px;
  margin: 0;
  padding: 0 10px;
  border: 1px solid rgba(122, 244, 255, 0.18);
  border-radius: 10px;
  background: rgba(4, 12, 18, 0.72);
  color: var(--svt-ink);
  font: inherit;
  font-size: 13px;
  text-align: center;
  outline: none;
}
#svt-settings .svt-set-pane select {
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, var(--svt-cyan) 50%), linear-gradient(135deg, var(--svt-cyan) 50%, transparent 50%);
  background-position: calc(100% - 16px) 14px, calc(100% - 11px) 14px;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  padding-right: 28px;
}
#svt-settings .svt-set-pane input:focus,
#svt-settings .svt-set-pane select:focus {
  border-color: var(--svt-cyan);
  box-shadow: 0 0 0 3px rgba(18, 181, 203, 0.18);
}
#svt-settings .svt-set-pane option {
  background: #0b1a22;
  color: #e7f7fb;
}
#svt-settings .svt-set-pane .svt-set-covstyle {
  margin-top: 4px;
  padding: 10px 12px 8px;
  border-radius: 14px;
  border: 1px solid rgba(122, 244, 255, 0.12);
  background: rgba(4, 12, 18, 0.35);
}
#svt-settings .svt-set-pane .svt-set-covstyle label,
#svt-settings .svt-set-pane .svt-set-covstyle .svt-cov-preset-row {
  display: flex;
  flex-direction: column;
  grid-template-columns: none;
  gap: 2px;
  min-height: 0;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  font-size: 10.5px;
  color: var(--svt-muted);
}
#svt-settings .svt-set-pane .svt-set-covstyle .svt-cov-preset-row,
#svt-settings .svt-set-pane .svt-set-covstyle .svt-cov-check {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}
#svt-settings .svt-set-pane .svt-set-covstyle input,
#svt-settings .svt-set-pane .svt-set-covstyle select {
  width: 100%;
  height: 24px;
  padding: 3px 6px;
  border-radius: 6px;
  font-size: 12px;
  background-image: none;
}
#svt-settings .svt-set-pane .svt-set-covstyle select {
  width: 68%;
  height: 26px;
}
#svt-settings .svt-set-pane .svt-set-covstyle input[type="color"] {
  padding: 0;
  height: 24px;
}
#svt-settings .svt-set-pane .svt-set-covstyle input[type="checkbox"] {
  width: auto;
  height: auto;
}
#svt-settings .svt-set-row { grid-template-columns: minmax(0, 1fr) auto auto !important; align-items: center; }
#svt-settings .svt-set-bind {
  display: flex;
  align-items: center;
  gap: 10px;
}
#svt-settings .svt-set-key {
  min-width: 132px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid rgba(122, 244, 255, 0.22);
  border-radius: 10px;
  background: rgba(4, 12, 18, 0.72);
  color: var(--svt-ink);
  font: inherit;
  font-size: 12px;
  text-align: center;
  cursor: pointer;
}
#svt-settings .svt-set-key.is-listening {
  border-color: var(--svt-gold);
  color: var(--svt-gold);
  box-shadow: 0 0 12px rgba(251, 188, 4, 0.28);
}
#svt-settings .svt-set-switch {
  position: relative;
  width: 46px;
  height: 26px;
}
#svt-settings .svt-set-switch input {
  position: absolute;
  inset: 0;
  opacity: 0;
  margin: 0;
  cursor: pointer;
  z-index: 1;
}
#svt-settings .svt-set-switch i {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(122, 244, 255, 0.2);
  transition: background 0.25s ease, box-shadow 0.25s ease;
}
#svt-settings .svt-set-switch i::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #d7e7ee;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), background 0.25s ease;
}
#svt-settings .svt-set-switch input:checked + i {
  background: linear-gradient(90deg, var(--svt-coverage), var(--svt-teal));
  box-shadow: 0 0 12px rgba(18, 181, 203, 0.45);
}
#svt-settings .svt-set-switch input:checked + i::after {
  transform: translateX(20px);
  background: #fff;
}
#svt-settings .svt-set-foot {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 10px;
  align-items: center;
  padding: 12px 18px 18px;
  border-top: 1px solid rgba(122, 244, 255, 0.12);
}
#svt-settings .svt-set-error {
  margin: 0;
  min-height: 18px;
  color: #ff8a80;
  font-size: 12px;
}
#svt-settings .svt-set-btn {
  position: relative;
  overflow: hidden;
  min-width: 132px;
  height: 38px;
  padding: 0 16px;
  border-radius: 12px;
  border: 1px solid rgba(122, 244, 255, 0.22);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}
#svt-settings .svt-set-btn:hover { transform: translateY(-1px); }
#svt-settings .svt-set-btn.ghost {
  background: rgba(255, 255, 255, 0.04);
  color: var(--svt-halo);
}
#svt-settings .svt-set-btn.ghost:hover { background: rgba(122, 244, 255, 0.1); }
#svt-settings .svt-set-btn.primary {
  border-color: transparent;
  background: linear-gradient(90deg, var(--svt-blue), var(--svt-teal) 58%, var(--svt-cyan));
  color: #041016;
  box-shadow: 0 0 18px rgba(26, 115, 232, 0.28);
}
#svt-settings .svt-set-btn.primary::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 20%, rgba(255, 255, 255, 0.38) 48%, transparent 72%);
  transform: translateX(-120%);
  animation: svt-set-sheen 2.8s ease-in-out infinite;
}
@keyframes svt-set-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes svt-set-fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes svt-set-rise {
  from { opacity: 0; transform: translateY(28px) scale(0.94); }
  to { opacity: 1; transform: none; }
}
@keyframes svt-set-fall {
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(16px) scale(0.96); }
}
@keyframes svt-set-commit {
  0% { box-shadow: 0 0 0 1px rgba(18, 158, 175, 0.18), 0 24px 80px rgba(0, 0, 0, 0.55); }
  45% { box-shadow: 0 0 0 2px rgba(251, 188, 4, 0.7), 0 0 42px rgba(251, 188, 4, 0.28); }
  100% { box-shadow: 0 0 0 1px rgba(18, 158, 175, 0.18), 0 24px 80px rgba(0, 0, 0, 0.55); }
}
@keyframes svt-set-grid {
  from { background-position: 0 0, 0 0; }
  to { background-position: 28px 28px, 28px 28px; }
}
@keyframes svt-set-scan {
  0% { top: 0; }
  100% { top: 72%; }
}
@keyframes svt-set-beam {
  0%, 55% { transform: translateX(0) skewX(-18deg); opacity: 0; }
  70% { opacity: 1; }
  100% { transform: translateX(320%) skewX(-18deg); opacity: 0; }
}
@keyframes svt-set-spin { to { transform: rotate(360deg); } }
@keyframes svt-set-pulse {
  0%, 100% { opacity: 0.55; transform: scale(0.92); }
  50% { opacity: 1; transform: scale(1.08); }
}
@keyframes svt-set-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}
@keyframes svt-set-nav {
  from { transform: translateX(-6px); }
  to { transform: none; }
}
@keyframes svt-set-pane {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
@keyframes svt-set-sheen {
  0%, 60% { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
}
@container (max-width: 640px) {
  #svt-settings .svt-hist-row { grid-template-columns: minmax(0,1fr); }
  #svt-settings .svt-hist-actions { justify-content: flex-end; flex-wrap: wrap; }
  #svt-settings .svt-set-pane label { grid-template-columns: minmax(0, 1fr) minmax(0, 42%) 28px; }
  #svt-settings .svt-set-row { grid-template-columns: minmax(0, 1fr) auto auto !important; }
  #svt-settings .svt-hist-tabs { gap:12px; }
  #svt-settings .svt-hist-toolbar { gap:4px; }
}
@media (max-width: 720px) {
  #svt-settings { --svt-snail-size: 22px; }
  #svt-settings .svt-set-head { grid-template-columns: auto 1fr auto; }
  #svt-settings .svt-hist-row { grid-template-columns: minmax(0,1fr); min-height:78px; }
  #svt-settings .svt-hist-actions { justify-content: flex-end; flex-wrap: wrap; }
  #svt-settings .svt-hist-actions button { width:32px; height:32px; }
  #svt-settings .svt-hist-toolbar button { padding:8px 10px; }
  #svt-settings .svt-hist-tabs { overflow-x:auto; }
  #svt-settings .svt-set-custom-select { width: 100%; }
  #svt-settings .svt-hist-toolbar { gap: 4px; }
  #svt-settings .svt-set-btn { min-width: 0; }
  #svt-settings .svt-set-status { display: none; }
  #svt-settings .svt-set-body { grid-template-columns: 1fr; }
  #svt-settings .svt-set-nav {
flex-direction: row;
overflow: auto;
padding: 12px;
border-right: 0;
border-bottom: 1px solid rgba(122, 244, 255, 0.1);
  }
  #svt-settings .svt-set-main { min-height: 240px; }
  #svt-settings .svt-set-nav button { width: auto; white-space: nowrap; }
  #svt-settings .svt-set-pane label { grid-template-columns: minmax(0, 1fr) minmax(0, 46%) 28px; }
  #svt-settings .svt-set-row { grid-template-columns: minmax(0, 1fr) auto auto !important; }
  #svt-settings .svt-set-bind { justify-content: space-between; }
  #svt-settings .svt-set-foot { grid-template-columns: 1fr 1fr; }
  #svt-settings .svt-set-error { grid-column: 1 / -1; }
  #svt-settings .svt-set-pegman-slot { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  #svt-settings *,
  #svt-settings *::before,
  #svt-settings *::after {
animation-duration: 0.01ms !important;
animation-iteration-count: 1 !important;
transition-duration: 0.01ms !important;
  }
}
#svt-cov-toast {
  position: fixed;
  left: 50%;
  bottom: 78px;
  transform: translateX(-50%);
  z-index: 10080;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100vw - 24px);
  padding: 6px 8px 6px 12px;
  border-radius: 999px;
  background: #202124;
  color: #fff;
  font-family: "Google Sans", Roboto, Arial, sans-serif;
  font-size: 12px;
  box-shadow: 0 4px 16px rgba(0,0,0,.3);
}

/* Toolkit custom dialogs and settings controls */
.svt-toast { position: fixed; left: 50%; top: 12px; z-index: 100000; transform: translate(-50%, -12px); opacity: 0; padding: 8px 12px; border-radius: 8px; background: #202124; border: 1px solid var(--svt-cyan); color: #fff; box-shadow: 0 4px 16px rgba(60,64,67,.28); transition: .22s ease; font: 13px "Google Sans",Roboto,Arial,sans-serif; white-space: nowrap; }
.svt-toast.is-visible { opacity: 1; transform: translate(-50%, 0); }
.svt-dialog { position: fixed; inset: 0 0 auto 0; z-index: 100001; display:flex; justify-content:center; pointer-events:none; background:transparent; font: 13px "Google Sans",Roboto,Arial,sans-serif; animation:svt-dialog-rise .22s cubic-bezier(.16,1,.3,1) both; }
.svt-dialog.is-leaving { animation:svt-dialog-fade-up .22s ease both; }
.svt-dialog-backdrop { display:none; }
.svt-dialog-shell { position: relative; width:auto; max-width:min(560px,calc(100vw - 24px)); margin-top:12px; display:flex; align-items:center; gap:10px; overflow:hidden; padding:8px 10px; border-radius:8px; border:1px solid #dadce0; background:#fff; color:#202124; box-shadow:0 4px 16px rgba(60,64,67,.28); pointer-events:auto; }
.svt-dialog-stack { display:flex; align-items:center; gap:10px; min-width:0; }
.svt-dialog-block .svt-dialog-shell { align-items:stretch; padding:12px 14px; }
.svt-dialog-block .svt-dialog-stack { flex-direction:column; align-items:stretch; gap:10px; width:100%; }
.svt-dialog-title { margin:0; font-size:14px; font-weight:600; white-space:nowrap; }
.svt-dialog-block .svt-dialog-title { white-space:normal; }
.svt-dialog-content { color:#5f6368; line-height:1.2; white-space:nowrap; }
.svt-dialog-block .svt-dialog-content { white-space:normal; line-height:1.45; font-size:13px; }
.svt-dialog-content a { color:#1a73e8; text-decoration:none; }
.svt-dialog-content a:hover { text-decoration:underline; }
.svt-dialog-content:empty { display:none; }
.svt-dialog-actions { display:flex; justify-content:flex-end; }
.svt-dialog-confirm { border:1px solid #dadce0; border-radius:6px; background:#f8f9fa; color:#202124; font:inherit; font-size:13px; font-weight:500; padding:6px 14px; cursor:pointer; }
.svt-dialog-confirm:hover { background:#f1f3f4; }
.svt-hist-upload-addrs { display:flex; flex-direction:column; gap:4px; max-height:120px; overflow:auto; color:#8eacb8; font-size:12px; padding:6px 0; }
.svt-hist-upload-addrs span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.svt-dialog-select { width:auto; padding:5px 7px; border-radius:6px; background:#fff; color:#202124; border:1px solid #dadce0; }
.svt-dialog-loading .svt-dialog-shell { width:auto; display:flex; place-items:center; gap:8px; }
.svt-dialog-spinner { width:28px;height:28px;border-radius:50%;border:3px solid rgba(122,244,255,.2);border-top-color:#7af4ff;animation:svt-set-spin 1s linear infinite; }
@keyframes svt-dialog-rise { from { opacity:0; transform:translateY(-18px); } to { opacity:1; transform:translateY(0); } }
@keyframes svt-dialog-fade-up { from { opacity:1; transform:translateY(0); } to { opacity:0; transform:translateY(-18px); } }
#svt-download-panel { position:fixed; inset:0; z-index:100050; display:grid; place-items:center; padding:24px; font-family:"Google Sans","Product Sans",Roboto,Arial,sans-serif; color:#e7f7fb; }
#svt-download-panel .svt-download-backdrop { position:absolute; inset:0; background:rgba(3,8,14,.72); }
#svt-download-panel .svt-download-shell { position:relative; width:min(460px,calc(100vw - 32px)); overflow:hidden; border-radius:22px; border:1px solid rgba(122,244,255,.28); background:linear-gradient(180deg,rgba(14,36,48,.96),rgba(6,16,24,.98)); box-shadow:0 24px 80px rgba(0,0,0,.55),0 0 48px rgba(18,181,203,.18); animation:svt-set-rise .62s cubic-bezier(.16,1,.3,1) both; }
#svt-download-panel .svt-download-head { position:relative; z-index:2; padding:18px 22px 14px; border-bottom:1px solid rgba(122,244,255,.12); }
#svt-download-panel .svt-download-head p { margin:0; color:#7af4ff; font-size:11px; letter-spacing:.18em; text-transform:uppercase; }
#svt-download-panel .svt-download-head h2 { margin:3px 0 0; font-size:22px; }
#svt-download-panel .svt-download-body { display:flex; flex-direction:column; gap:10px; padding:18px 22px; }
#svt-download-panel .svt-download-body label { color:#8eacb8; font-size:12px; }
#svt-download-panel select { height:34px; border:1px solid rgba(122,244,255,.18); border-radius:10px; background:#04120e; color:#e7f7fb; padding:0 10px; font:inherit; }
#svt-download-panel .svt-download-foot { display:flex; justify-content:flex-end; gap:8px; padding:12px 22px 18px; border-top:1px solid rgba(122,244,255,.12); }
#svt-download-panel .svt-download-btn { border:1px solid rgba(122,244,255,.22); border-radius:999px; padding:8px 14px; font:inherit; font-size:12px; font-weight:600; cursor:pointer; }
#svt-download-panel .svt-download-btn.ghost { background:rgba(122,244,255,.08); color:#e7f7fb; }
#svt-download-panel .svt-download-btn.primary { background:#12b5cb; color:#041016; border-color:transparent; }
#svt-download-panel .svt-download-frame i { position:absolute; width:22px; height:22px; z-index:3; pointer-events:none; border:1.5px solid rgba(122,244,255,.72); }
#svt-download-panel .svt-download-frame i:nth-child(1) { top:10px; left:10px; border-right:0; border-bottom:0; }
#svt-download-panel .svt-download-frame i:nth-child(2) { top:10px; right:10px; border-left:0; border-bottom:0; }
#svt-download-panel .svt-download-frame i:nth-child(3) { bottom:10px; left:10px; border-right:0; border-top:0; }
#svt-download-panel .svt-download-frame i:nth-child(4) { right:10px; bottom:10px; border-left:0; border-top:0; }
#svt-settings .svt-set-main { height:480px; min-height:0; max-height:none; overflow-y:auto; scrollbar-width:thin; scrollbar-color:rgba(122,244,255,.55) rgba(6,16,24,.55); }
#svt-settings.has-resized .svt-set-body { min-height: 0; flex: 1; }
#svt-settings .svt-set-body { min-height: 420px; }
#svt-settings .svt-set-main::-webkit-scrollbar { width:8px; }
#svt-settings .svt-set-main::-webkit-scrollbar-track { background:rgba(6,16,24,.55); border-radius:8px; }
#svt-settings .svt-set-main::-webkit-scrollbar-thumb { background:rgba(122,244,255,.55); border-radius:8px; }
#svt-settings .svt-set-pane { min-height:390px; }
#svt-settings .svt-set-api-field { display:flex; align-items:center; gap:6px; min-width:0; }
#svt-settings .svt-set-api-field input { min-width:0; width:auto !important; flex:1; text-align:center; }
#svt-settings .svt-set-api-toggle { width:32px; height:32px; flex:0 0 32px; display:grid; place-items:center; border:1px solid rgba(122,244,255,.22); border-radius:8px; background:#091923; color:#dffaff; cursor:pointer; }
#svt-settings .svt-set-api-toggle svg { width:18px; height:18px; }
#svt-settings .svt-set-custom-select { position:relative; width:100%; max-width:100%; min-width:0; display:block; }
#svt-settings .svt-set-core-note { margin:0 0 4px; color:var(--svt-muted); font-size:12px; line-height:1.45; }
#svt-settings .svt-set-custom-select > select { display:none !important; }
#svt-settings .svt-set-select-trigger { width:100%; max-width:100%; min-width:0; height:32px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:center; border-radius:8px; border:1px solid rgba(122,244,255,.18); background:#091923; color:#eafcff; padding:0 10px; cursor:pointer; }
#svt-settings .svt-set-options { display:none; position:fixed; z-index:100060; max-height:180px; overflow:auto; padding:4px; border-radius:8px; border:1px solid rgba(122,244,255,.25); background:#07141c; box-shadow:0 12px 28px rgba(0,0,0,.45); }
#svt-settings .svt-set-options.is-open { display:block; }
#svt-settings .svt-set-options[hidden] { display:none !important; }
#svt-settings .svt-set-options button { display:block; width:100%; border:0; background:transparent; color:#dffaff; text-align:left; padding:7px 8px; border-radius:6px; cursor:pointer; }
#svt-settings .svt-set-options button:hover,#svt-settings .svt-set-options button.is-selected { background:rgba(18,181,203,.22); }
#svt-settings details.svt-set-covstyle { border:1px solid rgba(122,244,255,.16); border-radius:10px; padding:8px 10px; }
#svt-settings details.svt-set-covstyle > summary { cursor:pointer; color:#dffaff; font-weight:600; }
#svt-settings details.svt-set-covstyle:not([open]) > :not(summary) { display:none; }
#svt-settings .svt-set-pane[data-pane="history"] { min-height:0; }
#svt-settings .svt-hist-tabs { display:flex; gap:18px; border-bottom:1px solid rgba(122,244,255,.14); }
#svt-settings .svt-hist-toolbar button { border:1px solid rgba(122,244,255,.22); border-radius:999px; background:rgba(122,244,255,.08); color:#e7f7fb; padding:6px 12px; font:inherit; font-size:12px; cursor:pointer; }
#svt-settings .svt-hist-tabs button { border:0; border-radius:0; background:transparent; color:#8eacb8; padding:8px 2px 10px; font:inherit; font-size:13px; cursor:pointer; }
#svt-settings .svt-hist-tabs button.is-active { background:transparent; color:var(--svt-cyan); box-shadow:inset 0 -2px 0 var(--svt-cyan); }
#svt-settings .svt-set-pane .svt-hist-search,
#svt-settings .svt-set-pane .svt-hist-check,
#svt-settings .svt-set-pane .svt-hist-group header label { display:flex; grid-template-columns:none; min-height:0; padding:0; background:transparent; border:0; box-shadow:none; }
#svt-settings .svt-hist-search { display:flex; align-items:center; gap:8px; border:1px solid rgba(122,244,255,.18); border-radius:10px; background:#091923; padding:0 10px; }
#svt-settings .svt-hist-search svg { width:16px; height:16px; flex:0 0 16px; align-self:center; color:#8eacb8; }
#svt-settings .svt-hist-search input { flex:1; width:auto; height:34px; border:0; background:transparent; color:#eafcff; font:inherit; outline:none; text-align:center; }
#svt-settings .svt-hist-check input,
#svt-settings .svt-hist-group header input { width:14px; height:14px; }
#svt-settings .svt-hist-selection { padding:0 0 4px; min-height:18px; }
#svt-settings .svt-hist-count { display:block; color:#8eacb8; font-size:12px; line-height:1.3; }
#svt-settings .svt-hist-toolbar {
  display:flex; flex-wrap:nowrap; gap:6px; align-items:center; padding:2px 0 6px; background:transparent;
  overflow-x:auto; overscroll-behavior-x:contain; scrollbar-width:thin;
}
#svt-settings .svt-hist-toolbar button,
#svt-settings .svt-hist-toolbar select { flex:0 0 auto; white-space:nowrap; }
#svt-settings .svt-hist-row:hover { border-color:rgba(122,244,255,.32); }
#svt-settings .svt-hist-row:focus-within { outline:1px solid rgba(122,244,255,.4); }
#svt-settings .svt-hist-toolbar select { width:auto; min-width:132px; height:30px; border:1px solid rgba(122,244,255,.18); border-radius:8px; background:#091923; color:#eafcff; padding:0 8px; }
#svt-settings .svt-hist-list { display:flex; flex-direction:column; gap:12px; overflow-anchor:none; }
#svt-settings .svt-hist-sentinel { height:1px; width:100%; pointer-events:none; }
#svt-settings .svt-hist-group {
  border:1px solid transparent;
  border-radius:14px;
  padding:8px 8px 4px;
  transition:border-color .2s ease, background .2s ease, box-shadow .2s ease;
}
#svt-settings .svt-hist-group.is-partial {
  border-color:rgba(122,244,255,.22);
  background:rgba(18,181,203,.05);
}
#svt-settings .svt-hist-group.is-selected {
  border-color:rgba(122,244,255,.42);
  background:rgba(18,181,203,.1);
  box-shadow:inset 0 0 0 1px rgba(122,244,255,.22);
}
#svt-settings .svt-hist-group header { display:flex; justify-content:space-between; align-items:center; color:#8eacb8; font-size:12px; margin-bottom:6px; }
#svt-settings .svt-hist-group header button {
  border:0;
  background:transparent;
  color:inherit;
  font:inherit;
  font-size:inherit;
  cursor:pointer;
  padding:2px 6px;
  border-radius:6px;
}
#svt-settings .svt-hist-group.is-selected header,
#svt-settings .svt-hist-group.is-selected header button { color:var(--svt-cyan); font-weight:600; }
#svt-settings .svt-hist-group.is-partial header button { color:#c8e8ef; }
#svt-settings .svt-hist-row { position:relative; display:grid; grid-template-columns:minmax(0,1fr) auto; gap:10px; align-items:center; min-height:64px; padding:10px 12px; overflow:hidden; border:1px solid rgba(122,244,255,.12); border-radius:12px; background-color:#07141c; cursor:pointer; content-visibility:auto; contain-intrinsic-size:auto 64px; }
#svt-settings .svt-hist-thumb { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; }
#svt-settings .svt-hist-row::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, rgba(7,20,28,.92) 0%, rgba(7,20,28,.62) 58%, rgba(7,20,28,.28) 100%); pointer-events:none; }
#svt-settings .svt-hist-row.is-selected { border-color:rgba(122,244,255,.55); box-shadow:inset 0 0 0 1px rgba(122,244,255,.35); }
#svt-settings .svt-hist-meta, #svt-settings .svt-hist-actions { position:relative; z-index:1; }
#svt-settings .svt-hist-meta { min-width:0; }
#svt-settings .svt-hist-meta strong { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:13px; }
#svt-settings .svt-hist-meta span { color:#8eacb8; font-size:11px; }
#svt-settings .svt-hist-actions { display:flex; gap:4px; }
#svt-settings .svt-hist-actions button { width:28px; height:28px; padding:0; display:grid; place-items:center; border:1px solid rgba(122,244,255,.18); border-radius:8px; background:#091923; color:#dffaff; cursor:pointer; }
#svt-settings .svt-hist-actions svg { width:15px; height:15px; }
#svt-settings .svt-set-find svg { flex:0 0 14px; }
#svt-settings .svt-set-api-toggle svg,
#svt-settings .svt-set-field-reset svg { margin: 0; }
#svt-settings .svt-hist-star { color:#8eacb8; }
#svt-settings .svt-hist-star.is-on { color:#fbbc04; }
#svt-settings .svt-hist-empty { color:#8eacb8; }
@container (max-width: 640px) {
  #svt-settings .svt-hist-row { grid-template-columns: minmax(0,1fr); }
  #svt-settings .svt-hist-actions { justify-content: flex-end; flex-wrap: wrap; }
  #svt-settings .svt-hist-tabs { gap:12px; overflow-x:auto; }
  #svt-settings .svt-hist-toolbar { gap:4px; }
}
@media (max-width: 720px) {
  #svt-settings .svt-hist-row { grid-template-columns: minmax(0,1fr); min-height:78px; }
  #svt-settings .svt-hist-actions { justify-content: flex-end; flex-wrap: wrap; }
  #svt-settings .svt-hist-actions button { width:32px; height:32px; }
}
#svt-settings.is-busy .svt-set-status { border-color:rgba(251,188,4,.45); }
#svt-hist-progress { position:fixed; top:12px; left:50%; transform:translateX(-50%); z-index:100080; display:grid; grid-template-columns:auto 88px auto; gap:8px; align-items:center; min-width:0; padding:6px 8px; border-radius:999px; border:1px solid rgba(122,244,255,.28); background:rgba(7,20,28,.94); color:#e7f7fb; box-shadow:0 8px 20px rgba(0,0,0,.35); font:11px "Google Sans",Roboto,Arial,sans-serif; }
#svt-hist-progress span { color:#8eacb8; font-size:11px; white-space:nowrap; }
#svt-hist-progress .svt-hist-progress-bar { height:4px; border-radius:99px; background:rgba(122,244,255,.12); overflow:hidden; }
#svt-hist-progress i { display:block; height:100%; width:0; background:linear-gradient(90deg,#12b5cb,#7af4ff); }
#svt-hist-progress button { border:0; background:transparent; color:#e7f7fb; font-size:14px; line-height:1; cursor:pointer; }
#svt-hist-upload { position:fixed; inset:0; z-index:100070; display:grid; place-items:center; }
#svt-hist-upload .svt-hist-upload-backdrop { position:absolute; inset:0; background:rgba(3,8,14,.55); }
#svt-hist-upload .svt-hist-upload-shell { position:relative; width:min(420px,calc(100vw - 32px)); display:flex; flex-direction:column; gap:12px; padding:18px; border-radius:18px; border:1px solid rgba(122,244,255,.28); background:#07141c; color:#e7f7fb; }
#svt-hist-upload header, #svt-hist-upload footer { display:flex; justify-content:space-between; align-items:center; gap:8px; }
#svt-hist-upload select { height:34px; border:1px solid rgba(122,244,255,.18); border-radius:8px; background:#091923; color:#eafcff; }
#svt-hist-upload .svt-hist-tags { display:flex; flex-wrap:wrap; gap:6px; }
#svt-hist-upload .svt-hist-tags button { border:1px solid rgba(122,244,255,.22); border-radius:999px; background:transparent; color:#dffaff; padding:4px 10px; cursor:pointer; }
#svt-hist-upload .svt-hist-tags button.is-on { background:rgba(18,181,203,.28); }
#svt-hist-upload footer button { border:1px solid rgba(122,244,255,.22); border-radius:999px; padding:8px 14px; cursor:pointer; }
#svt-hist-upload footer .primary { background:#12b5cb; color:#041016; border-color:transparent; }
#svt-hist-upload footer .ghost { background:rgba(122,244,255,.08); color:#e7f7fb; }

/* Map Making App custom panel */
.svt-modal { background:rgba(32,33,36,.22) !important; }
.svt-modal .svt-mma-backdrop { position:absolute; inset:0; }
.svt-modal .svt-mma-shell { position:relative; z-index:1; width:min(620px,calc(100vw - 32px)); max-height:min(720px,calc(100vh - 32px)); display:flex; flex-direction:column; overflow:hidden; border-radius:18px; border:1px solid #dadce0; background:#fff; color:#202124; box-shadow:0 16px 40px rgba(60,64,67,.28); font:13px "Google Sans",Roboto,Arial,sans-serif; }
.svt-modal .svt-mma-head { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-bottom:1px solid #dadce0; }
.svt-modal .svt-mma-head span { display:block; color:#1a73e8; font-size:11px; text-transform:uppercase; letter-spacing:.12em; }
.svt-modal .svt-mma-head strong { display:block; margin-top:2px; font-size:18px; }
.svt-modal .svt-mma-head button { width:34px;height:34px;border-radius:50%;border:1px solid #dadce0;background:#fff;color:#5f6368;font-size:20px;cursor:pointer; }
.svt-modal .svt-mma-body { padding:16px; scrollbar-width:thin; scrollbar-color:#bdc1c6 #fff; }
.svt-modal .svt-mma-body h3 { color:#202124; }
#svt-map-list .tag-input { border-radius:8px!important; border:1px solid #dadce0!important; background:#fff!important; color:#202124!important; padding:8px!important; }
#svt-map-list .maps { max-height:240px!important; border:1px solid #dadce0; border-radius:10px; background:#fff; }
#svt-map-list .map { color:#202124; border-bottom:1px solid #e8eaed; }
#svt-map-list .map:nth-child(2n) { background:#f8f9fa!important; }
#svt-map-list .map-link { color:#1a73e8; }
#svt-map-list .map-add { color:#fff!important; background:#1a73e8!important; border-radius:7px; padding:5px 8px!important; }
`);
})();
