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
