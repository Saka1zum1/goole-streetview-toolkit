// =========================================================================
// Native mapcore Street View Coverage Layer Customizer (sxforms + Pzb hook)
// =========================================================================
function getCoverageStyleConfig() {
    const cfg = {
        ...DEFAULT_COVERAGE_STYLE,
        ...(CONFIG && CONFIG.COVERAGE_STYLE ? CONFIG.COVERAGE_STYLE : {}),
    };
    if (typeof coreServiceOn === 'function') {
        if (!coreServiceOn('CORE_COVERAGE_STYLE')) cfg.enabled = false;
        if (!coreServiceOn('CORE_COVERAGE_FILTER')) cfg.filter = 'all';
    }
    return cfg;
}

function saveCoverageStyleConfig(nextStyle) {
    CONFIG = {
        ...CONFIG,
        COVERAGE_STYLE: { ...DEFAULT_COVERAGE_STYLE, ...nextStyle },
    };
    GM_setValue('PANO_DETECTIVE_CONFIG', JSON.stringify(CONFIG));
    updateCoverageBarState();
    broadcastCoverageStyleConfig();
}

function broadcastCoverageStyleConfig() {
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const cfg = getCoverageStyleConfig();
    try { page.__svtCoverageCfg = cfg; } catch (e) {}
    const workers = page.__svtCoverageWorkers;
    if (!workers || !workers.length) return;
    for (const worker of workers) {
        try { worker.postMessage({ __svtCoverageCfg: cfg }); } catch (e) {}
    }
}

function sxformsStyleKey(s) {
    const {
        enabled, officialCore, officialHalo, officialCoreWidth, officialHaloWidth, officialOpacity,
        unofficialCore, unofficialHalo, unofficialCoreWidth, unofficialHaloWidth, unofficialDashed,
        areaColor, areaOpacity, photosphereRing, photosphereFill, applyToAllThemes, blobbyLowZoom,
    } = s;
    return JSON.stringify({
        enabled, officialCore, officialHalo, officialCoreWidth, officialHaloWidth, officialOpacity,
        unofficialCore, unofficialHalo, unofficialCoreWidth, unofficialHaloWidth, unofficialDashed,
        areaColor, areaOpacity, photosphereRing, photosphereFill, applyToAllThemes, blobbyLowZoom,
    });
}

