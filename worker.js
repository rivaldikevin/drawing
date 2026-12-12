/* Drawing — pengolah gambar di latar belakang supaya layar tetap lancar */
importScripts('img.js');
let SRC = null;
self.onmessage = e => {
  const m = e.data;
  if (m.type === 'load') { SRC = { w: m.w, h: m.h, data: new Uint8ClampedArray(m.buf) }; self.postMessage({ id: m.id, ok: true }); return; }
  if (m.type === 'render') {
    if (!SRC) { self.postMessage({ id: m.id, err: 'nosrc' }); return; }
    const out = self.DImg.render(m.style, SRC.data, SRC.w, SRC.h, m.rgb, m.opt);
    self.postMessage({ id: m.id, w: SRC.w, h: SRC.h, buf: out.buffer }, [out.buffer]);
  }
};
