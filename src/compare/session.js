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