function buildCoverageWorkerBootstrap(absUrl, origin, styleCfg) {
    return `
(function() {
  const ORIGIN = ${JSON.stringify(origin)};
  const ORIG_URL = ${JSON.stringify(absUrl)};
  let CFG = ${JSON.stringify(styleCfg)};
  const resolveUrl = (u) => (typeof u === 'string' && u.startsWith('/') ? ORIGIN + u : u);
  const coverageCcForFilter = (filter) => {
if (filter === 'official') return '!1m3!1e2!2b1!3e2!2b1';
if (filter === 'unofficial') return '!1m3!1e10!2b1!3e2!1m3!1e9!2b1!3e2!2b1';
if (filter === 'off') return '!2b0';
return '';
  };
  const rewriteCoverageTileUrl = (url) => {
const cc = coverageCcForFilter(CFG && CFG.filter);
if (!cc || typeof url !== 'string' || url.indexOf('2ssvv') < 0) return url;
const at = url.indexOf('1scc');
if (at < 0) return url;
const bang = url.indexOf('!2s', at);
const star = url.indexOf('*212s', at);
let start = -1;
if (bang >= 0 && (star < 0 || bang < star)) start = bang + 3;
else if (star >= 0) start = star + 5;
if (start < 0) return url;
let end = url.indexOf('!', start);
if (end < 0) end = url.length;
return url.slice(0, start) + cc.split('!').join('*21') + url.slice(end);
  };
  self.addEventListener('message', (ev) => {
if (!ev || !ev.data || !ev.data.__svtCoverageCfg) return;
CFG = ev.data.__svtCoverageCfg;
try { ev.stopImmediatePropagation(); } catch (e) {}
  });

  const origImportScripts = self.importScripts;
  self.importScripts = function(...urls) {
return origImportScripts.apply(this, urls.map(u => resolveUrl(String(u))));
  };

  const origXhrOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
return origXhrOpen.call(this, method, rewriteCoverageTileUrl(resolveUrl(String(url))), ...rest);
  };

  function hexToRgb24(hex, fallback) {
if (typeof hex !== 'string') return fallback;
const clean = hex.trim().replace(/^#/, '');
if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
return parseInt(clean, 16) >>> 0;
  }
  function clampInt(v, min, max) {
const n = Math.round(Number(v));
if (!Number.isFinite(n)) return min;
return Math.max(min, Math.min(max, n));
  }
  function clampFloat(v, min, max) {
const n = Number(v);
if (!Number.isFinite(n)) return min;
return Math.max(min, Math.min(max, n));
  }
  function readVarint(b, pos) {
let val = 0n, shift = 0n;
while (pos < b.length) {
  const byte = b[pos++];
  val |= BigInt(byte & 0x7f) << shift;
  if ((byte & 0x80) === 0) return [val, pos];
  shift += 7n;
}
return [val, pos];
  }
  function encodeVarint(v) {
const out = [];
let n = BigInt(v);
if (n < 0n) n = 0n;
while (n >= 0x80n) {
  out.push(Number((n & 0x7fn) | 0x80n));
  n >>= 7n;
}
out.push(Number(n));
return new Uint8Array(out);
  }
  function concatU8(parts) {
let total = 0;
for (let i = 0; i < parts.length; i++) total += parts[i].length;
const out = new Uint8Array(total);
let off = 0;
for (let i = 0; i < parts.length; i++) {
  out.set(parts[i], off);
  off += parts[i].length;
}
return out;
  }
  function encodeTag(fn, wt) {
return encodeVarint((BigInt(fn) << 3n) | BigInt(wt));
  }
  function wrapLD(fn, payload) {
return concatU8([encodeTag(fn, 2), encodeVarint(payload.length), payload]);
  }
  function wrapVarint(fn, val) {
return concatU8([encodeTag(fn, 0), encodeVarint(val)]);
  }
  function wrapFixed32(fn, u32) {
const out = new Uint8Array(4);
new DataView(out.buffer).setUint32(0, u32 >>> 0, true);
return concatU8([encodeTag(fn, 5), out]);
  }
  function wrapFloat32(fn, f32) {
const out = new Uint8Array(4);
new DataView(out.buffer).setFloat32(0, f32, true);
return concatU8([encodeTag(fn, 5), out]);
  }
  function splitFields(b) {
const out = [];
let p = 0;
while (p < b.length) {
  const start = p;
  const [tag, p1] = readVarint(b, p);
  const fn = Number(tag >> 3n), wt = Number(tag & 7n);
  if (wt === 0) {
    const [v, p2] = readVarint(b, p1);
    out.push({ fn, wt, v, num: v <= 0xffffffffn ? Number(v) : -1, raw: b.subarray(start, p2) });
    p = p2;
  } else if (wt === 1) {
    out.push({ fn, wt, raw: b.subarray(start, p1 + 8) });
    p = p1 + 8;
  } else if (wt === 2) {
    const [l, p2] = readVarint(b, p1);
    const end = p2 + Number(l);
    if (end > b.length || l < 0n) break;
    out.push({ fn, wt, data: b.subarray(p2, end), raw: b.subarray(start, end) });
    p = end;
  } else if (wt === 5) {
    const dv = new DataView(b.buffer, b.byteOffset + p1, 4);
    out.push({ fn, wt, u32: dv.getUint32(0, true), f32: dv.getFloat32(0, true), raw: b.subarray(start, p1 + 4) });
    p = p1 + 4;
  } else {
    break;
  }
}
return out;
  }

  function makeColorWrapper(rgb24, opacity) {
const parts = [];
if (rgb24 != null) parts.push(wrapFixed32(1, rgb24 & 0xffffff));
if (opacity != null) parts.push(wrapFloat32(2, clampFloat(opacity, 0, 1)));
return concatU8(parts);
  }

  function makeStrokeStyleData(opts) {
const parts = [];
if (opts.rgb != null || (opts.opacity != null && opts.opacity < 0.999)) {
  parts.push(wrapLD(1, makeColorWrapper(opts.rgb, opts.opacity)));
}
if (opts.width != null) {
  parts.push(wrapVarint(4, clampInt(opts.width, 0, 255)));
  parts.push(wrapVarint(5, 1));
}
if (opts.dashRaw) {
  parts.push(opts.dashRaw);
}
if (opts.disabled) {
  parts.push(wrapVarint(15, 1));
}
return concatU8(parts);
  }

  function makeLineTransformKF(zoom, strokes, rank) {
const lineParts = strokes.map(s => wrapLD(1, concatU8([
  wrapVarint(1, s.idx),
  wrapLD(2, makeStrokeStyleData(s)),
])));
if (rank != null) lineParts.push(wrapVarint(2, rank));
return wrapLD(1, concatU8([
  wrapFloat32(1, zoom),
  wrapLD(3, concatU8(lineParts)),
]));
  }

  function makeAreaTransformKF(zoom, rgb24, opacity, rank) {
const areaParts = [wrapLD(1, makeColorWrapper(rgb24, opacity))];
if (rank != null) areaParts.push(wrapVarint(3, rank));
return wrapLD(1, concatU8([
  wrapFloat32(1, zoom),
  wrapLD(4, concatU8(areaParts)),
]));
  }

  function makeDotTransformKF(zoom, ringRgb, fillRgb, opacity) {
const ring = wrapLD(3, concatU8([
  wrapVarint(1, 2),
  wrapLD(2, wrapLD(7, makeColorWrapper(ringRgb, opacity))),
]));
const fill = wrapLD(3, concatU8([
  wrapVarint(1, 3),
  wrapLD(2, wrapLD(7, makeColorWrapper(fillRgb, opacity))),
]));
return wrapLD(1, concatU8([
  wrapFloat32(1, zoom),
  wrapLD(14, wrapLD(1, concatU8([ring, fill]))),
]));
  }

  function extractDashByZoom(entryBytes) {
const dashes = [];
for (const kf of splitFields(entryBytes)) {
  if (kf.fn !== 1 || kf.wt !== 2) continue;
  let z = 0;
  let dashRaw = null;
  for (const f of splitFields(kf.data)) {
    if (f.fn === 1 && f.wt === 5) z = f.f32;
    if (f.fn === 3 && f.wt === 2) {
      for (const st of splitFields(f.data)) {
        if (st.fn !== 1 || st.wt !== 2) continue;
        const d = splitFields(st.data).find(x => x.fn === 2 && x.wt === 2);
        if (!d) continue;
        const f6 = splitFields(d.data).find(x => x.fn === 6 && x.wt === 2);
        if (f6) dashRaw = f6.raw;
      }
    }
  }
  if (dashRaw) dashes.push({ z, dashRaw });
}
return dashes;
  }

  function readStrokeColors(entryBytes) {
const colors = [];
for (const kf of splitFields(entryBytes)) {
  if (kf.fn !== 1 || kf.wt !== 2) continue;
  for (const f of splitFields(kf.data)) {
    if (f.fn !== 3 || f.wt !== 2) continue;
    for (const st of splitFields(f.data)) {
      if (st.fn !== 1 || st.wt !== 2) continue;
      const sfs = splitFields(st.data);
      const d = sfs.find(x => x.fn === 2 && x.wt === 2);
      if (!d) continue;
      const cw = splitFields(d.data).find(x => x.fn === 1 && x.wt === 2);
      if (!cw) continue;
      const cf = splitFields(cw.data).find(x => x.fn === 1 && x.wt === 5);
      if (cf) colors.push(cf.u32 & 0xffffff);
    }
  }
}
return colors;
  }

  function patchSxforms(buf) {
const filter = CFG.filter || 'all';
const hideOfficial = filter === 'unofficial' || filter === 'off';
const hideUnofficial = filter === 'official' || filter === 'off';
const styleOn = CFG.enabled !== false;
if (!styleOn && !hideOfficial && !hideUnofficial) return buf;
const sameHex = (value, hex) => String(value || '').toLowerCase() === hex;
const nativeLook = !styleOn || (
  CFG.preset === 'Default'
  && sameHex(CFG.officialCore, '#129eaf')
  && sameHex(CFG.officialHalo, '#a1e4f2')
  && sameHex(CFG.unofficialCore, '#129eaf')
  && sameHex(CFG.unofficialHalo, '#cbf0f8')
  && CFG.unofficialDashed !== false
  && sameHex(CFG.photosphereRing, '#129eaf')
  && sameHex(CFG.photosphereFill, '#12b5cb')
  && sameHex(CFG.areaColor, '#549fb8')
  && !CFG.blobbyLowZoom
);
if (nativeLook && !hideOfficial && !hideUnofficial) return buf;
const recolor = styleOn && !nativeLook;

const offCore = hexToRgb24(CFG.officialCore, 0x129eaf);
const offHalo = hexToRgb24(CFG.officialHalo, 0xa1e4f2);
const offCoreW = clampInt(Number(CFG.officialCoreWidth) * 8, 2, 160);
const offHaloW = clampInt(Number(CFG.officialHaloWidth) * 8, 0, 200);
const offOpacity = clampFloat(CFG.officialOpacity, 0.05, 1);

const unCore = hexToRgb24(CFG.unofficialCore, 0x129eaf);
const unHalo = hexToRgb24(CFG.unofficialHalo, 0xcbf0f8);
const unCoreW = clampInt(Number(CFG.unofficialCoreWidth) * 8, 2, 140);
const unHaloW = clampInt(Number(CFG.unofficialHaloWidth) * 8, 0, 180);
const unDashed = CFG.unofficialDashed !== false;

const areaRgb = hexToRgb24(CFG.areaColor, 0x549fb8);
const areaOp = CFG.blobbyLowZoom
  ? Math.max(clampFloat(CFG.areaOpacity, 0, 1), 0.72)
  : clampFloat(CFG.areaOpacity, 0, 1);

const dotRing = hexToRgb24(CFG.photosphereRing, 0x129eaf);
const dotFill = hexToRgb24(CFG.photosphereFill, 0x12b5cb);
const allThemes = CFG.applyToAllThemes !== false;
const blobby = !!CFG.blobbyLowZoom;

const GROUP_LINE = 29531467;
const GROUP_AREA = 29563795;
const GROUP_DOT = 26650519;
const TAG_OFFICIAL = new Set([3737, 3727]);
const TAG_UNOFFICIAL = new Set([3738, 3728]);
const DOT_TAGS = new Set([3739, 3729]);
const HIDE_DOT_TAGS = new Set([3739]);
const ACTIVE_THEMES = allThemes ? new Set([24, 25, 26]) : new Set([24]);
const hideDots = hideUnofficial;

function buildOfficialBaseGeom() {
  const halo0 = offHaloW === 0;
  if (blobby) {
    return concatU8([
      makeLineTransformKF(0, [
        { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 2.1, 8, 220), opacity: offOpacity, disabled: halo0 },
        { idx: 1, rgb: offCore, width: clampInt(offCoreW * 2.1, 8, 180), opacity: offOpacity },
      ], 180003),
      makeLineTransformKF(11, [
        { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 1.35, 4, 200), opacity: offOpacity, disabled: halo0 },
        { idx: 1, rgb: offCore, width: clampInt(offCoreW * 1.35, 4, 160), opacity: offOpacity },
      ]),
      makeLineTransformKF(14, [
        { idx: 0, rgb: offHalo, width: offHaloW, opacity: offOpacity, disabled: halo0 },
        { idx: 1, rgb: offCore, width: offCoreW, opacity: offOpacity },
      ]),
      makeLineTransformKF(19, [
        { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 1.2, 4, 220), opacity: offOpacity, disabled: halo0 },
        { idx: 1, rgb: offCore, width: clampInt(offCoreW * 1.2, 4, 180), opacity: offOpacity },
      ]),
    ]);
  }
  return concatU8([
    makeLineTransformKF(0, [
      { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 0.72, 4, 180), opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: offCore, width: clampInt(offCoreW * 0.55, 4, 140), opacity: offOpacity },
    ], 180003),
    makeLineTransformKF(14, [
      { idx: 0, rgb: offHalo, width: offHaloW, opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: offCore, width: offCoreW, opacity: offOpacity },
    ]),
    makeLineTransformKF(19, [
      { idx: 0, rgb: offHalo, width: halo0 ? 0 : clampInt(offHaloW * 1.18, 4, 200), opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: offCore, width: clampInt(offCoreW * 1.25, 4, 180), opacity: offOpacity },
    ]),
  ]);
}

function buildUnofficialBaseGeom(origEntryBytes) {
  const halo0 = unHaloW === 0;
  const dashes = unDashed ? extractDashByZoom(origEntryBytes) : [];
  const dashLow = dashes.length ? dashes[0].dashRaw : null;
  const dashHigh = dashes.length > 1 ? dashes[1].dashRaw : dashLow;
  return concatU8([
    makeLineTransformKF(0, [
      { idx: 0, rgb: unHalo, width: halo0 ? 0 : clampInt(unHaloW * (blobby ? 1.5 : 0.65), 4, 180), opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: unCore, width: clampInt(unCoreW * (blobby ? 1.5 : 0.65), 4, 140), opacity: offOpacity, dashRaw: dashLow },
    ], 180002),
    makeLineTransformKF(16, [
      { idx: 0, rgb: unHalo, width: unHaloW, opacity: offOpacity, disabled: halo0 },
      { idx: 1, rgb: unCore, width: unCoreW, opacity: offOpacity, dashRaw: dashHigh },
    ]),
  ]);
}

function buildColorOverride(haloRgb, coreRgb, haloW, coreW, haloDisabled, opacity) {
  return makeLineTransformKF(0, [
    { idx: 0, rgb: haloRgb, width: haloW, opacity, disabled: haloDisabled },
    { idx: 1, rgb: coreRgb, width: coreW, opacity },
  ]);
}

const topFields = splitFields(buf);
const rebuiltTop = topFields.map(tf => {
  if (tf.fn === 8 && tf.wt === 2) {
    const f8Children = splitFields(tf.data).map(c1 => {
      if (c1.fn !== 1 || c1.wt !== 2) return c1.raw;
      const innerFields = splitFields(c1.data);
      const f11Field = innerFields.find(x => x.fn === 11 && x.wt === 2);
      if (!f11Field) return c1.raw;

      const txEntries = splitFields(f11Field.data);
      const txList = txEntries.map(ent => (ent.fn === 1 && ent.wt === 2 ? ent.data : null));
      const txRawList = txEntries.map(ent => ent.raw);
      const claimedTx = new Set();
      let matchedRules = 0;
      const officialTxIdx = new Set();
      for (const ch of innerFields) {
        if (ch.fn !== 1 || ch.wt !== 2) continue;
        const fs = splitFields(ch.data);
        const group = fs.find(x => x.fn === 2 && x.wt === 0)?.num;
        const tag = fs.find(x => x.fn === 3 && x.wt === 0)?.num;
        const txIdx = fs.find(x => x.fn === 8 && x.wt === 0)?.num;
        if (group === GROUP_LINE && TAG_OFFICIAL.has(tag) && txIdx != null) officialTxIdx.add(txIdx);
      }

      const setTxInPlace = (origTxIdx, newPayload) => {
        if (origTxIdx >= 0 && origTxIdx < txRawList.length && !claimedTx.has(origTxIdx)) {
          claimedTx.add(origTxIdx);
          txRawList[origTxIdx] = wrapLD(1, newPayload);
        }
      };

      for (const ch of innerFields) {
        if (ch.fn !== 1 || ch.wt !== 2) continue;
        const fs = splitFields(ch.data);
        const theme = fs.find(x => x.fn === 1 && x.wt === 0)?.num;
        const group = fs.find(x => x.fn === 2 && x.wt === 0)?.num;
        const tag = fs.find(x => x.fn === 3 && x.wt === 0)?.num;
        const txIdx = fs.find(x => x.fn === 8 && x.wt === 0)?.num;
        if (txIdx == null || txIdx < 0 || txIdx >= txList.length) continue;

        const hiddenLine = makeLineTransformKF(0, [
          { idx: 0, width: 0, disabled: true },
          { idx: 1, width: 0, disabled: true },
        ]);
        if (group === GROUP_LINE && TAG_OFFICIAL.has(tag)) {
          if (hideOfficial) {
            matchedRules++;
            setTxInPlace(txIdx, hiddenLine);
          } else if (recolor && theme === 0) {
            matchedRules++;
            setTxInPlace(txIdx, buildOfficialBaseGeom());
          } else if (recolor && ACTIVE_THEMES.has(theme)) {
            matchedRules++;
            setTxInPlace(txIdx, buildColorOverride(offHalo, offCore, offHaloW, offCoreW, offHaloW === 0, offOpacity));
          }
        } else if (group === GROUP_LINE && TAG_UNOFFICIAL.has(tag)) {
          if (hideUnofficial) {
            matchedRules++;
            if (!officialTxIdx.has(txIdx) || hideOfficial) setTxInPlace(txIdx, hiddenLine);
          } else if (recolor && theme === 0) {
            matchedRules++;
            setTxInPlace(txIdx, buildUnofficialBaseGeom(txList[txIdx]));
          } else if (recolor && ACTIVE_THEMES.has(theme)) {
            matchedRules++;
            setTxInPlace(txIdx, buildColorOverride(unHalo, unCore, unHaloW, unCoreW, unHaloW === 0, offOpacity));
          }
        } else if (group === GROUP_AREA && TAG_OFFICIAL.has(tag) && hideOfficial) {
          matchedRules++;
          setTxInPlace(txIdx, hiddenLine);
        } else if (group === GROUP_AREA && TAG_OFFICIAL.has(tag) && recolor) {
          matchedRules++;
          setTxInPlace(txIdx, makeAreaTransformKF(0, areaRgb, areaOp, theme === 0 ? 180003 : null));
        }
      }

      // Color-signature fallback if Google ever renumbers group/tag IDs
      if (matchedRules === 0) {
        const hiddenLine = makeLineTransformKF(0, [
          { idx: 0, width: 0, disabled: true },
          { idx: 1, width: 0, disabled: true },
        ]);
        for (let i = 0; i < txList.length; i++) {
          if (!txList[i]) continue;
          const cols = readStrokeColors(txList[i]);
          if (cols.length >= 2 && cols[0] === 0xa1e4f2 && cols[1] === 0x129eaf) {
            if (hideOfficial) {
              txRawList[i] = wrapLD(1, hiddenLine);
            } else if (recolor) {
              txRawList[i] = wrapLD(1, makeLineTransformKF(0, [
                { idx: 0, rgb: offHalo, width: offHaloW, opacity: offOpacity, disabled: offHaloW === 0 },
                { idx: 1, rgb: offCore, width: offCoreW, opacity: offOpacity },
              ]));
            }
          } else if (cols.length >= 2 && cols[0] === 0xcbf0f8 && cols[1] === 0x129eaf) {
            if (hideUnofficial) {
              txRawList[i] = wrapLD(1, hiddenLine);
            } else if (recolor) {
              txRawList[i] = wrapLD(1, makeLineTransformKF(0, [
                { idx: 0, rgb: unHalo, width: unHaloW, opacity: offOpacity, disabled: unHaloW === 0 },
                { idx: 1, rgb: unCore, width: unCoreW, opacity: offOpacity },
              ]));
            }
          }
        }
      }

      const rebuiltF11 = wrapLD(11, concatU8(txRawList));
      const finalInner = innerFields.map(ch => (ch.fn === 11 && ch.wt === 2 ? rebuiltF11 : ch.raw));
      return wrapLD(1, concatU8(finalInner));
    });
    return wrapLD(8, concatU8(f8Children));
  }

  if (tf.fn === 9 && tf.wt === 2 && (recolor || hideDots)) {
    const f9Children = splitFields(tf.data).map(c1 => {
      if (c1.fn !== 1 || c1.wt !== 2) return c1.raw;
      const innerFields = splitFields(c1.data);
      const f11Field = innerFields.find(x => x.fn === 11 && x.wt === 2);
      if (!f11Field) return c1.raw;

      const dotTxSet = new Set();
      for (const ch of innerFields) {
        if (ch.fn !== 1 || ch.wt !== 2) continue;
        const fs = splitFields(ch.data);
        const theme = fs.find(x => x.fn === 1 && x.wt === 0)?.num;
        const group = fs.find(x => x.fn === 2 && x.wt === 0)?.num;
        const tag = fs.find(x => x.fn === 3 && x.wt === 0)?.num;
        const txIdx = fs.find(x => x.fn === 8 && x.wt === 0)?.num;
        const tagSet = hideDots ? HIDE_DOT_TAGS : DOT_TAGS;
        if (group === GROUP_DOT && tagSet.has(tag) && (allThemes || theme === 24 || theme === 0) && txIdx != null) {
          dotTxSet.add(txIdx);
        }
      }
      if (!dotTxSet.size) return c1.raw;

      const hiddenDot = makeDotTransformKF(0, 0x000000, 0x000000, 0);
      const txRawList = splitFields(f11Field.data).map((ent, i) => {
        if (!dotTxSet.has(i)) return ent.raw;
        if (hideDots) return wrapLD(1, hiddenDot);
        const copy = new Uint8Array(ent.raw);
        for (let j = 0; j < copy.length - 4; j++) {
          if (copy[j] === 0x0d && copy[j + 4] === 0x00) {
            const rgb = copy[j + 1] | (copy[j + 2] << 8) | (copy[j + 3] << 16);
            let rep = null;
            if (rgb === 0x129eaf || rgb === 0x366777) rep = dotRing;
            else if (rgb === 0xcbf0f8 || rgb === 0x12b5cb || rgb === 0x03a9f4 || rgb === 0x202c31) rep = dotFill;
            if (rep != null) {
              copy[j + 1] = rep & 0xff;
              copy[j + 2] = (rep >> 8) & 0xff;
              copy[j + 3] = (rep >> 16) & 0xff;
            }
          }
        }
        return copy;
      });

      const rebuiltF11 = wrapLD(11, concatU8(txRawList));
      const finalInner = innerFields.map(ch => (ch.fn === 11 && ch.wt === 2 ? rebuiltF11 : ch.raw));
      return wrapLD(1, concatU8(finalInner));
    });
    return wrapLD(9, concatU8(f9Children));
  }

  return tf.raw;
});

return concatU8(rebuiltTop);
  }

  const origFetch = self.fetch;
  self.fetch = async function(input, init) {
let arg = input;
if (typeof input === 'string') arg = rewriteCoverageTileUrl(resolveUrl(input));
else if (input && typeof input.url === 'string') {
  const nextUrl = rewriteCoverageTileUrl(resolveUrl(input.url));
  arg = nextUrl === input.url ? input : new Request(nextUrl, input);
}
const url = typeof arg === 'string' ? arg : (arg && arg.url) || '';
const fetchInit = url.includes('/maps/vt/sxforms') ? Object.assign({}, init || {}, { cache: 'reload' }) : init;
const resp = await origFetch.call(this, arg, fetchInit);
if (url.includes('/maps/vt/sxforms') && resp.ok) {
  try {
    const ab = await resp.arrayBuffer();
    const patched = patchSxforms(new Uint8Array(ab));
    const headers = new Headers(resp.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    return new Response(patched, { status: resp.status, statusText: resp.statusText, headers });
  } catch (err) {
    console.warn('[SVT] sxforms patch failed, falling back to native style:', err);
  }
}
return resp;
  };

  try {
const xhr = new XMLHttpRequest();
xhr.open('GET', ORIG_URL, false);
xhr.send(null);
if (xhr.status >= 200 && xhr.status < 300) {
  const patchedCode = xhr.responseText
    .replace(/\\b(ea|globalThis|self)\\.location\\.href\\b/g, JSON.stringify(ORIG_URL));
  (0, eval)(patchedCode);
} else {
  origImportScripts(ORIG_URL);
}
  } catch (err) {
console.warn('[SVT] worker bootstrap fallback:', err);
try { origImportScripts(ORIG_URL); } catch (_) {}
  }
})();
`;
}

