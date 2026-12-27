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
        await svtDialog({
            title: 'API Key Required',
            html: `To save locations to <strong>Map Making App</strong>, you must first configure your API key.<br><br>
            Please click the <strong>⚙️</strong> icon and enter your API key in the popup.<br><br>
            You can get your API key by creating one <a href="https://map-making.app/keys" target="_blank" style="color: #007bff; text-decoration: none;"><strong>here</strong></a>.`,
            confirmButtonText: 'Got it!',
            allowOutsideClick: true,
        });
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
        showMapList()
    }
}

function showMapList() {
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


    const tagButtonsArr = [];
    const defaultTags = LOCATION.tagKeys.map((key, i) => preferTagKeys[key] ? LOCATION.tagFields[i] : null).filter(Boolean);
    if (LOCATION) {
        for (let i = 0; i < LOCATION.tagFields.length; i++) {
            tagButtonsArr.push(`
                <button
                    class="tag-button"
                    data-tag="${LOCATION.tagFields[i]}"
                    data-key="${LOCATION.tagKeys[i]}"
                >
                    ${LOCATION.tagFields[i]}
                </button>
            `);
        }
    }
    if (previousTags.length > 0) {
        for (const tag of previousTags) {
            if (LOCATION.tagFields.includes(tag)) continue;
            tagButtonsArr.push(`<button class="tag-button" data-tag="${tag}">${tag}</button>`);
        }
    }

    const mapsArr = MAP_LIST.filter(m => !m.archivedAt).map(buildMapHTML);

    element.innerHTML = `
        <div class="svt-mma-backdrop" data-mma-close></div>
        <div class="svt-mma-shell" role="dialog" aria-modal="true" aria-label="Map Making App maps">
          <header class="svt-mma-head"><div><span>Save to Map Making App</span><strong>Select a map</strong></div><button type="button" data-mma-close aria-label="Close">×</button></header>
          <div class="svt-mma-body">
            <h3>Tags (comma separated)</h3>

            <input type="text" class="tag-input" id="svt-map-tags" value="${defaultTags.join(', ')}"/>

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
