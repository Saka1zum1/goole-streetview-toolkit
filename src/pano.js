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