function buildCoveragePageHookSource(styleCfg) {
    // Concatenate, do not interpolate: the bootstrap source contains `${...}` templates.
    return [
        '(() => {',
        'if (window.__svtCoverageWorkerHooked || typeof Worker !== "function") return;',
        'const buildCoverageWorkerBootstrap = ' + buildCoverageWorkerBootstrap.toString() + ';',
        'const INITIAL_CFG = ' + JSON.stringify(styleCfg) + ';',
        'window.__svtCoverageWorkerHooked = true;',
        'window.__svtCoverageCfg = INITIAL_CFG;',
        'const OrigWorker = window.Worker;',
        'let ttPolicy = null;',
        'try {',
        '  if (window.trustedTypes && typeof window.trustedTypes.createPolicy === "function") {',
        '    ttPolicy = window.trustedTypes.createPolicy("svt_mc_worker_" + Math.random().toString(36).slice(2), { createScriptURL: function (s) { return s; } });',
        '  }',
        '} catch (e) {}',
        'function shouldWrapCoverageWorker(name, urlStr) {',
        '  if (/^(mc3|mcl3|mcs|mcl|mc|vtw|mvl|9ps|vt)/.test(name)) return true;',
        '  return urlStr.indexOf("wtd,b,mc") !== -1 || urlStr.indexOf("wtd,b,vtw") !== -1 || urlStr.indexOf("mapcore") !== -1 || urlStr.indexOf("/maps/") !== -1;',
        '}',
        'function WrappedWorker(scriptURL, options) {',
        '  const urlStr = scriptURL == null ? "" : String(scriptURL);',
        '  const name = (options && options.name) || "";',
        '  if (shouldWrapCoverageWorker(name, urlStr)) {',
        '    try {',
        '      const absUrl = new URL(urlStr, location.href).href;',
        '      const boot = buildCoverageWorkerBootstrap(absUrl, location.origin, window.__svtCoverageCfg || INITIAL_CFG);',
        '      const blob = new Blob([boot], { type: "text/javascript" });',
        '      const blobUrl = URL.createObjectURL(blob);',
        '      const safeUrl = ttPolicy ? ttPolicy.createScriptURL(blobUrl) : blobUrl;',
        '      const worker = new OrigWorker(safeUrl, options);',
        '      (window.__svtCoverageWorkers || (window.__svtCoverageWorkers = [])).push(worker);',
        '      return worker;',
        '    } catch (err) {',
        '      console.warn("[SVT] Worker wrap failed, using native Worker:", err);',
        '    }',
        '  }',
        '  return new OrigWorker(scriptURL, options);',
        '}',
        'WrappedWorker.prototype = OrigWorker.prototype;',
        'try { Object.setPrototypeOf(WrappedWorker, OrigWorker); } catch (e) {}',
        'window.__svtNewWorker = WrappedWorker;',
        'try {',
        '  Object.defineProperty(window, "Worker", { configurable: true, writable: true, value: WrappedWorker });',
        '} catch (e) {',
        '  window.Worker = WrappedWorker;',
        '}',
        '})();',
    ].join('\n');
}

