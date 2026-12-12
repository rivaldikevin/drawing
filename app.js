/* Drawing — jiplak gambar dari HP ke kertas */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const PFX = 'drawing.';
  const VERSION = '1.0';

  /* ---------- ikon ---------- */
  const I = {
    back: '<path d="M15 5l-7 7 7 7"/>', image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 9"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>', light: '<rect x="6" y="7" width="12" height="14" rx="2"/><path d="M12 1.8v2.4M4.4 4.6l1.6 1.6M19.6 4.6L18 6.2M9 12h6M9 16h4"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>', results: '<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    torch: '<path d="M8 3h8l-1 6H9z"/><path d="M9 9h6v12H9z"/><path d="M12 13v3"/>', torchOff: '<path d="M8 3h8l-1 6H9z"/><path d="M9 9h6v12H9z"/><path d="M3 3l18 18"/>',
    grid: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.8"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', fullExit: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    rotL: '<path d="M4 4v5h5"/><path d="M5.5 14a7 7 0 1 0 1.8-6.4L4 9"/>', rotR: '<path d="M20 4v5h-5"/><path d="M18.5 14a7 7 0 1 1-1.8-6.4L20 9"/>',
    flipH: '<path d="M12 3v18" stroke-dasharray="2 3"/><path d="M9 7L4 17h5zM15 7l5 10h-5z"/>', flipV: '<path d="M3 12h18" stroke-dasharray="2 3"/><path d="M7 9l10-5v5zM7 15l10 5v-5z"/>',
    swap: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M9.2 13.5a3 3 0 0 1 5.2-2.3M14.8 12.5a3 3 0 0 1-5.2 2.3M14.4 9.6v1.6h-1.6M9.6 16.4v-1.6h1.6"/>',
    crop: '<path d="M6 2v15a1 1 0 0 0 1 1h15"/><path d="M2 6h15a1 1 0 0 1 1 1v15"/>', reset: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>', compare: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 2v20"/>',
    pencil: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>', move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>', photo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>'
  };
  const ic = (n, extra) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${extra || ''}>${I[n] || ''}</svg>`;

  /* ---------- pengaturan ---------- */
  const DEF = { theme: 'auto', wake: true, vibrate: true, tlEvery: 2, tlGuide: false };
  const SET = (() => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(PFX + 'settings') || '{}')); } catch (e) { return Object.assign({}, DEF); } })();
  const saveSet = () => { try { localStorage.setItem(PFX + 'settings', JSON.stringify(SET)); } catch (e) { /* penyimpanan penuh */ } };
  const mqDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme() {
    const t = SET.theme === 'auto' ? (mqDark && mqDark.matches ? 'dark' : 'light') : SET.theme;
    document.documentElement.dataset.theme = t;
    const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0F231D' : '#F1F4F0';
  }
  if (mqDark) (mqDark.addEventListener ? mqDark.addEventListener('change', applyTheme) : mqDark.addListener(applyTheme));
  applyTheme();
  const buzz = p => { if (SET.vibrate && navigator.vibrate) { try { navigator.vibrate(p || 25); } catch (e) { /* tidak didukung */ } } };

  /* ---------- pesan singkat, jendela, tanda sibuk ---------- */
  let toastT = 0;
  function toast(msg, act, fn) {
    const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button type="button">${esc(act)}</button>` : ''}`;
    if (act) t.querySelector('button').onclick = () => { t.classList.remove('on'); fn(); };
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 5200 : 3000);
  }
  function modal(html, onOpen, opts) {
    const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(m);
    const fixed = opts && opts.fixed;
    const close = () => { m.remove(); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape' && !fixed) close(); };
    m.addEventListener('click', e => { if (e.target === m && !fixed) close(); }); document.addEventListener('keydown', key);
    if (onOpen) onOpen(m, close);
    const f = m.querySelector('button'); if (f) f.focus();
    return close;
  }
  function ask(title, text, okLabel, danger) {
    return new Promise(ok => {
      modal(`<h3>${esc(title)}</h3><p>${esc(text)}</p><div class="acts"><button class="btn" data-v="0">Batal</button><button class="btn ${danger ? '' : 'main'}" data-v="1" ${danger ? 'style="background:var(--rec);border-color:var(--rec);color:#fff"' : ''}>${esc(okLabel)}</button></div>`,
        (m, close) => { m.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { close(); ok(b.dataset.v === '1'); } }); });
    });
  }
  function busy(text) { const b = document.createElement('div'); b.className = 'busy'; b.innerHTML = `<span>${esc(text)}</span>`; document.body.appendChild(b); return () => b.remove(); }
  const safe = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); toast('Ada yang tidak berjalan. Coba sekali lagi.'); } };

  /* ---------- penyimpanan gambar & hasil (IndexedDB) ---------- */
  const DB = (() => {
    let p = null;
    const open = () => p || (p = new Promise((ok, no) => {
      const r = indexedDB.open('drawing', 1);
      r.onupgradeneeded = () => { const d = r.result; for (const s of ['images', 'recent', 'results']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      r.onsuccess = () => ok(r.result); r.onerror = () => { p = null; no(r.error); };
    }));
    const tx = (s, mode, f) => open().then(d => new Promise((ok, no) => {
      const t = d.transaction(s, mode), req = f(t.objectStore(s));
      t.oncomplete = () => ok(req ? req.result : undefined); t.onerror = () => no(t.error); t.onabort = () => no(t.error);
    }));
    return { put: (s, o) => tx(s, 'readwrite', st => st.put(o)), get: (s, k) => tx(s, 'readonly', st => st.get(k)), all: s => tx(s, 'readonly', st => st.getAll()), keys: s => tx(s, 'readonly', st => st.getAllKeys()), del: (s, k) => tx(s, 'readwrite', st => st.delete(k)), clear: s => tx(s, 'readwrite', st => st.clear()) };
  })();
  let persistAsked = false;
  const askPersist = () => { if (persistAsked) return; persistAsked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* abaikan */ } };

  /* ---------- gambar ---------- */
  const COLORS = [['hitam', 'Hitam', [30, 34, 36]], ['merah', 'Merah', [224, 72, 62]], ['biru', 'Biru', [47, 107, 255]]];
  const rgbOf = k => (COLORS.find(c => c[0] === k) || COLORS[0])[2];
  const LEVEL_C = { Mudah: '#3FA36B', Sedang: '#E3B53A', Sulit: '#E0483E' };
  let P = null;          // proyek yang sedang dibuka (pengaturan gambar)
  let ORIG = null;       // kanvas gambar asli (sebelum dipotong)
  let SRC = null;        // kanvas gambar yang dijiplak (sesudah dipotong, maks 1600 px)
  let PV = 0;            // versi sumber
  const U = { tab: 'gambar', locked: false, sheetMin: false, cropFrom: 'new', lbLocked: false, homeDrawn: false };

  function newProject(o) {
    return Object.assign({ id: uid(), name: 'Gambar', kind: 'img', sid: null, imgId: null, crop: null, style: 'sketsa', opacity: 0.6, color: 'hitam', custom: Object.assign({}, DImg.DEF_CUSTOM), tf: null, ltf: null, grid: 0 }, o);
  }
  function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function scaled(src, maxSide, rect) {
    const r = rect || { x: 0, y: 0, w: src.width, h: src.height }, k = Math.min(1, maxSide / Math.max(r.w, r.h));
    const c = canvasOf(r.w * k, r.h * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height); return c;
  }
  const toBlob = (c, type, q) => new Promise(ok => c.toBlob(ok, type || 'image/jpeg', q || 0.9));
  async function fileToCanvas(file) {
    let src;
    if (window.createImageBitmap) { try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { src = null; } }
    if (!src) src = await new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(file); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('gambar')); }; im.src = u; });
    const c = scaled(src, 2400); if (src.close) src.close(); return c;
  }
  async function blobToCanvas(blob) {
    if (window.createImageBitmap) { const b = await createImageBitmap(blob); const c = scaled(b, 2400); b.close(); return c; }
    return fileToCanvas(blob);
  }

  /* ---------- pengolah di latar belakang ---------- */
  const WK = (() => {
    let w = null, seq = 0; const pend = new Map();
    try { w = new Worker('worker.js'); w.onmessage = e => { const f = pend.get(e.data.id); if (f) { pend.delete(e.data.id); f(e.data); } }; w.onerror = () => { w = null; for (const f of pend.values()) f({ err: 'worker' }); pend.clear(); }; } catch (e) { w = null; }
    let local = null;
    const call = (msg, tr) => new Promise(ok => { const id = ++seq; pend.set(id, ok); w.postMessage(Object.assign({ id }, msg), tr || []); });
    return {
      async load(c) {
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height);
        local = { w: c.width, h: c.height, data: d.data };
        if (w) { const copy = d.data.slice().buffer; const r = await call({ type: 'load', w: c.width, h: c.height, buf: copy }, [copy]); if (r.err) w = null; }
      },
      async render(style, rgb, opt) {
        if (w) { const r = await call({ type: 'render', style, rgb, opt }); if (!r.err) return new ImageData(new Uint8ClampedArray(r.buf), r.w, r.h); }
        return new ImageData(DImg.render(style, local.data, local.w, local.h, rgb, opt), local.w, local.h);
      }
    };
  })();

  let thumbs = {}, procKey = '', procBusy = false, procAgain = false, procImg = null;
  const cache = new Map();
  const keyOf = () => `${PV}|${P.style}|${P.style === 'asli' ? '' : P.color}|${P.style === 'kustom' ? JSON.stringify(P.custom) : ''}`;
  async function setSource() {
    SRC = scaled(ORIG, 1600, P.crop); PV++; thumbs = {}; cache.clear(); procKey = ''; procImg = null;
    await WK.load(SRC);
    makeThumbs();
    await refreshOverlay();
  }
  function makeThumbs() {
    const t = scaled(SRC, 140), d = t.getContext('2d').getImageData(0, 0, t.width, t.height);
    for (const [k] of DImg.STYLES) {
      const out = DImg.render(k, d.data, t.width, t.height, [30, 34, 36], P.custom), c = canvasOf(t.width, t.height), x = c.getContext('2d');
      x.putImageData(new ImageData(out, t.width, t.height), 0, 0);
      const bg = canvasOf(t.width, t.height), y = bg.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, bg.width, bg.height); y.drawImage(c, 0, 0);
      thumbs[k] = bg.toDataURL('image/jpeg', 0.8);
    }
  }
  async function refreshOverlay() {
    if (!SRC) return;
    if (procBusy) { procAgain = true; return; }
    const key = keyOf(); if (key === procKey && procImg) { paintOverlay(); return; }
    procBusy = true;
    let done = null; const slow = setTimeout(() => { done = busy('Mengolah gambar…'); }, 350);
    try {
      let img = cache.get(key);
      if (!img) { img = await WK.render(P.style, rgbOf(P.color), P.custom); cache.set(key, img); while (cache.size > 2) cache.delete(cache.keys().next().value); }
      procImg = img; procKey = key; paintOverlay();
    } finally { clearTimeout(slow); if (done) done(); procBusy = false; }
    if (procAgain) { procAgain = false; await refreshOverlay(); }
  }
  function paintOverlay() {
    for (const id of ['#ov', '#lbc']) { const c = $(id); if (!procImg) continue; if (c.width !== procImg.width || c.height !== procImg.height) { c.width = procImg.width; c.height = procImg.height; } c.getContext('2d').putImageData(procImg, 0, 0); }
    layoutAll();
  }

  /* ---------- posisi gambar di atas kamera ---------- */
  function fitBase(stage, reserveBottom, reserveTop) {
    const sw = stage.clientWidth, sh = stage.clientHeight, ah = Math.max(120, sh - reserveBottom - reserveTop);
    const k = Math.min(sw * 0.88 / SRC.width, ah * 0.9 / SRC.height);
    return { bw: SRC.width * k, bh: SRC.height * k, x: 0, y: (reserveTop - reserveBottom) / 2, s: 1, r: 0, fx: 1, fy: 1, pv: PV };
  }
  function sheetH() { const s = $('#sheet'); return s && !U.locked && s.offsetParent !== null ? s.offsetHeight : 0; }
  function layout(stage, wrap, tf) {
    const sw = stage.clientWidth, sh = stage.clientHeight;
    wrap.style.width = tf.bw + 'px'; wrap.style.height = tf.bh + 'px';
    wrap.style.transform = `translate(${(sw - tf.bw) / 2 + tf.x}px,${(sh - tf.bh) / 2 + tf.y}px) rotate(${tf.r}deg) scale(${tf.s * tf.fx},${tf.s * tf.fy})`;
  }
  // gambar baru (atau hasil potongan baru) dipasang di tengah area yang terlihat
  const badTf = t => !t || !(t.bw > 0 && t.bh > 0) || Math.abs(t.bw / t.bh - SRC.width / SRC.height) > 0.01;
  function ensureTf() {
    if (!SRC || !P) return;
    if (cur === 'trace' && badTf(P.tf) && $('#stage').clientWidth) P.tf = fitBase($('#stage'), sheetH() || Math.round(innerHeight * 0.38), 64);
    if (cur === 'light' && badTf(P.ltf) && $('#lbStage').clientWidth) P.ltf = fitBase($('#lbStage'), 0, 0);
  }
  function layoutAll() {
    if (!SRC || !P) return;
    ensureTf();
    if (cur === 'trace' && P.tf) { layout($('#stage'), $('#ovw'), P.tf); $('#ov').style.opacity = P.opacity; drawGrid($('#grid')); }
    if (cur === 'light' && P.ltf) { layout($('#lbStage'), $('#lbw'), P.ltf); $('#lbc').style.opacity = 1; drawGrid($('#lbgrid')); }
  }
  function drawGrid(svg) {
    const n = +P.grid || 0;
    if (!n || !SRC) { svg.innerHTML = ''; return; }
    const W = SRC.width, H = SRC.height, cell = W / n; let d = '';
    for (let i = 1; i < n; i++) d += `M${(i * cell).toFixed(1)} 0V${H}`;
    for (let y = cell; y < H - 0.5; y += cell) d += `M0 ${y.toFixed(1)}H${W}`;
    const col = P.color === 'biru' ? '#E0483E' : '#2F6BFF';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none');
    svg.innerHTML = `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".85"/><path d="${d}" fill="none" stroke="${col}" stroke-width="1.4" vector-effect="non-scaling-stroke" opacity=".75"/>`;
  }
  // geser satu jari, cubit & putar dua jari
  function gestures(stage, getTf, isLocked, onChange, onEnd) {
    const pts = new Map(); let g0 = null;
    const begin = () => {
      const a = [...pts.values()], tf = getTf(); if (!tf) { g0 = null; return; }
      g0 = { tf: Object.assign({}, tf) };
      if (a.length >= 2) { g0.m = { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; g0.d = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) || 1; g0.a = Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x); }
      else if (a.length === 1) g0.p = a[0];
    };
    stage.addEventListener('pointerdown', e => {
      if (isLocked() || !getTf() || e.target.closest('button,a,input,.camMsg')) return;
      try { stage.setPointerCapture(e.pointerId); } catch (x) { /* abaikan */ }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); begin();
    });
    stage.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId) || !g0) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const a = [...pts.values()], tf = getTf(), r = stage.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (a.length >= 2 && g0.m) {
        const m = { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }, d = Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) || 1, ang = Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x);
        const k = clamp(g0.tf.s * d / g0.d, 0.05, 12) / g0.tf.s, dA = ang - g0.a, cos = Math.cos(dA), sin = Math.sin(dA);
        const vx = (cx + g0.tf.x - g0.m.x) * k, vy = (cy + g0.tf.y - g0.m.y) * k;
        tf.x = m.x + vx * cos - vy * sin - cx; tf.y = m.y + vx * sin + vy * cos - cy;
        tf.s = g0.tf.s * k; let rr = g0.tf.r + dA * 180 / Math.PI; while (rr > 180) rr -= 360; while (rr < -180) rr += 360; tf.r = rr;
      } else if (a.length === 1 && g0.p) { tf.x = g0.tf.x + a[0].x - g0.p.x; tf.y = g0.tf.y + a[0].y - g0.p.y; }
      onChange();
    });
    const end = e => { if (!pts.delete(e.pointerId)) return; begin(); if (!pts.size && onEnd) onEnd(); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  }

  /* ---------- kamera ---------- */
  const CAM = { stream: null, track: null, facing: 'environment', caps: {}, hwZoom: false, zoom: 1, torch: false, bright: 100, contrast: 100, devices: 0, err: '', seq: 0 };
  async function camStart() {
    camStop();
    const my = CAM.seq, v = $('#cam'), msg = $('#camMsg');
    const stale = () => my !== CAM.seq || cur !== 'trace' || document.hidden;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { camFail('nosupport'); return; }
    let s = null;
    try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: CAM.facing }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); }
    catch (e) {
      if (stale()) return;
      if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) { camFail('denied'); return; }
      try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: true }); } catch (e2) { if (!stale()) camFail(camErrKind(e2)); return; }
    }
    // layar sudah berganti atau kamera sudah diminta ulang: matikan kamera yang terlambat datang ini
    if (stale()) { s.getTracks().forEach(t => t.stop()); return; }
    CAM.stream = s; CAM.track = s.getVideoTracks()[0]; CAM.err = '';
    CAM.caps = CAM.track && CAM.track.getCapabilities ? CAM.track.getCapabilities() : {};
    CAM.hwZoom = !!(CAM.caps.zoom && CAM.caps.zoom.max > CAM.caps.zoom.min);
    try { CAM.devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput').length; } catch (e) { CAM.devices = 1; }
    if (stale()) return;
    v.srcObject = s; msg.hidden = true; $('#stage').classList.remove('nocam');
    try { await v.play(); } catch (e) { /* diputar otomatis setelah siap */ }
    if (stale()) return;
    if (CAM.torch) await setTorch(true, true);
    await setZoom(CAM.zoom, true); camFilter(); updTop(); if (U.tab === 'kamera') renderTab();
  }
  function camErrKind(e) {
    const n = e && e.name;
    if (n === 'NotAllowedError' || n === 'SecurityError') return 'denied';
    if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') return 'busy';
    if (n === 'NotSupportedError' || n === 'TypeError') return 'nosupport';
    return 'none';
  }
  function camStop() { CAM.seq++; if (CAM.stream) CAM.stream.getTracks().forEach(t => t.stop()); CAM.stream = null; CAM.track = null; const v = $('#cam'); if (v) v.srcObject = null; }
  function camFail(kind) {
    CAM.err = kind; const m = $('#camMsg');
    const txt = { denied: ['Kamera belum diizinkan', 'Ketuk ikon gembok atau ikon pengaturan di samping alamat situs, pilih Izin, lalu izinkan Kamera. Kalau aplikasi sudah dipasang, tekan lama ikon Drawing, pilih Info aplikasi, lalu Izin.'], none: ['Kamera tidak ditemukan', 'HP ini tidak memberikan akses kamera. Kamu tetap bisa memakai mode lightbox.'], nosupport: ['Kamera tidak bisa dipakai di sini', 'Buka Drawing dengan Chrome di HP Android, atau pakai mode lightbox.'], busy: ['Kamera sedang dipakai aplikasi lain', 'Tutup aplikasi lain yang memakai kamera, misalnya aplikasi Kamera atau video call, lalu tekan Coba lagi.'] }[kind];
    m.innerHTML = `<b>${txt[0]}</b>${txt[1]}<div class="btns"><button class="btn sm main" data-a="retry">Coba lagi</button><button class="btn sm" data-a="light">Mode lightbox</button></div>`;
    m.hidden = false; $('#stage').classList.add('nocam'); updTop();
  }
  async function setTorch(on, quiet) {
    if (!CAM.track || !CAM.caps.torch) { if (!quiet) toast('Senter tidak tersedia di kamera ini.'); CAM.torch = false; updTop(); return; }
    try { await CAM.track.applyConstraints({ advanced: [{ torch: !!on }] }); CAM.torch = !!on; } catch (e) { CAM.torch = false; if (!quiet) toast('Senter tidak bisa dinyalakan.'); }
    updTop();
  }
  async function setZoom(z, quiet) {
    const v = $('#cam');
    if (CAM.hwZoom) {
      const c = CAM.caps.zoom; z = clamp(z, c.min, Math.min(c.max, c.min * 8)); CAM.zoom = z; v.style.transform = '';
      try { await CAM.track.applyConstraints({ advanced: [{ zoom: z }] }); } catch (e) { if (!quiet) toast('Kamera tidak bisa diperbesar.'); }
    } else { CAM.zoom = clamp(z, 1, 3); v.style.transform = CAM.zoom > 1 ? `scale(${CAM.zoom})` : ''; }
  }
  const digitalZoom = () => CAM.hwZoom ? 1 : CAM.zoom;
  function camFilter() { $('#cam').style.filter = CAM.bright === 100 && CAM.contrast === 100 ? '' : `brightness(${CAM.bright}%) contrast(${CAM.contrast}%)`; }
  // ambil bagian kamera yang terlihat di layar
  function grabFrame(maxSide) {
    const v = $('#cam'), st = $('#stage'); if (!v.videoWidth || !CAM.stream) return null;
    const sw = st.clientWidth, sh = st.clientHeight, vw = v.videoWidth, vh = v.videoHeight, sc = Math.max(sw / vw, sh / vh) * digitalZoom();
    const cw = Math.min(vw, sw / sc), ch = Math.min(vh, sh / sc), k = Math.min(1, maxSide / Math.max(cw, ch));
    const c = canvasOf(cw * k, ch * k), x = c.getContext('2d');
    if (CAM.bright !== 100 || CAM.contrast !== 100) x.filter = `brightness(${CAM.bright}%) contrast(${CAM.contrast}%)`;
    x.drawImage(v, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, c.width, c.height);
    return c;
  }
  // gambar panduan ikut direkam (pilihan di Pengaturan)
  function drawGuideOn(c) {
    const st = $('#stage'), k = c.width / st.clientWidth, tf = P.tf, x = c.getContext('2d');
    x.save(); x.filter = 'none'; x.globalAlpha = P.opacity; x.scale(k, k);
    x.translate(st.clientWidth / 2 + tf.x, st.clientHeight / 2 + tf.y); x.rotate(tf.r * Math.PI / 180); x.scale(tf.s * tf.fx, tf.s * tf.fy);
    x.drawImage($('#ov'), -tf.bw / 2, -tf.bh / 2, tf.bw, tf.bh); x.restore();
  }

  /* ---------- layar tetap menyala ---------- */
  let wake = null;
  async function wakeOn() { if (!SET.wake || !('wakeLock' in navigator) || document.hidden) return; try { if (!wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { wake = null; } }
  function wakeOff() { if (wake) { try { wake.release(); } catch (e) { /* abaikan */ } wake = null; } }

  /* ---------- time-lapse ---------- */
  const TL = { on: false, frames: [], every: 2000, timer: 0, elapsed: 0, last: 0, lastShot: -1e9, shooting: false };
  const mmss = ms => { const s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function tlStart() {
    if (!CAM.stream) { toast('Nyalakan kamera dulu untuk merekam.'); return; }
    Object.assign(TL, { on: true, frames: [], every: (+SET.tlEvery || 2) * 1000, elapsed: 0, last: performance.now(), lastShot: -1e9 });
    TL.timer = setInterval(tlTick, 250); tlTick(); updTop(); buzz(30);
    toast('Merekam time-lapse. Ketuk tombol rekam lagi untuk berhenti.');
  }
  function tlTick() {
    const now = performance.now();
    if (document.hidden || !CAM.stream) { TL.last = now; return; }
    TL.elapsed += now - TL.last; TL.last = now;
    if (TL.elapsed - TL.lastShot >= TL.every) tlShot();
    const t = mmss(TL.elapsed); $('#tRecT').textContent = t; $('#tRecT2').textContent = t;
  }
  async function tlShot() {
    if (TL.shooting) return; TL.shooting = true; TL.lastShot = TL.elapsed;
    try {
      const c = grabFrame(1080); if (!c) return;
      if (SET.tlGuide && P.tf) drawGuideOn(c);
      const b = await toBlob(c, 'image/jpeg', 0.8); if (!b || !TL.on) return;
      TL.frames.push(b);
      // rekaman panjang: setiap gambar kedua dibuang dan jeda digandakan, supaya memori HP tetap aman
      if (TL.frames.length >= 600) { TL.frames = TL.frames.filter((_, i) => i % 2 === 0); TL.every *= 2; }
    } finally { TL.shooting = false; }
  }
  async function tlStop() {
    if (!TL.on) return;
    clearInterval(TL.timer); TL.on = false; updTop(); buzz([20, 40, 20]);
    const frames = TL.frames; TL.frames = [];
    if (frames.length < 3) { toast('Rekaman terlalu singkat. Rekam minimal beberapa detik.'); return; }
    let close = null, bar = null;
    close = modal(`<h3>Membuat video time-lapse</h3><p>Biarkan layar tetap menyala sampai selesai.</p><div class="prog"><i></i></div><p class="note" id="tlInfo">${frames.length} gambar</p>`, m => { bar = m.querySelector('.prog i'); }, { fixed: true });
    try {
      const v = await renderVideo(frames, p => { if (bar) bar.style.width = Math.round(p * 100) + '%'; });
      const thumb = await thumbOf(frames[frames.length - 1]);
      const r = { id: uid(), kind: 'video', blob: v.blob, mime: v.mime, name: P ? P.name : 'Video', created: Date.now(), thumb, secs: v.secs };
      await DB.put('results', r); askPersist(); close();
      toast('Video time-lapse disimpan di Hasil.', 'Lihat', () => { location.hash = '#/hasil/' + r.id; });
    } catch (e) {
      console.error(e); close();
      toast(e && e.message === 'norec' ? 'HP ini belum bisa membuat video. Coba perbarui Chrome.' : 'Video gagal dibuat. Coba rekam lagi.');
    }
  }
  async function renderVideo(frames, onProg) {
    const mime = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
    if (!mime) throw new Error('norec');
    const first = await createImageBitmap(frames[0]), W = first.width & ~1, H = first.height & ~1;
    const c = canvasOf(W, H), x = c.getContext('2d'), fps = frames.length < 120 ? 12 : 24;
    const paint = b => { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); const k = Math.min(W / b.width, H / b.height), w = b.width * k, h = b.height * k; x.drawImage(b, (W - w) / 2, (H - h) / 2, w, h); };
    paint(first);
    const stream = c.captureStream(fps), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5000000 }), chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(r => { rec.onstop = r; });
    rec.start(500);
    const dt = 1000 / fps, total = frames.length + fps; let next = performance.now() + dt, bmp = first;
    for (let i = 0; i < total; i++) {
      if (i > 0 && i < frames.length) { const nb = await createImageBitmap(frames[i]); bmp.close(); bmp = nb; paint(bmp); }
      else if (i >= frames.length) paint(bmp); // tahan gambar terakhir sekitar 1 detik
      onProg((i + 1) / total);
      const wait = next - performance.now(); if (wait > 0) await sleep(wait); next += dt;
    }
    bmp.close(); await sleep(dt * 2); rec.stop(); await stopped; stream.getTracks().forEach(t => t.stop());
    return { blob: new Blob(chunks, { type: mime.split(';')[0] }), mime: mime.split(';')[0], secs: total / fps };
  }
  async function thumbOf(blobOrCanvas, side) {
    const src = blobOrCanvas instanceof Blob ? await createImageBitmap(blobOrCanvas) : blobOrCanvas;
    const c = scaled(src, side || 360); if (src.close) src.close();
    return c.toDataURL('image/jpeg', 0.78);
  }

  /* ---------- foto hasil ---------- */
  async function takePhoto() {
    const c = grabFrame(2400); if (!c) { toast('Kamera belum siap.'); return; }
    const st = $('#stage'); st.animate && st.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 260 });
    buzz(30);
    const blob = await toBlob(c, 'image/jpeg', 0.9), srcC = scaled(SRC, 1400), bg = canvasOf(srcC.width, srcC.height), y = bg.getContext('2d');
    y.fillStyle = '#fff'; y.fillRect(0, 0, bg.width, bg.height); y.drawImage(srcC, 0, 0);
    const src = await toBlob(bg, 'image/jpeg', 0.88);
    const sw = st.clientWidth, tf = P.tf;
    const box = tf ? { cx: (sw / 2 + tf.x) / sw, cy: (st.clientHeight / 2 + tf.y) / st.clientHeight, w: tf.bw * tf.s / sw, h: tf.bh * tf.s / sw, r: tf.r, fx: tf.fx, fy: tf.fy } : null;
    const r = { id: uid(), kind: 'photo', blob, src, box, mime: 'image/jpeg', name: P.name, created: Date.now(), thumb: await thumbOf(c) };
    await DB.put('results', r); askPersist();
    toast('Foto hasil disimpan.', 'Bandingkan', () => { location.hash = '#/hasil/' + r.id + '/banding'; });
  }

  /* ---------- riwayat ---------- */
  let recentT = 0;
  function saveRecentSoon() { clearTimeout(recentT); recentT = setTimeout(saveRecent, 700); }
  async function saveRecent() {
    if (!P || !SRC) return;
    try {
      const old = await DB.get('recent', P.id), sig = (P.imgId || P.sid) + '|' + JSON.stringify(P.crop);
      const thumb = old && old.sig === sig && old.thumb ? old.thumb : await thumbOf(SRC, 300);
      await DB.put('recent', { id: P.id, p: JSON.parse(JSON.stringify(P)), thumb, sig, used: Date.now() });
      if (old) return; // daftar hanya perlu dirapikan saat ada gambar baru
      const all = (await DB.all('recent')).sort((a, b) => b.used - a.used);
      for (const r of all.slice(12)) await DB.del('recent', r.id);
      const keep = new Set(all.slice(0, 12).map(r => r.p.imgId).filter(Boolean));
      for (const k of await DB.keys('images')) if (!keep.has(k)) await DB.del('images', k);
    } catch (e) { console.error(e); }
  }
  async function openRecent(id) {
    const r = await DB.get('recent', id); if (!r) { toast('Gambar ini sudah tidak ada.'); return false; }
    const p = Object.assign(newProject({}), r.p);
    if (p.kind === 'sample') { const s = DSamples.SAMPLES.find(x => x.id === p.sid); if (!s) return false; ORIG = await DSamples.sampleImage(s, 1400); }
    else { const im = await DB.get('images', p.imgId); if (!im) { await DB.del('recent', id); toast('Gambar ini sudah tidak ada.'); return false; } ORIG = await blobToCanvas(im.blob); }
    P = p; await setSource(); saveRecentSoon(); return true;
  }
  async function restoreLast() {
    try { const all = (await DB.all('recent')).sort((a, b) => b.used - a.used); return all.length ? await openRecent(all[0].id) : false; } catch (e) { return false; }
  }

  /* ---------- membuka gambar ---------- */
  const openSample = safe(async id => {
    const s = DSamples.SAMPLES.find(x => x.id === id); if (!s) return;
    const done = busy('Menyiapkan gambar…');
    try {
      const all = await DB.all('recent'), ex = all.find(r => r.p.kind === 'sample' && r.p.sid === id);
      if (ex) { await openRecent(ex.id); }
      else { ORIG = await DSamples.sampleImage(s, 1400); P = newProject({ kind: 'sample', sid: id, name: s.name, style: 'tinta', opacity: 0.85 }); await setSource(); saveRecentSoon(); }
    } finally { done(); }
    location.hash = '#/jiplak';
  });
  const openFile = safe(async file => {
    if (!file) return;
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(file.name || '')) { toast('Pilih file gambar (JPG atau PNG).'); return; }
    const done = busy('Membuka gambar…');
    try {
      ORIG = await fileToCanvas(file);
      const blob = await toBlob(ORIG, 'image/jpeg', 0.92), imgId = uid();
      await DB.put('images', { id: imgId, blob, w: ORIG.width, h: ORIG.height, created: Date.now() });
      const d = new Date(), nm = (file.name || '').replace(/\.[^.]+$/, '').slice(0, 40);
      P = newProject({ kind: 'img', imgId, name: nm && !/^(image|img|IMG|photo|foto)[-_ ]?\d*/i.test(nm) ? nm : 'Gambar ' + d.getDate() + '/' + (d.getMonth() + 1) + ' ' + String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0') });
      SRC = null; U.cropFrom = cur === 'trace' ? 'trace' : 'new';
    } catch (e) { console.error(e); toast('Gambar tidak bisa dibuka. Coba gambar lain.'); return; }
    finally { done(); }
    location.hash = '#/potong';
  });
  $('#fGal').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; openFile(f); });
  $('#fCam').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; openFile(f); });

  /* ---------- beranda ---------- */
  let installEv = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; if (cur === 'home') renderHome(); });
  window.addEventListener('appinstalled', () => { installEv = null; if (cur === 'home') renderHome(); toast('Drawing sudah terpasang di layar utama.'); });
  const timeAgo = t => { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'baru saja'; if (m < 60) return m + ' menit lalu'; const h = Math.round(m / 60); if (h < 24) return h + ' jam lalu'; const d = Math.round(h / 24); return d < 30 ? d + ' hari lalu' : new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); };
  async function renderHome() {
    let recent = [];
    try { recent = (await DB.all('recent')).sort((a, b) => b.used - a.used); } catch (e) { recent = []; }
    const hero = DSamples.SAMPLES.find(s => s.id === 'mawar');
    $('#home').innerHTML = `<div class="brand"><h1 class="wordmark">Drawing</h1>${installEv ? '<button class="install" data-a="install">Pasang di HP</button>' : ''}</div>
      <p class="lead">Jiplak gambar dari layar HP ke kertas. Letakkan HP di atas penyangga, lalu ikuti garisnya.</p>
      <div class="mat" aria-hidden="true"><div class="vellum"><span class="tape a"></span><span class="tape b"></span>${hero.svg}</div></div>
      <div class="acts"><button class="btn main" data-a="gallery">${ic('image')}Buka galeri</button><button class="btn" data-a="camera">${ic('camera')}Ambil foto</button></div>
      <button class="lightbtn" data-a="lightbox">${ic('light')}<span><b>Mode lightbox</b><small>Tanpa kamera: kertas tipis diletakkan di atas layar.</small></span></button>
      <h2>Contoh latihan</h2>
      <div class="samples">${DSamples.SAMPLES.map(s => `<button class="sample" data-sample="${s.id}" aria-label="${esc(s.name)}, ${s.level}"><span class="card"><span class="tape"></span>${s.svg}</span><b>${esc(s.name)}</b><span class="lvl" style="--c:${LEVEL_C[s.level]}">${s.level}</span></button>`).join('')}</div>
      <div class="h2row"><h2>Terakhir dipakai</h2>${recent.length ? '<button data-a="clearRecent">Hapus riwayat</button>' : ''}</div>
      ${recent.length ? `<div class="recent">${recent.slice(0, 12).map(r => `<button class="rcard" data-recent="${esc(r.id)}"><span class="th" style="background-image:url(${r.thumb})"></span><b>${esc(r.p.name)}</b><small>${timeAgo(r.used)}</small></button>`).join('')}</div>` : '<p class="empty">Gambar yang pernah kamu jiplak akan muncul di sini, lengkap dengan posisi dan gayanya.</p>'}`;
    if (!U.homeDrawn) { U.homeDrawn = true; animateDraw($('#home .vellum svg')); }
  }
  function animateDraw(svg) {
    if (!svg || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    let delay = 0.25;
    for (const el of svg.querySelectorAll('path,circle,ellipse,rect')) {
      let len = 0; try { len = el.getTotalLength(); } catch (e) { len = 0; }
      if (!len) continue;
      const dur = clamp(len / 380, 0.25, 1.1);
      el.style.setProperty('--len', len.toFixed(1)); el.style.setProperty('--gap', (len + 12).toFixed(1)); el.style.setProperty('--d', delay.toFixed(2) + 's'); el.style.setProperty('--dur', dur.toFixed(2) + 's');
      delay += dur * 0.55;
    }
    svg.classList.add('draw');
  }

  /* ---------- hasil ---------- */
  let resFilter = 'all';
  const KIND = { photo: ['Foto', 'camera'], compare: ['Perbandingan', 'compare'], video: ['Video', 'video'] };
  async function renderResults(arg, mode) {
    let list = [];
    try { list = (await DB.all('results')).sort((a, b) => b.created - a.created); } catch (e) { list = []; }
    const shown = list.filter(r => resFilter === 'all' || r.kind === resFilter);
    $('#results').innerHTML = `<h1 class="title">Hasil</h1><p class="lead">Foto gambar jadi, perbandingan dengan gambar asli, dan video time-lapse.</p>
      <div class="chips" role="group" aria-label="Saring hasil">${[['all', 'Semua'], ['photo', 'Foto'], ['compare', 'Perbandingan'], ['video', 'Video']].map(([k, l]) => `<button class="chip" data-rf="${k}" aria-pressed="${resFilter === k}">${l}</button>`).join('')}</div>
      ${shown.length ? `<div class="results">${shown.map(r => `<button class="res" data-res="${esc(r.id)}"><span class="th" style="background-image:url(${r.thumb})"></span><span class="kind">${ic(KIND[r.kind][1])}${KIND[r.kind][0]}</span><small>${esc(r.name || '')}, ${timeAgo(r.created)}</small></button>`).join('')}</div>`
      : `<p class="empty" style="margin-top:14px">${list.length ? 'Belum ada hasil jenis ini.' : 'Belum ada hasil. Saat menjiplak, buka menu Kamera lalu tekan Foto hasil, atau tekan Rekam untuk membuat video time-lapse.'}</p>`}`;
    closeViewer();
    if (arg) { const r = list.find(x => x.id === arg); if (r) openViewer(r, mode); }
  }
  let viewerEl = null, viewerUrls = [];
  function closeViewer() { if (viewerEl) { viewerEl.remove(); viewerEl = null; } viewerUrls.forEach(u => URL.revokeObjectURL(u)); viewerUrls = []; }
  const urlOf = b => { const u = URL.createObjectURL(b); viewerUrls.push(u); return u; };
  function fileName(r, ext) { const d = new Date(r.created), p = n => String(n).padStart(2, '0'); return `drawing-${r.kind === 'video' ? 'timelapse' : r.kind === 'compare' ? 'perbandingan' : 'hasil'}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${ext}`; }
  const extOf = mime => /mp4/.test(mime) ? 'mp4' : /webm/.test(mime) ? 'webm' : /png/.test(mime) ? 'png' : 'jpg';
  function openViewer(r, mode) {
    closeViewer();
    const cmp = mode === 'banding' && r.kind === 'photo' && r.src;
    const v = document.createElement('div'); v.className = 'viewer'; viewerEl = v;
    const body = r.kind === 'video' ? `<video src="${urlOf(r.blob)}" controls playsinline loop autoplay muted></video>`
      : cmp ? `<div class="cmp" id="cmp" style="--x:50%"><img src="${urlOf(r.src)}" alt="Gambar asli"><img class="after" alt="Hasil gambar"><span class="bar"></span></div>`
        : `<img src="${urlOf(r.blob)}" alt="${esc(KIND[r.kind][0])}">`;
    v.innerHTML = `<div class="topbar"><button class="tb" data-v="close" aria-label="Tutup">${ic('back')}</button><span class="sp"></span><span style="font-weight:600">${cmp ? 'Bandingkan' : KIND[r.kind][0]}</span><span class="sp"></span><span style="width:44px"></span></div>
      <div class="vbody">${body}</div>${cmp ? '<div class="cmpl"><span>Gambar asli</span><span>Hasil kamu</span></div>' : ''}
      <div class="vbar">${r.kind === 'photo' && !cmp && r.src ? `<button class="btn main" data-v="cmp">${ic('compare')}Bandingkan dengan gambar asli</button>` : ''}${cmp ? `<button class="btn main" data-v="saveCmp">${ic('check')}Simpan perbandingan</button>` : ''}<button class="btn" data-v="share">${ic('share')}Bagikan</button><button class="btn" data-v="dl">${ic('download')}Simpan</button><button class="btn" data-v="del">${ic('trash')}Hapus</button></div>`;
    document.body.appendChild(v);
    if (cmp) {
      cropResult(r).then(c => toBlob(c, 'image/jpeg', 0.9)).then(b => { if (viewerEl === v) v.querySelector('.cmp .after').src = urlOf(b); }).catch(e => console.error(e));
      const box = v.querySelector('#cmp'), setX = e => { const b = box.getBoundingClientRect(); box.style.setProperty('--x', clamp((e.clientX - b.left) / b.width * 100, 0, 100) + '%'); };
      box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); setX(e); }); box.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') setX(e); });
    }
    v.addEventListener('click', safe(async e => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      const a = b.dataset.v;
      if (a === 'close') { history.back(); return; }
      if (a === 'cmp') { location.replace('#/hasil/' + r.id + '/banding'); return; }
      if (a === 'share') { await shareBlob(r.blob, fileName(r, extOf(r.mime || r.blob.type))); return; }
      if (a === 'dl') { download(r.blob, fileName(r, extOf(r.mime || r.blob.type))); return; }
      if (a === 'del') { if (await ask('Hapus hasil ini?', 'Hasil yang dihapus tidak bisa dikembalikan.', 'Hapus', true)) { await DB.del('results', r.id); toast('Hasil dihapus.'); history.back(); } return; }
      if (a === 'saveCmp') { const c = await compareImage(r); const blob = await toBlob(c, 'image/jpeg', 0.9); const n = { id: uid(), kind: 'compare', blob, mime: 'image/jpeg', name: r.name, created: Date.now(), thumb: await thumbOf(c) }; await DB.put('results', n); toast('Perbandingan disimpan di Hasil.', 'Lihat', () => location.replace('#/hasil/' + n.id)); }
    }));
  }
  // bagian foto yang tepat berada di bawah gambar panduan, diluruskan seperti gambar aslinya
  async function cropResult(r) {
    const ph = await createImageBitmap(r.blob), bx = r.box;
    if (!bx || !(bx.w > 0 && bx.h > 0)) return ph;
    const Wo = bx.w * ph.width, Ho = bx.h * ph.width, k = Math.min(1, 1600 / Math.max(Wo, Ho)), c = canvasOf(Wo * k, Ho * k), x = c.getContext('2d');
    x.fillStyle = '#F1F4F0'; x.fillRect(0, 0, c.width, c.height);
    x.scale(c.width / Wo, c.height / Ho); x.translate(Wo / 2, Ho / 2); x.scale(bx.fx || 1, bx.fy || 1); x.rotate(-(bx.r || 0) * Math.PI / 180);
    x.translate(-bx.cx * ph.width, -bx.cy * ph.height); x.drawImage(ph, 0, 0); ph.close();
    return c;
  }
  async function compareImage(r) {
    const a = await createImageBitmap(r.src), b = await cropResult(r), pad = 40, lab = 76;
    try { await document.fonts.load('600 36px Jakarta'); } catch (e) { /* huruf cadangan */ }
    const wide = a.width > a.height * 1.15, x0 = (w, h) => canvasOf(w, h);
    let c, x, A, B;
    if (wide) { // gambar melebar: atas dan bawah
      const W = 1200, ha = W * a.height / a.width, hb = W * b.height / b.width;
      c = x0(W + pad * 2, ha + hb + pad * 3 + lab * 2); A = [pad, pad, W, ha]; B = [pad, pad * 2 + ha + lab, W, hb];
    } else { // gambar tegak atau persegi: kiri dan kanan
      const H = 1100, wa = H * a.width / a.height, wb = H * b.width / b.height;
      c = x0(wa + wb + pad * 3, H + pad * 2 + lab); A = [pad, pad, wa, H]; B = [pad * 2 + wa, pad, wb, H];
    }
    x = c.getContext('2d'); x.fillStyle = '#F1F4F0'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(a, ...A); x.drawImage(b, ...B);
    x.strokeStyle = '#D7DFD9'; x.lineWidth = 2; x.strokeRect(...A); x.strokeRect(...B);
    x.fillStyle = '#222628'; x.font = '600 36px Jakarta, sans-serif'; x.textBaseline = 'middle';
    x.fillText('Gambar asli', A[0], A[1] + A[3] + lab / 2 + 4); x.fillText('Hasil', B[0], B[1] + B[3] + lab / 2 + 4);
    a.close(); if (b.close) b.close(); return c;
  }
  async function shareBlob(blob, name) {
    const f = new File([blob], name, { type: blob.type || 'application/octet-stream' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Drawing' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    download(blob, name); toast('Berbagi langsung belum didukung, file disimpan ke HP.');
  }
  function download(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Disimpan ke folder Download.'); }

  /* ---------- pengaturan ---------- */
  function renderSettings() {
    const sw = (k, label, hint) => `<div class="row"><span><b style="font-weight:600">${label}</b>${hint ? `<small>${hint}</small>` : ''}</span><label class="sw"><input type="checkbox" data-set="${k}" ${SET[k] ? 'checked' : ''} aria-label="${esc(label)}"><i></i></label></div>`;
    $('#settings').innerHTML = `<h1 class="title">Pengaturan</h1><p class="lead">Atur tampilan, kebiasaan saat menggambar, dan video time-lapse.</p>
      <div class="group"><h3>Tampilan</h3><div class="row"><span>Tema</span><div class="seg" role="group" aria-label="Tema">${[['light', 'Terang'], ['dark', 'Gelap'], ['auto', 'Ikut HP']].map(([k, l]) => `<button data-theme-set="${k}" aria-pressed="${SET.theme === k}">${l}</button>`).join('')}</div></div></div>
      <div class="group"><h3>Saat menggambar</h3>${sw('wake', 'Layar tetap menyala', 'Layar tidak meredup selama menjiplak.')}${sw('vibrate', 'Getar saat dikunci', 'HP bergetar pendek saat layar dikunci atau dibuka.')}</div>
      <div class="group"><h3>Video time-lapse</h3><div class="row stack"><span><b style="font-weight:600">Ambil gambar setiap</b><small>Makin jarang jedanya, makin cepat gerakan di video.</small></span><div class="seg" role="group" aria-label="Jeda">${[1, 2, 3, 5].map(n => `<button data-tl="${n}" aria-pressed="${+SET.tlEvery === n}">${n} dtk</button>`).join('')}</div></div>${sw('tlGuide', 'Rekam garis panduan juga', 'Gambar transparan ikut terlihat di video.')}</div>
      <div class="group"><h3>Penyimpanan</h3><div class="row"><span><b style="font-weight:600">Riwayat gambar</b><small>Gambar yang pernah dibuka beserta pengaturannya.</small></span><button class="btn sm quiet" data-a="clearRecent">Hapus</button></div><div class="row"><span><b style="font-weight:600">Semua hasil</b><small>Foto, perbandingan, dan video.</small></span><button class="btn sm quiet" data-a="clearResults">Hapus</button></div></div>
      <div class="group"><h3>Bantuan</h3>
        <details class="help"><summary>Cara menyangga HP</summary><div><ol><li>Siapkan penyangga setinggi kira-kira 25 sampai 30 cm, misalnya gelas bening, tumpukan buku, atau dudukan HP.</li><li>Letakkan HP dengan kamera belakang menghadap kertas dan layar menghadap ke atas.</li><li>Pastikan kertas terlihat utuh di layar, lalu tempel kertas dengan selotip supaya tidak bergeser.</li></ol></div></details>
        <details class="help"><summary>Cara menjiplak</summary><div><ol><li>Pilih gambar, lalu pilih gaya garis. Garis dan Tinta paling mudah diikuti.</li><li>Geser gambar dengan satu jari, cubit dua jari untuk mengubah ukuran dan sudut.</li><li>Tekan ikon gembok supaya gambar tidak bergeser saat tangan menyentuh layar. Tahan ikon gembok untuk membuka lagi.</li><li>Lihat layar sambil menggambar di kertas mengikuti garisnya.</li></ol></div></details>
        <details class="help"><summary>Kisi bantu</summary><div>Kisi membagi gambar menjadi kotak-kotak yang ikut bergerak bersama gambar. Gambar kisi yang sama dengan pensil tipis di kertas, lalu salin isi gambar kotak demi kotak supaya ukurannya pas.</div></details>
        <details class="help"><summary>Mode lightbox</summary><div>Tanpa kamera: layar menjadi terang dan gambar tampil di sana. Naikkan kecerahan layar sampai penuh, atur posisi gambar, kunci layar, lalu letakkan kertas tipis (misalnya kertas HVS 70 gram atau kertas kalkir) di atas layar dan jiplak dengan pensil lembut.</div></details>
        <details class="help"><summary>Senter dan kamera</summary><div>Senter hanya muncul kalau kamera HP mendukungnya. Kalau gambar di kertas kurang jelas, naikkan Terang atau Kontras di menu Kamera. Izin kamera bisa diatur dari ikon di samping alamat situs, atau dari Info aplikasi kalau Drawing sudah dipasang.</div></details>
        <details class="help"><summary>Dipakai tanpa internet</summary><div>Setelah dibuka sekali dengan internet, Drawing bisa dipakai tanpa internet. Gambar, foto, dan video hanya tersimpan di HP ini dan tidak dikirim ke mana pun.</div></details>
      </div>
      <p class="ver">Drawing versi ${VERSION}. Font: Plus Jakarta Sans dan Big Shoulders Stencil (<a href="FONT-LICENSE.txt" style="color:inherit">lisensi</a>).</p>`;
  }

  /* ---------- layar jiplak ---------- */
  const TABS = [['gambar', 'Gambar', 'pencil'], ['posisi', 'Posisi', 'move'], ['putar', 'Putar', 'rotR'], ['kamera', 'Kamera', 'camera']];
  function rangeFill(el) { const p = (el.value - el.min) / ((el.max - el.min) || 1) * 100; el.style.setProperty('--v', p + '%'); }
  function updTop() {
    if (!$('#tBack').innerHTML) { $('#tBack').innerHTML = ic('back'); $('#tLock').innerHTML = ic('lock'); $('#tUnlock').innerHTML = ic('lock'); $('#tGrid').innerHTML = ic('grid'); }
    const t = $('#tTorch'); t.innerHTML = ic(CAM.torch ? 'torch' : 'torchOff'); t.setAttribute('aria-pressed', String(CAM.torch)); t.classList.toggle('off', !(CAM.track && CAM.caps.torch));
    t.setAttribute('aria-label', CAM.track && CAM.caps.torch ? (CAM.torch ? 'Matikan senter' : 'Nyalakan senter') : 'Senter tidak tersedia');
    $('#tGrid').setAttribute('aria-pressed', String(!!(P && +P.grid)));
    const fs = !!document.fullscreenElement; $('#tFull').innerHTML = ic(fs ? 'fullExit' : 'full'); $('#tFull').setAttribute('aria-label', fs ? 'Keluar dari layar penuh' : 'Layar penuh');
    const r = $('#tRec'); r.classList.toggle('on', TL.on); $('#tRecT').textContent = TL.on ? mmss(TL.elapsed) : 'Rekam'; r.setAttribute('aria-label', TL.on ? 'Hentikan rekaman' : 'Rekam time-lapse');
    $('#tRec2').hidden = !TL.on;
  }
  function renderTabs() {
    $('#tabs').innerHTML = TABS.map(([k, l, i]) => `<button role="tab" data-tab="${k}" aria-selected="${U.tab === k}">${ic(i)}${l}</button>`).join('');
  }
  function renderTab() {
    if (!P) return;
    renderTabs();
    const b = $('#tabBody'); let h = '';
    if (U.tab === 'gambar') {
      h += `<div class="styles" role="group" aria-label="Gaya garis">${DImg.STYLES.map(([k, l]) => `<button class="sty" data-sty="${k}" aria-pressed="${P.style === k}"><span class="p" style="background-image:url(${thumbs[k] || ''})"></span>${l}</button>`).join('')}</div>`;
      if (P.style !== 'asli') h += `<div class="colrow"><span class="lbl">Warna garis</span><div class="colors">${COLORS.map(([k, l, c]) => `<button class="col" data-col="${k}" aria-pressed="${P.color === k}" aria-label="${l}" style="--c:rgb(${c.join(',')})"></button>`).join('')}</div></div>`;
      if (P.style === 'kustom') h += `<div class="sub">${[['detail', 'Detail', 1, 10], ['tebal', 'Ketebalan', 0, 3], ['kontras', 'Kontras', 1, 10]].map(([k, l, a, z]) => `<label class="sl"><span>${l}</span><input type="range" data-cus="${k}" min="${a}" max="${z}" step="1" value="${P.custom[k]}"><b>${P.custom[k]}</b></label>`).join('')}</div>`;
      h += `<div class="sub"><div class="btns"><button class="btn sm" data-a="crop">${ic('crop')}Potong</button><button class="btn sm" data-a="change">${ic('image')}Ganti gambar</button></div></div>`;
    } else if (U.tab === 'posisi') {
      const tf = P.tf || { s: 1, r: 0 }, s = Math.round(tf.s * 100), r = Math.round(tf.r);
      h += `<div class="sub"><label class="sl"><span>Ukuran</span><input type="range" id="pS" min="10" max="400" step="1" value="${clamp(s, 10, 400)}"><b id="pSv">${s}%</b></label><label class="sl"><span>Sudut</span><input type="range" id="pR" min="-180" max="180" step="1" value="${r}"><b id="pRv">${r}°</b></label>
        <p class="note">Geser gambar dengan satu jari. Cubit dua jari untuk mengubah ukuran dan sudut.</p><div class="btns"><button class="btn sm" data-a="center">${ic('target')}Ke tengah</button><button class="btn sm" data-a="reset">${ic('reset')}Atur ulang</button></div></div>`;
    } else if (U.tab === 'putar') {
      const tf = P.tf || { fx: 1, fy: 1 };
      h += `<div class="sub"><div class="ibtns"><button class="ibtn" data-a="rotL">${ic('rotL')}Putar kiri</button><button class="ibtn" data-a="rotR">${ic('rotR')}Putar kanan</button><button class="ibtn" data-a="flipH" aria-pressed="${tf.fx < 0}">${ic('flipH')}Balik kiri-kanan</button><button class="ibtn" data-a="flipV" aria-pressed="${tf.fy < 0}">${ic('flipV')}Balik atas-bawah</button></div><p class="note">Balik kiri-kanan berguna untuk sablon atau gambar yang akan dicetak terbalik.</p></div>`;
    } else {
      const z = CAM.hwZoom ? CAM.caps.zoom : { min: 1, max: 3, step: 0.1 }, zmax = CAM.hwZoom ? Math.min(z.max, z.min * 8) : 3;
      h += `<div class="sub"><label class="sl"><span>Perbesar</span><input type="range" id="cZ" min="${z.min}" max="${zmax}" step="${z.step || 0.1}" value="${CAM.zoom}"><b id="cZv">${(+CAM.zoom).toFixed(1).replace('.', ',')}×</b></label>
        <label class="sl"><span>Terang</span><input type="range" id="cB" min="50" max="200" step="5" value="${CAM.bright}"><b id="cBv">${CAM.bright}%</b></label><label class="sl"><span>Kontras</span><input type="range" id="cC" min="50" max="200" step="5" value="${CAM.contrast}"><b id="cCv">${CAM.contrast}%</b></label>
        <div class="btns"><button class="btn sm main" data-a="photo">${ic('photo')}Foto hasil</button>${CAM.devices > 1 ? `<button class="btn sm" data-a="swap">${ic('swap')}Ganti kamera</button>` : ''}<button class="btn sm" data-a="light">${ic('light')}Mode lightbox</button></div>
        ${CAM.track && !CAM.caps.torch ? '<p class="note">Senter tidak tersedia di kamera ini.</p>' : ''}</div>`;
    }
    const old = $('.styles', b), sl = old ? old.scrollLeft : 0;
    b.innerHTML = h; $$('input[type=range]', b).forEach(rangeFill);
    // baris gaya tidak melompat ke awal, dan gaya yang dipilih selalu terlihat
    const box = $('.styles', b), sel = box && $('.sty[aria-pressed=true]', box);
    if (box) { box.scrollLeft = sl; if (sel) { if (sel.offsetLeft + sel.offsetWidth + 18 > box.scrollLeft + box.clientWidth) box.scrollLeft = sel.offsetLeft + sel.offsetWidth + 18 - box.clientWidth; else if (sel.offsetLeft - 18 < box.scrollLeft) box.scrollLeft = Math.max(0, sel.offsetLeft - 18); } }
  }
  function setLock(on) {
    U.locked = on; $('#tTop').hidden = on; $('#sheet').hidden = on; $('#gridPop').hidden = true; $('#tLocked').hidden = !on;
    if (on) { const hnt = $('#lockHint'); hnt.hidden = false; clearTimeout(setLock.t); setLock.t = setTimeout(() => { hnt.hidden = true; }, 3200); } else $('#lockHint').hidden = true;
    buzz(on ? 40 : [20, 40, 20]); updTop();
  }
  // tahan untuk membuka kunci, supaya tidak terbuka tanpa sengaja
  function holdToUnlock(btn, ring, ms, fn) {
    let t = 0; ring.style.setProperty('--hold', ms + 'ms');
    const cancel = () => { clearTimeout(t); ring.classList.remove('go'); };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); ring.classList.add('go'); t = setTimeout(() => { ring.classList.remove('go'); fn(); }, ms); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(ev, cancel);
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
    btn.addEventListener('contextmenu', e => e.preventDefault());
  }
  function gridPop() {
    const p = $('#gridPop');
    if (!p.hidden) { p.hidden = true; return; }
    p.innerHTML = `<p>Kisi bantu</p><div class="chips">${[[0, 'Mati'], [3, '3'], [4, '4'], [6, '6'], [8, '8']].map(([n, l]) => `<button class="chip" data-grid="${n}" aria-pressed="${+P.grid === n}">${l}${n ? ' kolom' : ''}</button>`).join('')}</div><small>Kisi ikut bergerak bersama gambar. Gambar kisi yang sama di kertas untuk membantu proporsi.</small>`;
    p.hidden = false;
  }
  async function enterTrace() {
    U.locked = false; $('#tTop').hidden = false; $('#sheet').hidden = false; $('#tLocked').hidden = true; $('#gridPop').hidden = true; $('#lockHint').hidden = true;
    $('#sheet').classList.toggle('min', U.sheetMin);
    const o = $('#opac'); o.value = Math.round(P.opacity * 100); $('#opv').textContent = o.value + '%'; rangeFill(o);
    renderTab(); updTop(); paintOverlay(); if (U.tab === 'posisi' || U.tab === 'putar') renderTab(); wakeOn();
    camStart(); // tidak ditunggu, supaya pindah layar tetap lancar walau kamera lambat menyala
  }
  function leaveTrace() { camStop(); wakeOff(); $('#gridPop').hidden = true; saveRecent(); }

  $('#opac').addEventListener('input', e => { if (!P) return; P.opacity = e.target.value / 100; $('#opv').textContent = e.target.value + '%'; rangeFill(e.target); $('#ov').style.opacity = P.opacity; saveRecentSoon(); });
  $('#sheetH').addEventListener('click', () => { U.sheetMin = !U.sheetMin; $('#sheet').classList.toggle('min', U.sheetMin); });
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { U.tab = b.dataset.tab; renderTab(); } });
  $('#tBack').addEventListener('click', () => history.back());
  $('#tRec').addEventListener('click', () => { TL.on ? tlStop() : tlStart(); });
  $('#tRec2').addEventListener('click', e => e.preventDefault());
  $('#tTorch').addEventListener('click', () => setTorch(!CAM.torch));
  $('#tGrid').addEventListener('click', gridPop);
  $('#tLock').addEventListener('click', () => setLock(true));
  $('#tFull').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { toast('Layar penuh tidak didukung di sini.'); } });
  document.addEventListener('fullscreenchange', () => { updTop(); setTimeout(layoutAll, 120); });
  $('#gridPop').addEventListener('click', e => { const b = e.target.closest('[data-grid]'); if (!b) return; P.grid = +b.dataset.grid; $('#gridPop').hidden = true; updTop(); layoutAll(); saveRecentSoon(); });
  holdToUnlock($('#tUnlock'), $('#unlockRing'), 600, () => setLock(false));
  gestures($('#stage'), () => (cur === 'trace' && P ? P.tf : null), () => U.locked, () => { layout($('#stage'), $('#ovw'), P.tf); if (U.tab === 'posisi') syncPos(); }, saveRecentSoon);
  function syncPos() { const s = $('#pS'), r = $('#pR'); if (!s) return; s.value = clamp(Math.round(P.tf.s * 100), 10, 400); r.value = Math.round(P.tf.r); $('#pSv').textContent = Math.round(P.tf.s * 100) + '%'; $('#pRv').textContent = Math.round(P.tf.r) + '°'; rangeFill(s); rangeFill(r); }
  $('#stage').addEventListener('pointerdown', () => { if (!$('#gridPop').hidden) $('#gridPop').hidden = true; }, true);
  $('#tabBody').addEventListener('input', e => {
    const t = e.target; if (!P) return;
    if (t.dataset.cus) { P.custom[t.dataset.cus] = +t.value; t.nextElementSibling.textContent = t.value; rangeFill(t); refreshOverlay(); clearTimeout(renderTab.t); renderTab.t = setTimeout(() => { makeThumbs(); $$('.sty .p').forEach(p => { const k = p.parentElement.dataset.sty; p.style.backgroundImage = `url(${thumbs[k]})`; }); }, 400); saveRecentSoon(); return; }
    if (t.id === 'pS') { P.tf.s = t.value / 100; $('#pSv').textContent = t.value + '%'; rangeFill(t); layoutAll(); saveRecentSoon(); return; }
    if (t.id === 'pR') { P.tf.r = +t.value; $('#pRv').textContent = t.value + '°'; rangeFill(t); layoutAll(); saveRecentSoon(); return; }
    if (t.id === 'cZ') { $('#cZv').textContent = (+t.value).toFixed(1).replace('.', ',') + '×'; rangeFill(t); setZoom(+t.value); return; }
    if (t.id === 'cB') { CAM.bright = +t.value; $('#cBv').textContent = t.value + '%'; rangeFill(t); camFilter(); return; }
    if (t.id === 'cC') { CAM.contrast = +t.value; $('#cCv').textContent = t.value + '%'; rangeFill(t); camFilter(); }
  });
  $('#tabBody').addEventListener('click', safe(async e => {
    const st = e.target.closest('[data-sty]'), co = e.target.closest('[data-col]'), a = e.target.closest('[data-a]');
    if (st) { P.style = st.dataset.sty; renderTab(); await refreshOverlay(); saveRecentSoon(); return; }
    if (co) { P.color = co.dataset.col; renderTab(); await refreshOverlay(); layoutAll(); saveRecentSoon(); return; }
    if (!a) return;
    await act(a.dataset.a);
  }));
  $('#camMsg').addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a) act(a.dataset.a); });

  async function act(a) {
    if (a === 'crop') { U.cropFrom = 'trace'; location.hash = '#/potong'; return; }
    if (a === 'change') { $('#fGal').click(); return; }
    if (a === 'center') { P.tf.x = 0; P.tf.y = (64 - sheetH()) / 2; layoutAll(); saveRecentSoon(); return; }
    if (a === 'reset') { P.tf = null; ensureTf(); layoutAll(); renderTab(); saveRecentSoon(); return; }
    if (a === 'rotL' || a === 'rotR') { let r = Math.round(P.tf.r / 90) * 90 + (a === 'rotL' ? -90 : 90); while (r > 180) r -= 360; while (r < -180) r += 360; P.tf.r = r; layoutAll(); saveRecentSoon(); return; }
    if (a === 'flipH') { P.tf.fx *= -1; layoutAll(); renderTab(); saveRecentSoon(); return; }
    if (a === 'flipV') { P.tf.fy *= -1; layoutAll(); renderTab(); saveRecentSoon(); return; }
    if (a === 'photo') { await takePhoto(); return; }
    if (a === 'swap') { CAM.facing = CAM.facing === 'environment' ? 'user' : 'environment'; CAM.torch = false; CAM.zoom = 1; await camStart(); toast(CAM.facing === 'user' ? 'Kamera depan' : 'Kamera belakang'); return; }
    if (a === 'light') { location.hash = '#/lightbox'; return; }
    if (a === 'retry') { await camStart(); return; }
  }

  /* ---------- potong gambar ---------- */
  const RATIOS = [['bebas', 'Bebas', 0], ['1:1', '1:1', 1], ['3:4', '3:4', 3 / 4], ['4:3', '4:3', 4 / 3], ['a4', 'A4', 1 / Math.SQRT2]];
  const CR = { r: null, ratio: 'bebas', k: 1, ox: 0, oy: 0, url: '' };
  function enterCrop() {
    const area = $('#cropArea'), img = $('#cImg');
    if (CR.url) URL.revokeObjectURL(CR.url);
    ORIG.toBlob(b => { CR.url = URL.createObjectURL(b); img.src = CR.url; }, 'image/jpeg', 0.9);
    CR.r = P.crop ? Object.assign({}, P.crop) : { x: 0, y: 0, w: ORIG.width, h: ORIG.height }; CR.ratio = 'bebas';
    $('#cBack').innerHTML = ic('back');
    $('#cRatio').innerHTML = RATIOS.map(([k, l]) => `<button class="chip" data-ratio="${k}" aria-pressed="${CR.ratio === k}">${l}</button>`).join('');
    $('#cDo').textContent = U.cropFrom === 'trace' ? 'Simpan potongan' : 'Potong';
    $('#cAll').textContent = U.cropFrom === 'trace' ? 'Pakai gambar utuh' : 'Pakai semua';
    requestAnimationFrame(() => { cropLayout(); });
    void area;
  }
  function cropLayout() {
    const area = $('#cropArea'), aw = area.clientWidth, ah = area.clientHeight, k = Math.min(aw / ORIG.width, ah / ORIG.height);
    CR.k = k; CR.ox = (aw - ORIG.width * k) / 2; CR.oy = (ah - ORIG.height * k) / 2;
    const img = $('#cImg'); img.style.left = CR.ox + 'px'; img.style.top = CR.oy + 'px'; img.style.width = ORIG.width * k + 'px'; img.style.height = ORIG.height * k + 'px';
    cropBox();
  }
  function cropBox() { const b = $('#cBox'), r = CR.r; b.style.left = CR.ox + r.x * CR.k + 'px'; b.style.top = CR.oy + r.y * CR.k + 'px'; b.style.width = r.w * CR.k + 'px'; b.style.height = r.h * CR.k + 'px'; }
  function applyRatio(k) {
    CR.ratio = k; const q = (RATIOS.find(x => x[0] === k) || RATIOS[0])[2];
    $$('#cRatio .chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.ratio === k)));
    if (!q) return;
    const r = CR.r, cx = r.x + r.w / 2, cy = r.y + r.h / 2; let w = r.w, h = w / q;
    if (h > r.h) { h = r.h; w = h * q; }
    if (w < 40) { w = Math.min(ORIG.width, ORIG.height * q); h = w / q; }
    CR.r = { x: clamp(cx - w / 2, 0, ORIG.width - w), y: clamp(cy - h / 2, 0, ORIG.height - h), w, h }; cropBox();
  }
  (() => {
    const box = $('#cBox'); let d = null;
    box.addEventListener('pointerdown', e => {
      e.preventDefault(); box.setPointerCapture(e.pointerId);
      d = { h: e.target.dataset.h || 'move', x: e.clientX, y: e.clientY, r: Object.assign({}, CR.r) };
    });
    box.addEventListener('pointermove', e => {
      if (!d) return;
      const dx = (e.clientX - d.x) / CR.k, dy = (e.clientY - d.y) / CR.k, W = ORIG.width, H = ORIG.height, min = Math.max(24, 48 / CR.k), q = (RATIOS.find(x => x[0] === CR.ratio) || RATIOS[0])[2];
      let { x, y, w, h } = d.r;
      if (d.h === 'move') { x = clamp(x + dx, 0, W - w); y = clamp(y + dy, 0, H - h); }
      else {
        const L = d.h.includes('l'), T = d.h.includes('t');
        let nx = L ? clamp(x + dx, 0, x + w - min) : x, ny = T ? clamp(y + dy, 0, y + h - min) : y;
        let nw = L ? x + w - nx : clamp(w + dx, min, W - x), nh = T ? y + h - ny : clamp(h + dy, min, H - y);
        if (q) { // jaga perbandingan, ikuti sisi yang paling banyak berubah
          if (Math.abs(nw - w) / w >= Math.abs(nh - h) / h) nh = nw / q; else nw = nh * q;
          const maxW = L ? x + w : W - x, maxH = T ? y + h : H - y;
          if (nw > maxW) { nw = maxW; nh = nw / q; } if (nh > maxH) { nh = maxH; nw = nh * q; }
          if (nw < min) { nw = min; nh = nw / q; } if (nh < min) { nh = min; nw = nh * q; }
          nx = L ? x + w - nw : x; ny = T ? y + h - nh : y;
        }
        x = nx; y = ny; w = nw; h = nh;
      }
      CR.r = { x, y, w, h }; cropBox();
    });
    const up = () => { d = null; };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  })();
  $('#cRatio').addEventListener('click', e => { const b = e.target.closest('[data-ratio]'); if (b) applyRatio(b.dataset.ratio); });
  $('#cBack').addEventListener('click', () => history.back());
  const finishCrop = safe(async whole => {
    const r = CR.r, full = whole || (r.x < 1 && r.y < 1 && r.w > ORIG.width - 1 && r.h > ORIG.height - 1);
    P.crop = full ? null : { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) };
    const done = busy('Menyiapkan gambar…');
    try { P.tf = null; P.ltf = null; await setSource(); await saveRecent(); } finally { done(); }
    if (U.cropFrom === 'trace') history.back(); else location.replace('#/jiplak');
  });
  $('#cDo').addEventListener('click', () => finishCrop(false));
  $('#cAll').addEventListener('click', () => finishCrop(true));

  /* ---------- lightbox ---------- */
  function lbTips(show) {
    const t = $('#lbTips');
    t.innerHTML = `<b>Siapkan lightbox</b><ol><li>Naikkan kecerahan layar sampai paling terang.</li><li>Atur posisi dan ukuran gambar dengan jari.</li><li>Kunci layar, lalu letakkan kertas tipis di atas layar dan jiplak.</li></ol><div class="acts"><button class="btn" data-a="lbHide" style="border-color:rgba(255,255,255,.5);color:#fff">Atur dulu</button><button class="btn main" data-a="lbLock">${ic('lock')}Kunci layar</button></div>`;
    t.hidden = !show;
  }
  function setLbLock(on) {
    U.lbLocked = on; $('#lbTop').hidden = on; $('#lbLocked').hidden = !on; $('#lbTips').hidden = true; buzz(on ? 40 : [20, 40, 20]);
    $('#lbLocked').style.opacity = on ? '0.35' : '1';
  }
  function enterLight() {
    $('#lbBack').innerHTML = ic('back'); $('#lbLock').innerHTML = ic('lock'); $('#lbUnlock').innerHTML = ic('lock');
    U.lbLocked = false; $('#lbTop').hidden = false; $('#lbLocked').hidden = true; lbTips(true);
    paintOverlay(); wakeOn();
  }
  function leaveLight() { wakeOff(); saveRecent(); }
  $('#lbBack').addEventListener('click', () => history.back());
  $('#lbLock').addEventListener('click', () => setLbLock(true));
  $('#lbTips').addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'lbLock') setLbLock(true); else $('#lbTips').hidden = true; });
  holdToUnlock($('#lbUnlock'), $('#lbRing'), 900, () => setLbLock(false));
  gestures($('#lbStage'), () => (cur === 'light' && P ? P.ltf : null), () => U.lbLocked || !$('#lbTips').hidden, () => layout($('#lbStage'), $('#lbw'), P.ltf), saveRecentSoon);

  /* ---------- navigasi ---------- */
  const SCR = { home: '#scr-home', results: '#scr-results', settings: '#scr-settings', trace: '#scr-trace', crop: '#scr-crop', light: '#scr-light' };
  const ROUTE = { '': 'home', hasil: 'results', atur: 'settings', jiplak: 'trace', potong: 'crop', lightbox: 'light' };
  let cur = null, routing = Promise.resolve();
  function navInit() {
    const nav = $('#nav'), items = { home: ['Beranda', 'home'], results: ['Hasil', 'results'], settings: ['Atur', 'settings'] };
    $$('a', nav).forEach(a => { const [l, i] = items[a.dataset.r]; a.innerHTML = ic(i) + `<span>${l}</span>`; });
  }
  function show(name) {
    for (const [k, s] of Object.entries(SCR)) $(s).classList.toggle('on', k === name);
    const withNav = ['home', 'results', 'settings'].includes(name);
    $('#nav').hidden = !withNav; document.body.dataset.scr = name;
    $$('#nav a').forEach(a => { if (a.dataset.r === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  async function leave(name) {
    if (name === 'trace') { if (TL.on) await tlStop(); leaveTrace(); }
    if (name === 'light') leaveLight();
    if (name === 'results') closeViewer();
  }
  function route() { routing = routing.then(doRoute).catch(e => { console.error(e); }); return routing; }
  async function doRoute() {
    const parts = location.hash.replace(/^#\/?/, '').split('/'), name = ROUTE[parts[0]] || 'home';
    if (cur && cur !== name) await leave(cur);
    if (['trace', 'crop', 'light'].includes(name)) {
      if (!ORIG && !(await restoreLast())) { cur = null; location.replace('#/'); return; }
      if (name !== 'crop' && !SRC) { if (!(await restoreLast())) { location.replace('#/'); return; } }
    }
    const prev = cur; cur = name; show(name);
    if (name === 'home') await renderHome();
    else if (name === 'results') await renderResults(parts[1], parts[2]);
    else if (name === 'settings') renderSettings();
    else if (name === 'trace') { if (prev !== 'trace') await enterTrace(); }
    else if (name === 'crop') enterCrop();
    else if (name === 'light') enterLight();
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', () => { if (cur === 'crop') cropLayout(); layoutAll(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (cur === 'trace') camStop(); if (cur === 'trace' || cur === 'light') saveRecent(); }
    else { if (cur === 'trace') { camStart(); wakeOn(); } if (cur === 'light') wakeOn(); }
  });

  /* ---------- tombol umum ---------- */
  document.addEventListener('click', safe(async e => {
    const s = e.target.closest('[data-sample]'), rc = e.target.closest('[data-recent]'), rs = e.target.closest('[data-res]'), rf = e.target.closest('[data-rf]');
    const th = e.target.closest('[data-theme-set]'), tl = e.target.closest('[data-tl]'), a = e.target.closest('#home [data-a], #settings [data-a]');
    if (s) { await openSample(s.dataset.sample); return; }
    if (rc) { const done = busy('Membuka gambar…'); let ok = false; try { ok = await openRecent(rc.dataset.recent); } finally { done(); } if (ok) location.hash = '#/jiplak'; else renderHome(); return; }
    if (rs) { location.hash = '#/hasil/' + rs.dataset.res; return; }
    if (rf) { resFilter = rf.dataset.rf; await renderResults(); return; }
    if (th) { SET.theme = th.dataset.themeSet; saveSet(); applyTheme(); renderSettings(); return; }
    if (tl) { SET.tlEvery = +tl.dataset.tl; saveSet(); renderSettings(); return; }
    if (!a) return;
    const k = a.dataset.a;
    if (k === 'gallery') $('#fGal').click();
    else if (k === 'camera') $('#fCam').click();
    else if (k === 'lightbox') { if (ORIG || await restoreLast()) location.hash = '#/lightbox'; else toast('Pilih gambar atau contoh latihan dulu.'); }
    else if (k === 'install') { if (installEv) { installEv.prompt(); try { await installEv.userChoice; } catch (x) { /* abaikan */ } installEv = null; renderHome(); } }
    else if (k === 'clearRecent') { if (await ask('Hapus riwayat gambar?', 'Daftar gambar yang pernah dibuka akan dikosongkan. Hasil foto dan video tidak ikut terhapus.', 'Hapus', true)) { await DB.clear('recent'); await DB.clear('images'); P = null; ORIG = null; SRC = null; toast('Riwayat gambar dihapus.'); if (cur === 'home') renderHome(); } }
    else if (k === 'clearResults') { if (await ask('Hapus semua hasil?', 'Semua foto, perbandingan, dan video akan dihapus dari HP ini.', 'Hapus semua', true)) { await DB.clear('results'); toast('Semua hasil dihapus.'); } }
  }));
  document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.set) { SET[t.dataset.set] = t.checked; saveSet(); if (t.dataset.set === 'wake') { if (t.checked) { if (cur === 'trace' || cur === 'light') wakeOn(); } else wakeOff(); } } });

  /* ---------- mulai ---------- */
  navInit();
  // dibuka langsung di layar dalam (misalnya setelah dimuat ulang): sisipkan layar dasar di bawahnya,
  // supaya tombol kembali membawa ke Beranda atau daftar Hasil, bukan keluar dari aplikasi
  (() => {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!parts.length || !ROUTE[parts[0]] || ROUTE[parts[0]] === 'home') return;
    const base = parts[0] === 'hasil' && parts[1] ? '#/hasil' : '#/';
    try { const here = location.hash; history.replaceState(null, '', base); history.pushState(null, '', here); } catch (e) { /* abaikan */ }
  })();
  route();
  if ('serviceWorker' in navigator && /^http/.test(location.protocol)) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* tetap jalan dengan internet */ }); });
  window.__drawing = { get P() { return P; }, get SRC() { return SRC; }, CAM, TL, DB, renderVideo, grabFrame, U, cropResult, drawGuideOn };
})();
