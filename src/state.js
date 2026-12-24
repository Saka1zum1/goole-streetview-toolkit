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