function injectPageScript(code) {
    const parent = document.documentElement || document.head;
    if (!parent) return false;
    const el = document.createElement('script');
    const nonceEl = document.querySelector('script[nonce]');
    if (nonceEl && nonceEl.nonce) el.setAttribute('nonce', nonceEl.nonce);
    el.textContent = String(code).replace(/<\/script/gi, '<\\/script');
    parent.appendChild(el);
    el.remove();
    return true;
}

function streetViewOverlayCoreOn() {
    return typeof coreServiceOn !== 'function' || coreServiceOn('CORE_STREETVIEW_OVERLAY');
}

function roadNameLabelsHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || !CONFIG.ROAD_NAME_LABELS_VISIBILITY);
}

function roadNameLabels3dHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || !CONFIG.ROAD_NAME_LABELS_3D_VISIBILITY);
}

function groundArrowHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || CONFIG.GROUND_ARROW_VISIBILITY === false);
}

function groundCrossHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || CONFIG.GROUND_CROSS_VISIBILITY === false);
}

function geometryCursorHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || CONFIG.GEOMETRY_CURSOR_VISIBILITY === false);
}

function streetViewPoiHidden() {
    return streetViewOverlayCoreOn() && (!!isHidden || CONFIG.POI_VISIBILITY === false);
}

