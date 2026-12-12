/* Drawing — contoh gambar latihan (gambar garis buatan sendiri, bebas dipakai) */
(function (root) {
  'use strict';
  const S = (body, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || '0 0 300 300'}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const SAMPLES = [
    { id: 'daun', name: 'Daun', level: 'Mudah', svg: S(`<g transform="rotate(-28 150 160)">
      <path d="M150 38 C 214 86, 236 176, 150 262 C 64 176, 86 86, 150 38 Z"/>
      <path d="M150 60 C 152 130, 151 205, 150 288"/>
      <path d="M150 104 C 162 98, 172 92, 180 84"/><path d="M151 104 C 138 98, 128 92, 120 84"/>
      <path d="M150 142 C 168 134, 182 124, 194 112"/><path d="M151 142 C 132 134, 118 124, 106 112"/>
      <path d="M150 184 C 168 176, 184 164, 197 150"/><path d="M151 184 C 132 176, 116 164, 103 150"/>
      <path d="M150 222 C 165 214, 178 204, 188 190"/><path d="M151 222 C 136 214, 122 204, 112 190"/></g>`) },
    { id: 'cangkir', name: 'Cangkir', level: 'Mudah', svg: S(`<ellipse cx="150" cy="236" rx="108" ry="22"/><path d="M78 236 C 100 248, 200 248, 222 236" stroke-width="3"/>
      <path d="M88 132 L101 214 C 104 232, 196 232, 199 214 L212 132"/><ellipse cx="150" cy="132" rx="62" ry="14"/>
      <path d="M100 136 C 122 145, 178 145, 200 136" stroke-width="3"/>
      <path d="M207 150 C 250 144, 252 200, 201 199"/><path d="M205 163 C 230 161, 232 186, 202 186"/>
      <path d="M128 106 C 114 90, 142 80, 128 58"/><path d="M153 100 C 139 82, 167 72, 153 46"/><path d="M178 106 C 164 90, 192 80, 178 60"/>`) },
    { id: 'gunung', name: 'Gunung', level: 'Mudah', svg: S(`<path d="M24 242 H276"/><path d="M34 242 L118 106 L166 176 L204 124 L268 242"/>
      <path d="M96 141 L118 106 L140 141 L129 133 L118 145 L107 133 Z"/><path d="M190 143 L204 124 L218 145 L211 140 L204 148 L197 140 Z"/>
      <circle cx="222" cy="72" r="24"/><path d="M60 84 q 9 -9 18 0 q 9 -9 18 0"/><path d="M98 58 q 6 -6 12 0 q 6 -6 12 0"/>
      <path d="M150 242 C 136 226, 168 214, 150 196" stroke-width="3"/>`) },
    { id: 'tulip', name: 'Tulip', level: 'Sedang', svg: S(`<path d="M150 168 C 147 206, 152 244, 150 288"/>
      <path d="M150 272 C 110 254, 92 218, 98 184 C 124 204, 142 230, 150 258"/><path d="M151 252 C 186 234, 202 202, 197 172 C 176 192, 160 214, 152 238"/>
      <path d="M108 92 C 102 136, 118 168, 150 170 C 182 168, 198 136, 192 92 C 176 108, 164 112, 150 84 C 136 112, 124 108, 108 92 Z"/>
      <path d="M150 84 C 136 116, 138 148, 150 170"/><path d="M150 84 C 164 116, 162 148, 150 170"/>`) },
    { id: 'rumah', name: 'Rumah', level: 'Sedang', svg: S(`<path d="M30 252 H270"/><path d="M82 252 V152 H218 V252"/><path d="M64 158 L150 86 L236 158"/>
      <path d="M190 120 V90 H210 V137"/><path d="M200 84 C 190 74, 212 66, 202 52" stroke-width="3"/>
      <path d="M134 252 V196 H166 V252"/><circle cx="159" cy="226" r="3"/>
      <rect x="96" y="172" width="28" height="28"/><path d="M110 172 V200 M96 186 H124" stroke-width="3"/>
      <rect x="176" y="172" width="28" height="28"/><path d="M190 172 V200 M176 186 H204" stroke-width="3"/>
      <path d="M250 252 V218"/><path d="M250 218 C 226 218, 222 186, 240 178 C 238 160, 262 156, 266 172 C 284 178, 278 216, 250 218 Z"/>`) },
    { id: 'ikan', name: 'Ikan', level: 'Sedang', svg: S(`<path d="M56 150 C 98 90, 188 90, 224 150 C 188 210, 98 210, 56 150 Z"/>
      <path d="M221 150 L266 112 C 254 138, 254 162, 266 188 Z"/><circle cx="92" cy="140" r="6"/>
      <path d="M120 114 C 104 134, 104 166, 120 186"/><path d="M128 104 C 150 80, 186 86, 196 116"/><path d="M140 196 C 152 216, 176 214, 182 192"/>
      <path d="M140 132 q 12 10 0 20 M164 124 q 12 10 0 20 M188 132 q 12 10 0 20 M152 156 q 12 10 0 20 M176 152 q 12 10 0 20" stroke-width="3"/>
      <circle cx="42" cy="104" r="6"/><circle cx="32" cy="78" r="4"/><circle cx="48" cy="58" r="3"/>`) },
    { id: 'kucing', name: 'Kucing', level: 'Sedang', svg: S(`<path d="M113 96 L119 58 L141 82 C 147 80, 153 80, 159 82 L181 58 L187 96 C 194 118, 178 138, 150 139 C 122 138, 106 118, 113 96 Z"/>
      <path d="M126 135 C 94 162, 88 226, 104 258 H196 C 212 226, 206 162, 174 135"/><path d="M137 258 C 135 236, 136 216, 139 200"/><path d="M163 258 C 165 236, 164 216, 161 200"/>
      <path d="M196 254 C 244 254, 254 210, 226 194"/><path d="M132 104 q 6 -6 12 0"/><path d="M156 104 q 6 -6 12 0"/>
      <path d="M146 114 H154 L150 119 Z" stroke-width="3"/><path d="M150 119 q -5 7 -11 3 M150 119 q 5 7 11 3" stroke-width="3"/>
      <path d="M124 116 L98 111 M124 122 L100 126 M176 116 L202 111 M176 122 L200 126" stroke-width="2.5"/>`) },
    { id: 'mawar', name: 'Mawar', level: 'Sulit', svg: S(`<path d="M150 104 C 139 104, 136 118, 149 121 C 163 123, 168 106, 156 99 C 144 93, 130 103, 134 119 C 138 134, 160 138, 170 124"/>
      <path d="M118 108 C 111 140, 129 162, 150 162 C 176 162, 192 140, 184 106"/><path d="M118 108 C 126 88, 142 82, 152 92"/><path d="M184 106 C 178 86, 162 80, 152 92"/>
      <path d="M104 104 C 90 146, 118 180, 150 180 C 186 180, 212 146, 196 100"/><path d="M104 104 C 114 92, 126 94, 133 103"/><path d="M196 100 C 186 90, 173 92, 167 100"/>
      <path d="M150 180 C 147 216, 152 248, 150 288"/><path d="M149 222 l -9 -7 M151 250 l 9 -7" stroke-width="3"/>
      <path d="M149 232 C 118 228, 98 212, 92 190 C 120 192, 140 206, 149 232 Z"/><path d="M149 232 C 128 216, 110 204, 93 191" stroke-width="2.5"/>
      <path d="M151 262 C 182 258, 202 242, 208 220 C 182 222, 160 236, 151 262 Z"/><path d="M151 262 C 172 246, 190 234, 207 221" stroke-width="2.5"/>`) }
  ];
  // ubah contoh menjadi gambar (garis hitam di kertas putih) untuk diolah seperti foto
  function sampleImage(s, size) {
    return new Promise((ok, no) => {
      const svg = s.svg.replace('stroke="currentColor"', 'stroke="#1a1c1e"');
      const img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size || 1400; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c); };
      img.onerror = e => { URL.revokeObjectURL(url); no(e); };
      img.src = url;
    });
  }
  const api = { SAMPLES, sampleImage };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DSamples = api;
})(typeof self !== 'undefined' ? self : this);
