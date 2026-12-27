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