function installStreetViewPoiHook() {
    // Photometa slot [9] is cleared in maps-hooks.js. Non-.com Street View still
    // draws POI icons from immersive meshes, so the canvas/WebGL hook below
    // skips POI label rasterization and materialParams_BaseColor draws.
    // Do not blank immersive-augmentations tiles: they also carry 3D road names.
}

function isPaintedRoadLabelContext(ctx, offscreen) {
    try {
        if (offscreen) return false;
        const font = String(ctx && ctx.font || '');
        return !!(ctx && ctx.canvas && !ctx.canvas.isConnected
                  && ctx.shadowBlur === 4
                  && font.indexOf('80px') !== -1
                  && /arial/i.test(font));
    } catch (e) {
        return false;
    }
}

function isStereoRoadLabelContext(ctx, offscreen) {
    try {
        const font = String(ctx && ctx.font || '');
        const size = Number((font.match(/(\d+(?:\.\d+)?)px/) || [])[1] || 0);
        return !!(offscreen && size >= 100 && /google sans/i.test(font));
    } catch (e) {
        return false;
    }
}

function isStreetViewPoiLabelContext(ctx, offscreen) {
    try {
        if (!offscreen) return false;
        const font = String(ctx && ctx.font || '');
        const size = Number((font.match(/(\d+(?:\.\d+)?)px/) || [])[1] || 0);
        return size >= 12 && size <= 32 && /sans-serif/i.test(font) && !/google sans/i.test(font);
    } catch (e) {
        return false;
    }
}

