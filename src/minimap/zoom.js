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
