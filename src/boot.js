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
                    const provider = document.querySelector(TITLECARD_ATTRIBUTION)?.href;
                    if(!provider) return;
                    panoType = provider?.slice(29).startsWith('v') ? 2: 10;
                    currentPano = result.panoId;
                    await getLOCATION(result);
                    if(LOCATION && LOCATION)updateAltitudeNGeneration();
                    if (LOCATION && coreServiceOn('CORE_REALTIME_EXACT_TIME')) fetchExactCaptureTime();
                    if (LOCATION) recordStreetViewVisit(LOCATION, {
                        heading: result.h,
                        pitch: result.t ? parseInt(result.t, 10) - 90 : 0,
                        zoom: result.y ? Math.log2(180 / result.y) : 0,
                    });
                    if (compareOn) markTimelinePicks();
                }
                else {
                    if(currentPano && LOCATION){
                        if(result.h)LOCATION.heading=result.h;
                        if(result.t)LOCATION.pitch=parseInt(result.t)-90;
                        if(result.y)LOCATION.zoom = Math.log2(180 / result.y);
                        touchStreetViewVisit(LOCATION, {
                            heading: LOCATION.heading,
                            pitch: LOCATION.pitch,
                            zoom: LOCATION.zoom,
                        });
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
            const result = bookmarkCurrentStreetView(LOCATION, {
                heading: LOCATION && LOCATION.heading,
                pitch: LOCATION && LOCATION.pitch,
                zoom: LOCATION && LOCATION.zoom,
            });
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
