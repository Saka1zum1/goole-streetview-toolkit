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