function shouldBlankStreetViewLabel(ctx, offscreen) {
    if (roadNameLabelsHidden() && isPaintedRoadLabelContext(ctx, offscreen)) return true;
    if (roadNameLabels3dHidden() && isStereoRoadLabelContext(ctx, offscreen)) return true;
    if (streetViewPoiHidden() && isStreetViewPoiLabelContext(ctx, offscreen)) return true;
    return false;
}

function installStereoRoadLabelHook() {
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const patch = (proto, offscreen) => {
        if (!proto || proto.__svtStereoRoadLabelHooked) return;
        const wrapText = (name) => {
            const orig = proto[name];
            if (typeof orig !== 'function') return;
            proto[name] = function() {
                try {
                    // Keep the original string measurements. Blanking measureText
                    // makes Maps size the label canvas to 0 and getImageData throws.
                    if (shouldBlankStreetViewLabel(this, offscreen)) return;
                } catch (e) {}
                return orig.apply(this, arguments);
            };
        };
        const origGetImageData = proto.getImageData;
        if (typeof origGetImageData === 'function') {
            proto.getImageData = function(sx, sy, sw, sh) {
                const width = sw === 0 ? 1 : sw;
                const height = sh === 0 ? 1 : sh;
                if (width !== sw || height !== sh) {
                    return origGetImageData.call(this, sx, sy, width, height);
                }
                return origGetImageData.apply(this, arguments);
            };
        }
        wrapText('fillText');
        wrapText('strokeText');
        try {
            Object.defineProperty(proto, '__svtStereoRoadLabelHooked', { value: true });
        } catch (e) {
            proto.__svtStereoRoadLabelHooked = true;
        }
    };
    const stereoShadowIndex = [4, 1, 3, 4, 3, 5, 0, 4, 5, 0, 5, 2];
    const stereoShadowBuf = typeof WeakMap === 'function' ? new WeakMap() : null;
    const isStereoRoadArrowShadowDraw = (gl, count, type, offset) => {
        if (count !== 12 || type !== 5123 || typeof gl.getBufferSubData !== 'function') return false;
        const buf = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
        if (!buf) return false;
        const off = offset || 0;
        if (stereoShadowBuf) {
            const cached = stereoShadowBuf.get(buf);
            if (cached && cached.off === off) return cached.hit;
        }
        const dst = new Uint16Array(12);
        gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, off, dst);
        let hit = true;
        for (let i = 0; i < 12; i++) {
            if (dst[i] !== stereoShadowIndex[i]) {
                hit = false;
                break;
            }
        }
        if (stereoShadowBuf) stereoShadowBuf.set(buf, { off: off, hit: hit });
        return hit;
    };
    const currentPrograms = new WeakMap();
    const groundPrograms = new WeakMap();
    const poiIconPrograms = new WeakMap();
    const labelSpritePrograms = new WeakMap();
    const lastCrossMatrix = new WeakMap();
    const activeProgram = (gl) => gl.getParameter(gl.CURRENT_PROGRAM) || currentPrograms.get(gl);
    const isGroundOverlayProgram = (gl) => {
        const program = activeProgram(gl);
        if (!program) return false;
        if (!groundPrograms.has(program)) {
            // Some Maps builds do not expose the attribute as `vert`. The ground
            // overlay program is still identified by these two uniforms.
            const match = gl.getUniformLocation(program, 'matrixClipFromModel') !== null
                && gl.getUniformLocation(program, 'color') !== null;
            groundPrograms.set(program, match);
        }
        return groundPrograms.get(program);
    };
    const isPoiIconProgram = (gl) => {
        const program = activeProgram(gl);
        if (!program) return false;
        if (!poiIconPrograms.has(program)) {
            // WebGL2 POI icons use materialParams_BaseColor; 3D road names use
            // the lowercase materialParams_baseColor uniform instead.
            poiIconPrograms.set(program, gl.getUniformLocation(program, 'materialParams_BaseColor') !== null);
        }
        return poiIconPrograms.get(program);
    };
    const isWebGL2GroundCrossDraw = (gl, isArrays, count) => {
        // Other domains, and some .com sessions, draw Ground cross with
        // drawElementsInstanced count 12. Count 6 is 3D / textured labels.
        if (isArrays || count !== 12) return false;
        const program = activeProgram(gl);
        return !!(program && gl.getUniformLocation(program, 'materialParams_cameraTexture') !== null);
    };
    const readDrawColor = (gl) => {
        try {
            const program = activeProgram(gl);
            if (!program) return null;
            const loc = gl.getUniformLocation(program, 'color');
            if (loc === null) return null;
            const value = gl.getUniform(program, loc);
            return value && value.length >= 4 ? value : null;
        } catch (e) {
            return null;
        }
    };
    const readDrawMatrix = (gl) => {
        try {
            const program = activeProgram(gl);
            if (!program) return null;
            const loc = gl.getUniformLocation(program, 'matrixClipFromModel');
            if (loc === null) return null;
            const value = gl.getUniform(program, loc);
            return value && value.length >= 16 ? Array.from(value) : null;
        } catch (e) {
            return null;
        }
    };
    const colorNear = (color, r, g, b, a) => !!(color
        && Math.abs(color[0] - r) < 0.03
        && Math.abs(color[1] - g) < 0.03
        && Math.abs(color[2] - b) < 0.03
        && Math.abs(color[3] - a) < 0.03);
    const matricesClose = (a, b) => {
        if (!a || !b || a.length < 16 || b.length < 16) return false;
        for (let i = 0; i < 16; i++) {
            if (Math.abs(a[i] - b[i]) > 0.02) return false;
        }
        return true;
    };
    const rememberGroundCrossMatrix = (gl) => {
        const matrix = readDrawMatrix(gl);
        if (matrix) lastCrossMatrix.set(gl, matrix);
    };
    const isGroundCrossFan = (gl, mode, first, count) => {
        // The cross and the geometry cursor share this program. Cross fill is
        // white at alpha 0.4; cursor fill/shadow use 0.3 / 0.1. An unread color
        // must not count as the cross, or cursor fans stay visible.
        if (mode !== gl.TRIANGLE_FAN || first !== 0 || count !== 4) return false;
        if (!isGroundOverlayProgram(gl)) return false;
        const color = readDrawColor(gl);
        if (!colorNear(color, 1, 1, 1, 0.4)) return false;
        rememberGroundCrossMatrix(gl);
        return true;
    };
    const isGeometryCursorFan = (gl, mode, first, count) => {
        if (mode !== gl.TRIANGLE_FAN || first !== 0 || count !== 4) return false;
        if (!isGroundOverlayProgram(gl)) return false;
        const color = readDrawColor(gl);
        if (colorNear(color, 1, 1, 1, 0.3) || colorNear(color, 0, 0, 0, 0.1)) return true;
        // If the fill color cannot be read, still hide ground fans that are not
        // the cross. Cross fill is identified separately by alpha 0.4.
        return !color && !isGroundCrossFan(gl, mode, first, count);
    };
    const isGroundCrossOutlineDraw = (gl, isArrays, mode, count, requireCrossMatrix) => {
        if (!isArrays || mode !== gl.LINE_LOOP || count !== 4) return false;
        if (!isGroundOverlayProgram(gl)) return false;
        if (!colorNear(readDrawColor(gl), 0, 0, 0, 0.4)) return false;
        const crossMatrix = lastCrossMatrix.get(gl);
        const outlineMatrix = readDrawMatrix(gl);
        // Cursor and cross can share the same outline color. When hiding the
        // cursor, keep the loop only if it uses the cross fill matrix.
        if (requireCrossMatrix) {
            return !!(crossMatrix && outlineMatrix && matricesClose(crossMatrix, outlineMatrix));
        }
        if (crossMatrix && outlineMatrix) return matricesClose(crossMatrix, outlineMatrix);
        return true;
    };
    const isRoadLabelSpriteDraw = (gl, isArrays, mode, count) => {
        // WebGL1 draws painted road-name textures as 4-vertex TRIANGLE_STRIP quads.
        if (!isArrays || mode !== gl.TRIANGLE_STRIP || count !== 4) return false;
        const program = activeProgram(gl);
        if (!program) return true;
        if (!labelSpritePrograms.has(program)) {
            let sampler = false;
            try {
                const n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) || 0;
                for (let i = 0; i < n; i++) {
                    const info = gl.getActiveUniform(program, i);
                    if (info && (info.type === gl.SAMPLER_2D || info.type === gl.SAMPLER_CUBE)) {
                        sampler = true;
                        break;
                    }
                }
            } catch (e) {
                sampler = true;
            }
            labelSpritePrograms.set(program, sampler);
        }
        return labelSpritePrograms.get(program);
    };
    const patchChevron = (proto) => {
        if (!proto || proto.__svtStereoRoadChevronHooked) return;
        const origUseProgram = proto.useProgram;
        if (typeof origUseProgram === 'function') {
            proto.useProgram = function(program) {
                const result = origUseProgram.apply(this, arguments);
                currentPrograms.set(this, program);
                return result;
            };
        }
      const wrap = (name) => {
        const orig = proto[name];
        if (typeof orig !== 'function') return;
        proto[name] = function () {
          try {
            const isArrays = name.indexOf('drawArrays') === 0;
            const count = isArrays ? arguments[2] : arguments[1];
            const p = activeProgram(this);
            if (roadNameLabels3dHidden() && !isArrays) {
              if (count === 1950 || count === 1962) return;
              if (isStereoRoadArrowShadowDraw(this, count, arguments[2], arguments[3])) return;
            }
            if (groundArrowHidden()) {
              if (!isArrays && (count === 12 || count === 150)) return;
              if (isArrays && (count === 50 || count === 6)) return;
            }
            if (streetViewPoiHidden() && isPoiIconProgram(this)) return;
            if (groundCrossHidden()) {
              if (!isArrays && count === 6) {
                if (p.name === 86 || p.name === 89) return;
              }
              else if (isRoadLabelSpriteDraw(this, isArrays, arguments[0], count)) { }
              else if (count == 4 && (
                !isGroundCrossOutlineDraw(this, isArrays, arguments[0], count, true) &&
                !isGroundCrossFan(this, arguments[0], arguments[1], count))) return;
            }
            if (geometryCursorHidden()) {
              if (isArrays && count === 4) {
                if (isGroundCrossOutlineDraw(this, isArrays, arguments[0], count, true) ||
                  isGroundCrossFan(this, arguments[0], arguments[1], count)) return;
              }
              else {
                if ((count === 4 || count === 5)) return;
              }
            }
          } catch (e) { }
          return orig.apply(this, arguments);
        };
      };
        wrap('drawElements');
        wrap('drawElementsInstanced');
        wrap('drawArrays');
        wrap('drawArraysInstanced');
        try {
            Object.defineProperty(proto, '__svtStereoRoadChevronHooked', { value: true });
        } catch (e) {
            proto.__svtStereoRoadChevronHooked = true;
        }
    };
    patch(page.CanvasRenderingContext2D && page.CanvasRenderingContext2D.prototype, false);
    patch(page.OffscreenCanvasRenderingContext2D && page.OffscreenCanvasRenderingContext2D.prototype, true);
    patchChevron(page.WebGLRenderingContext && page.WebGLRenderingContext.prototype);
    patchChevron(page.WebGL2RenderingContext && page.WebGL2RenderingContext.prototype);
}

