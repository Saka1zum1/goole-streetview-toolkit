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
