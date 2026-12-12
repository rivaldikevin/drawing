/* Drawing — pengolah gambar: mengubah foto menjadi garis yang mudah dijiplak.
   Semua dihitung di HP, tidak ada yang dikirim ke internet. */
(function (root) {
  'use strict';
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

  // terang 0..1 (1 = putih). Bagian transparan dianggap kertas putih.
  function gray(rgba, w, h) {
    const n = w * h, g = new Float32Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const a = rgba[j + 3] / 255, l = (0.299 * rgba[j] + 0.587 * rgba[j + 1] + 0.114 * rgba[j + 2]) / 255;
      g[i] = l * a + (1 - a);
    }
    return g;
  }
  function boxH(src, dst, w, h, r) {
    const k = 1 / (2 * r + 1);
    for (let y = 0; y < h; y++) {
      const o = y * w; let acc = src[o] * (r + 1);
      for (let i = 1; i <= r; i++) acc += src[o + Math.min(i, w - 1)];
      for (let x = 0; x < w; x++) { dst[o + x] = acc * k; acc += src[o + Math.min(x + r + 1, w - 1)] - src[o + Math.max(x - r, 0)]; }
    }
  }
  function boxV(src, dst, w, h, r) {
    const k = 1 / (2 * r + 1);
    for (let x = 0; x < w; x++) {
      let acc = src[x] * (r + 1);
      for (let i = 1; i <= r; i++) acc += src[x + Math.min(i, h - 1) * w];
      for (let y = 0; y < h; y++) { dst[x + y * w] = acc * k; acc += src[x + Math.min(y + r + 1, h - 1) * w] - src[x + Math.max(y - r, 0) * w]; }
    }
  }
  // perkiraan blur Gauss dengan tiga kali blur kotak
  function boxes(sigma) {
    const n = 3, wIdeal = Math.sqrt(12 * sigma * sigma / n + 1); let wl = Math.floor(wIdeal); if (wl % 2 === 0) wl--;
    const m = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4));
    return [0, 1, 2].map(i => ((i < m ? wl : wl + 2) - 1) / 2);
  }
  function blur(src, w, h, sigma) {
    const a = Float32Array.from(src);
    if (!(sigma >= 0.35)) return a;
    const b = new Float32Array(src.length);
    for (const r of boxes(sigma)) { if (r < 1) continue; boxH(a, b, w, h, r); boxV(b, a, w, h, r); }
    return a;
  }
  // penebal garis: ambil nilai terbesar di sekitar titik
  function maxFilter(src, w, h, r) {
    if (r < 1) return src;
    const t = new Float32Array(src.length), o = new Float32Array(src.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let k = Math.max(0, x - r), e = Math.min(w - 1, x + r); k <= e; k++) { const v = src[y * w + k]; if (v > m) m = v; } t[y * w + x] = m; }
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { let m = 0; for (let k = Math.max(0, y - r), e = Math.min(h - 1, y + r); k <= e; k++) { const v = t[k * w + x]; if (v > m) m = v; } o[y * w + x] = m; }
    return o;
  }
  function quantile(arr, q, onlyPositive) {
    const n = arr.length, step = Math.max(1, Math.floor(n / 40000)), s = [];
    for (let i = 0; i < n; i += step) { const v = arr[i]; if (!onlyPositive || v > 0) s.push(v); }
    if (!s.length) return 0;
    s.sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))))];
  }
  // pensil: color dodge (abu-abu dibagi kebalikan yang diburamkan)
  function dodge(g, w, h, sigma, gain) {
    const inv = new Float32Array(g.length); for (let i = 0; i < g.length; i++) inv[i] = 1 - g[i];
    const b = blur(inv, w, h, sigma), out = new Float32Array(g.length);
    for (let i = 0; i < g.length; i++) { const d = g[i] / Math.max(1e-3, 1 - b[i]); out[i] = clamp01((1 - Math.min(1, d)) * gain); }
    return out;
  }

  const STYLES = [
    ['asli', 'Asli'], ['garis', 'Garis'], ['sketsa', 'Sketsa'], ['arang', 'Arang'], ['tinta', 'Tinta'], ['kustom', 'Kustom']
  ];
  const DEF_CUSTOM = { detail: 6, tebal: 1, kontras: 6 };

  // banyaknya "tinta" di setiap titik (0 = kosong, 1 = garis penuh)
  function inkMask(style, rgba, w, h, opt) {
    const g = gray(rgba, w, h), s = Math.max(0.35, Math.min(w, h) / 700), n = w * h;
    let ink;
    if (style === 'garis') {
      // garis tepi (difference of Gaussians): tipis dan bersih
      const g1 = blur(g, w, h, 0.8 * s + 0.2), g2 = blur(g, w, h, (0.8 * s + 0.2) * 1.7), d = new Float32Array(n);
      for (let i = 0; i < n; i++) d[i] = g2[i] - g1[i];
      const q = Math.max(0.012, quantile(d, 0.97, true));
      ink = new Float32Array(n);
      for (let i = 0; i < n; i++) ink[i] = Math.pow(clamp01((d[i] - q * 0.12) / (q * 0.58)), 0.8);
    } else if (style === 'sketsa') {
      ink = dodge(g, w, h, 6 * s + 0.6, 1.9);
      for (let i = 0; i < n; i++) ink[i] = Math.pow(ink[i], 0.85);
    } else if (style === 'arang') {
      const lines = maxFilter(dodge(g, w, h, 10 * s + 1, 2.4), w, h, Math.round(0.8 * s));
      ink = new Float32Array(n);
      for (let i = 0; i < n; i++) { const shade = Math.pow(1 - g[i], 2) * 0.5; ink[i] = clamp01(Math.max(lines[i], shade) * 1.05); }
    } else if (style === 'tinta') {
      // tinta tegas: lebih gelap daripada sekitarnya, atau memang gelap sekali
      const m = blur(g, w, h, 16 * s + 2), raw = new Float32Array(n);
      for (let i = 0; i < n; i++) raw[i] = (g[i] < m[i] - 0.055 || g[i] < 0.18) ? 1 : 0;
      ink = blur(raw, w, h, 0.5 * s + 0.15);
    } else if (style === 'kustom') {
      const c = Object.assign({}, DEF_CUSTOM, opt || {});
      const detail = Math.min(10, Math.max(1, +c.detail || 6)), tebal = Math.min(3, Math.max(0, Math.round(+c.tebal || 0))), kontras = Math.min(10, Math.max(1, +c.kontras || 6));
      ink = dodge(g, w, h, (11 - detail) * 1.3 * s + 0.6, 0.7 + kontras * 0.28);
      ink = maxFilter(ink, w, h, Math.round(tebal * Math.max(1, s * 0.8)));
    } else {
      ink = new Float32Array(n); for (let i = 0; i < n; i++) ink[i] = 1 - g[i];
    }
    return ink;
  }
  // gabungkan tinta dengan warna garis: latar transparan supaya kertas tetap terlihat
  function compose(ink, w, h, rgb, out) {
    out = out || new Uint8ClampedArray(w * h * 4);
    for (let i = 0, j = 0; i < w * h; i++, j += 4) { out[j] = rgb[0]; out[j + 1] = rgb[1]; out[j + 2] = rgb[2]; out[j + 3] = Math.round(clamp01(ink[i]) * 255); }
    return out;
  }
  function render(style, rgba, w, h, rgb, opt) {
    if (style === 'asli') return Uint8ClampedArray.from(rgba);
    return compose(inkMask(style, rgba, w, h, opt), w, h, rgb);
  }
  const api = { gray, blur, maxFilter, quantile, dodge, inkMask, compose, render, STYLES, DEF_CUSTOM, boxes };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DImg = api;
})(typeof self !== 'undefined' ? self : this);