function coverageStyleNeedsHook(styleCfg) {
    const cfg = styleCfg || getCoverageStyleConfig();
    const filterActive = cfg.filter && cfg.filter !== 'all';
    if (typeof coreServiceOn === 'function') {
        if (coreServiceOn('CORE_COVERAGE_STYLE')) return true;
        return coreServiceOn('CORE_COVERAGE_FILTER') && filterActive;
    }
    return cfg.enabled !== false || filterActive;
}

function installCoverageStyleWorkerHook() {
    const styleCfg = getCoverageStyleConfig();
    if (!coverageStyleNeedsHook(styleCfg)) return;
    const page = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    if (page.__svtCoverageWorkerHooked || typeof page.Worker !== 'function') return;

    const code = buildCoveragePageHookSource(styleCfg);
    const attempt = () => {
        if (page.__svtCoverageWorkerHooked) return;
        try { injectPageScript(code); } catch (e) {}
        if (page.__svtCoverageWorkerHooked) return;
        const OrigWorker = page.Worker;
        if (typeof OrigWorker !== 'function') return;
        let ttPolicy = null;
        try {
            if (page.trustedTypes && typeof page.trustedTypes.createPolicy === 'function') {
                ttPolicy = page.trustedTypes.createPolicy('svt_mc_worker_fallback', { createScriptURL: (s) => s });
            }
        } catch (e) {}
        const WrappedWorker = function(scriptURL, options) {
            const urlStr = scriptURL == null ? '' : String(scriptURL);
            const name = (options && options.name) || '';
            if (/^(mc3|mcl3|mcs|mcl|mc|vtw|mvl|9ps|vt)/.test(name) || urlStr.includes('wtd,b,mc') || urlStr.includes('wtd,b,vtw') || urlStr.includes('mapcore') || urlStr.includes('/maps/')) {
                try {
                    const absUrl = new page.URL(urlStr, page.location.href).href;
                    const boot = buildCoverageWorkerBootstrap(absUrl, page.location.origin, getCoverageStyleConfig());
                    const blob = new page.Blob([boot], { type: 'text/javascript' });
                    const blobUrl = page.URL.createObjectURL(blob);
                    const safeUrl = ttPolicy ? ttPolicy.createScriptURL(blobUrl) : blobUrl;
                    const worker = new OrigWorker(safeUrl, options);
                    (page.__svtCoverageWorkers || (page.__svtCoverageWorkers = [])).push(worker);
                    return worker;
                } catch (e) {
                    console.warn('[SVT] Worker wrap failed, using native Worker:', e);
                }
            }
            return new OrigWorker(scriptURL, options);
        };
        WrappedWorker.prototype = OrigWorker.prototype;
        try { Object.setPrototypeOf(WrappedWorker, OrigWorker); } catch (e) {}
        page.Worker = WrappedWorker;
        page.__svtNewWorker = WrappedWorker;
        page.__svtCoverageWorkerHooked = true;
    };
    if (document.documentElement || document.head) {
        attempt();
    } else {
        const obs = new MutationObserver(() => {
            if (document.documentElement || document.head) {
                obs.disconnect();
                attempt();
            }
        });
        obs.observe(document, { childList: true, subtree: true });
    }
}

const svvCcOriginal = new WeakMap();
function mutateSvvLayerCc(layerObj, newCcValue) {
    if (!layerObj || typeof layerObj !== 'object') return false;
    let mutated = false;
    const writeCc = (node, index) => {
        if (!svvCcOriginal.has(node)) svvCcOriginal.set(node, node[index]);
        const next = newCcValue == null ? svvCcOriginal.get(node) : newCcValue;
        if (node[index] !== next) {
            node[index] = next;
            mutated = true;
        }
    };
    const visit = (node, depth) => {
        if (!node || typeof node !== 'object' || depth > 5) return;
        if (Array.isArray(node)) {
            // Direct JSPB pair: ["cc", "!1m3..."] or [null, "cc", "!1m3..."]
            if (node[0] === 'cc' && typeof node[1] === 'string') {
                writeCc(node, 1);
                return;
            }
            if (node[1] === 'cc' && typeof node[2] === 'string') {
                writeCc(node, 2);
                return;
            }
            for (let i = 0; i < node.length; i++) visit(node[i], depth + 1);
            return;
        }
        for (const key of Object.keys(node)) {
            const val = node[key];
            if (val && typeof val === 'object') visit(val, depth + 1);
        }
    };
    visit(layerObj, 0);
    return mutated;
}

function isSvvLayerObject(layerObj) {
    if (!layerObj || typeof layerObj !== 'object') return false;
    for (const key of Object.keys(layerObj)) {
        const val = layerObj[key];
        if (Array.isArray(val) && (val[1] === 'svv' || val[2] === 'svv')) return true;
    }
    return false;
}

let coveragePzbHookInstalled = false;
let coverageLayerSpecHookInstalled = false;
function applyCoverageFilterValue(value) {
    const filter = getCoverageStyleConfig().filter;
    if (value == null) return value;
    if (filter === 'off') {
        if (Array.isArray(value) && value.some(isSvvLayerObject)) return [];
        if (value && value.ui === 'svv') return { ui: 'svv', Yi: undefined };
        return value;
    }
    const cc = (!filter || filter === 'all') ? null : SV_CC_FILTERS[filter];
    if (filter && filter !== 'all' && !cc) return value;
    const paint = (node) => { if (node) mutateSvvLayerCc(node, cc); };
    if (Array.isArray(value)) {
        for (const layer of value) {
            if (isSvvLayerObject(layer)) paint(layer);
        }
    } else if (typeof value === 'object') {
        if (value.ui === 'svv' || isSvvLayerObject(value)) paint(value);
        if (value.Yi) paint(value.Yi);
    }
    return value;
}
function wrapCoverageFilterFn(ns, key, fn) {
    const origFn = fn;
    ns[key] = function(...args) {
        try {
            for (const arg of args) applyCoverageFilterValue(arg);
        } catch (e) {}
        let res = origFn.apply(this, args);
        try { res = applyCoverageFilterValue(res); } catch (e) {}
        return res;
    };
}
function tryInstallCoverageLayerFilterHook() {
    if (coveragePzbHookInstalled) return true;
    const ns = unsafeWindow._;
    if (!ns || typeof ns !== 'object') return false;
    for (const key of Object.keys(ns)) {
        const fn = ns[key];
        if (typeof fn !== 'function' || fn.__svtCoverageWrapped) continue;
        let src = '';
        try { src = Function.prototype.toString.call(fn); } catch (e) { continue; }
        const isPzb = !coveragePzbHookInstalled && src.length < 2500 && src.includes('"svv"') && src.includes('"cc"') && src.includes('"svl"') && src.includes('case 5:');
        const isLayerSpec = !coverageLayerSpecHookInstalled && (
            (src.includes('c==="svv"') && src.includes('Lzc(') && src.includes('"traffic"'))
            || (src.includes('_.aBb(') && src.includes('oBb') && src.length < 2500)
        );
        if (!isPzb && !isLayerSpec) continue;
        wrapCoverageFilterFn(ns, key, fn);
        ns[key].__svtCoverageWrapped = true;
        if (isPzb) coveragePzbHookInstalled = true;
        if (isLayerSpec) coverageLayerSpecHookInstalled = true;
        if (coveragePzbHookInstalled) return true;
    }
    return coveragePzbHookInstalled;
}

function startCoverageLayerFilterWatch() {
    if (tryInstallCoverageLayerFilterHook()) return;
    let attempts = 0;
    const timer = setInterval(() => {
        attempts++;
        if (tryInstallCoverageLayerFilterHook() || attempts > 80) {
            clearInterval(timer);
        }
    }, 250);
}

startCoverageLayerFilterWatch();
