// Pabrik model 3D: semua demit, orang, kendi dirakit dari bentuk dasar (tanpa file gambar).
// Semua koordinat ditulis di ruang model: kaki di y=0, muka menghadap +Z.

const PI = Math.PI;
const GEO = {};
function geo(k) {
  if (GEO[k]) return GEO[k];
  const [t, a, b] = k.split('_'); let g;
  if (t === 'sph') g = new THREE.SphereGeometry(1, 20, 14);
  else if (t === 'cyl') g = new THREE.CylinderGeometry(+a, 1, 1, +b || 18);
  else if (t === 'con') g = new THREE.ConeGeometry(1, 1, 14);
  else if (t === 'tor') g = new THREE.TorusGeometry(1, +a, 9, 30, +b * PI);
  else if (t === 'lid') g = new THREE.SphereGeometry(1, 18, 9, 0, 2 * PI, 0, PI / 2);
  else { // kotak bersudut tumpul tipis kayak barang asli
    const sg = t === 'bul' ? 4 : 3; g = new THREE.BoxGeometry(1, 1, 1, sg, sg, sg); const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), r = t === 'bul' ? .2 : .07;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); if (sg === 3) for (const k of ['x', 'y', 'z']) if (Math.abs(v[k]) < .4) v[k] = Math.sign(v[k]) * (.5 - r);
      const c = new THREE.Vector3(THREE.MathUtils.clamp(v.x, -.5 + r, .5 - r), THREE.MathUtils.clamp(v.y, -.5 + r, .5 - r), THREE.MathUtils.clamp(v.z, -.5 + r, .5 - r));
      const d = v.clone().sub(c); if (d.lengthSq() < 1e-9) continue; d.normalize(); n.setXYZ(i, d.x, d.y, d.z); p.setXYZ(i, c.x + d.x * r, c.y + d.y * r, c.z + d.z * r);
    }
  }
  return GEO[k] = g;
}
const KOL = {};
function kol(c) { return KOL[c] || (KOL[c] = new THREE.Color(c).convertSRGBToLinear()); }
function gelap(c, f) { const x = new THREE.Color(c).multiplyScalar(f); return '#' + x.getHexString(); }
function terang(c, f) { return '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), f).getHexString(); }

function redam(c, f) { const x = new THREE.Color(c), l = x.r * .3 + x.g * .59 + x.b * .11; f = f === undefined ? .25 : f; x.lerp(new THREE.Color(l, l * .98, l * .94), f).multiplyScalar(.94); return '#' + x.getHexString(); }
const MAT = {
  o: bahan(new THREE.MeshStandardMaterial({ vertexColors: true })),
  s: bahan(new THREE.MeshStandardMaterial({ vertexColors: true, skinning: true, morphTargets: true })),
  sj: bahan(new THREE.MeshStandardMaterial({ vertexColors: true, skinning: true })),
  m: bahan(new THREE.MeshStandardMaterial({ vertexColors: true, morphTargets: true })),
  g: pijar(new THREE.MeshBasicMaterial({ vertexColors: true })),
  h: bahan(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .72, depthWrite: false })),
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Matrix3();
const JW = { '#ffc83a': 14, '#d9a92b': 14, '#ffd21f': 14, '#c9a24a': 14, '#8a929b': 5, '#aab2ba': 5, '#6c757d': 5, '#9aa3ad': 5, '#8a6a48': 12, '#a87a4a': 4, '#6a3d1f': 4, '#5a3219': 4, '#8f6a3a': 4, '#1a2a4a': 6, '#2f5f8f': 6, '#1c1512': 16, '#2f8f55': 14, '#16181d': 14, '#22252c': 14, '#f2e3bd': 6, '#1b1a20': 6, '#e8833a': 6, '#c9661f': 6 };

// blendshape: bentuk dasar + bentuk tujuan, dicampur pakai bobot 0..1
const BENTUK_MUKA = ['kedip', 'alis', 'marah', 'mangap', 'senyum'];
const matr = (H, x, y, z, a, b, c, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x - H.p[0], y - H.p[1], z - H.p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(a, b, c));
class Bld {
  constructor(n, p) { this.n = n || 'badan'; this.p = p || [0, 0, 0]; this.b = { o: [], g: [], h: [] }; this.org = Bld.ORG; this.peta = Bld.PETA; this.laps = []; this.utama = null; this.jp = undefined; this.K = undefined; this.tebak = null; this.mor = []; }
  lap(o) { // lapis pahatan; tanpa isi = lapis utama badan ini
    if (!o) { if (!this.utama) { this.utama = new Lapis({ sel: Bld.SEL, k: this.K === undefined ? Bld.K : this.K, jn: Bld.JN, peta: this.peta, keriput: Bld.KER }); this.laps.push(this.utama); } return this.utama; }
    const l = new Lapis(o); this.laps.push(l); return l;
  }
  jen(c, g, y) { if (this.jp !== undefined) return this.jp; if (this.tebak) return this.tebak(c, g, y); if (this.peta && this.peta[c] !== undefined) return this.peta[c]; return JW[c] || 0; }
  put(g, c, x, y, z, sx, sy, sz, rx, ry, rz) {
    let k = 'o'; if (c[0] === '*') { k = 'g'; c = c.slice(1); } else if (c[0] === '~') { k = 'h'; c = c.slice(1); }
    _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e);
    this.b[k].push([g, kol(c), new THREE.Matrix4().compose(_v.set(x - this.p[0], y - this.p[1], z - this.p[2]), _q, _s.set(sx, sy, sz)), this.jen(c, g, y)]); return this;
  }
  daging(c, a, b, d) { return this.org && this.jp === undefined && c[0] !== '*' && c[0] !== '~' && Math.max(a, b, d) > .045 && Math.min(a, b, d) > .018; }
  sp(c, x, y, z, a, b, d, rx, ry, rz) { b = b === undefined ? a : b; d = d === undefined ? a : d; if (this.daging(c, a, b, d)) { this.lap().sp(c, x, y, z, a, b, d, rx, ry, rz); return this; } return this.put(geo('sph'), c, x, y, z, a, b, d, rx, ry, rz); }
  bx(c, x, y, z, w, h, d, rx, ry, rz) { return this.put(geo('box'), c, x, y, z, w, h, d, rx, ry, rz); }
  cy(c, x, y, z, r, h, rx, ry, rz, t) { return this.put(geo('cyl_' + (t === undefined ? 1 : t)), c, x, y, z, r, h, r, rx, ry, rz); }
  cn(c, x, y, z, r, h, rx, ry, rz) { if (this.daging(c, r, r, h) && r > .05) { const u = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), q = h * .5; this.lap().ln(c, [x - u.x * q * .7, y - u.y * q * .7, z - u.z * q * .7], [x + u.x * q, y + u.y * q, z + u.z * q], r * .85, .08); return this; } return this.put(geo('con'), c, x, y, z, r, h, r, rx, ry, rz); }
  to(c, x, y, z, r, t, rx, ry, rz, arc) { return this.put(geo('tor_' + (t || .2) + '_' + (arc || 2)), c, x, y, z, r, r, r, rx, ry, rz); }
  lt(c, pts, x, y, z, sx, sy, sz, rx, ry, rz) { const g = Bld.LIPAT ? kainGeo(pts, Bld.LIPAT) : new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 32); return this.put(g, c, x || 0, y || 0, z || 0, sx || 1, sy || sx || 1, sz || sx || 1, rx, ry, rz); }
  // garis tebal dari titik ke titik
  ln(c, a, b, r, t) { if (this.daging(c, r, r, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))) { this.lap().ln(c, a, b, r, t); return this; } return this.putLn(c, a, b, r, t); }
  putLn(c, a, b, r, t) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), e = new THREE.Euler().setFromQuaternion(q);
    return this.put(geo('cyl_' + (t === undefined ? 1 : t)), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, L, r, e.x, e.y, e.z);
  }
  mesh(mats) {
    for (const l of this.laps) { const g = l.geo(); if (!g) continue; g.setAttribute('color', new THREE.BufferAttribute(warnai(g, null), 3)); this.b.o.push([g, null, new THREE.Matrix4().makeTranslation(-this.p[0], -this.p[1], -this.p[2]), 0]); } this.laps = [];
    const G = new THREE.Group(); G.name = this.n; G.position.set(...this.p);
    for (const k of ['o', 'g', 'h']) if (this.b[k].length) { const m = new THREE.Mesh(gabung(this.b[k]), (mats || MAT)[k]); m.castShadow = k === 'o'; m.receiveShadow = k === 'o'; G.add(m); }
    if (this.mor.length) { const L = this.mor, g = gabung(L.map(e => [e.g, e.c, e.b, e.j])), a = g.attributes.position.array; g.morphAttributes.position = BENTUK_MUKA.map(n => { const q = gabung(L.map(e => [(e.tg && e.tg[n]) || e.g, e.c, (e.t && e.t[n]) || e.b, e.j])).attributes.position.array; for (let i = 0; i < q.length; i++) q[i] -= a[i]; return new THREE.BufferAttribute(q, 3); }); g.morphTargetsRelative = true; const m = new THREE.Mesh(g, MAT.m); m.receiveShadow = true; m.userData.mor = 1; m.name = 'wajah'; G.add(m); }
    return G;
  }
}
Bld.ORG = false; Bld.PETA = null; Bld.SEL = .026; Bld.K = .05; Bld.JN = 0; Bld.KER = null; Bld.LIPAT = null;
function gabung(list) {
  let nv = 0, ni = 0; for (const [g] of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), Q = new Float32Array(nv), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let o = 0, q = 0;
  for (const [g, c, m, j] of list) {
    const p = g.attributes.position, n = g.attributes.normal, gc = c ? null : g.attributes.color.array, gj = c ? null : g.attributes.jn.array; _n.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(m); P[(o + i) * 3] = _v.x; P[(o + i) * 3 + 1] = _v.y; P[(o + i) * 3 + 2] = _v.z;
      _v.fromBufferAttribute(n, i).applyMatrix3(_n).normalize(); N[(o + i) * 3] = _v.x; N[(o + i) * 3 + 1] = _v.y; N[(o + i) * 3 + 2] = _v.z;
      if (c) { const s = .86 + .14 * _v.y; C[(o + i) * 3] = c.r * s; C[(o + i) * 3 + 1] = c.g * s; C[(o + i) * 3 + 2] = c.b * s; Q[o + i] = j; } else { C[(o + i) * 3] = gc[i * 3]; C[(o + i) * 3 + 1] = gc[i * 3 + 1]; C[(o + i) * 3 + 2] = gc[i * 3 + 2]; Q[o + i] = gj[i]; }
    }
    const flip = m.determinant() < 0;
    if (g.index) for (let i = 0; i < g.index.count; i += 3) { I[q + i] = g.index.array[i] + o; I[q + i + 1] = g.index.array[i + (flip ? 2 : 1)] + o; I[q + i + 2] = g.index.array[i + (flip ? 1 : 2)] + o; }
    else for (let i = 0; i < p.count; i++) I[q + i] = o + i;
    q += g.index ? g.index.count : p.count; o += p.count;
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('color', new THREE.BufferAttribute(C, 3)); r.setAttribute('jn', new THREE.BufferAttribute(Q, 1)); r.setIndex(new THREE.BufferAttribute(I, 1)); r.computeBoundingSphere(); return r;
}

// ---------- MUKA ----------
// A = jangkar: H (part kepala), y (tinggi mata), f (z muka), e (ukuran mata), s (jarak mata), x; hm = kepala manusia (skalanya)
const _z3 = new THREE.Vector3(0, 0, 1), _x3 = new THREE.Vector3(1, 0, 0), _q2 = new THREE.Quaternion(), _e2 = new THREE.Euler();
function kelopakM(H, c, X, Y, Z, r, th, miring, tt, d) { const M = (t, mr) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromAxisAngle(_z3, mr).multiply(new THREE.Quaternion().setFromAxisAngle(_x3, -t))); return matr(H, X, Y, Z, r, r, r, e.x, e.y, e.z); }; H.mor.push({ g: geo('lid'), c: kol(c), j: H.jp === undefined ? 0 : H.jp, b: M(th, miring), t: { kedip: M(tt, miring * .3), alis: M(th + .28, miring), marah: M(Math.min(th, .2), d * .36) } }); }
function kelopak(H, c, X, Y, Z, r, th, miring, atas) { _q.setFromAxisAngle(_z3, miring); _q2.setFromAxisAngle(_x3, atas ? -th : PI - th); _e2.setFromQuaternion(_q.multiply(_q2)); H.put(geo('lid'), c, X, Y, Z, r, r, r, _e2.x, _e2.y, _e2.z); }
function barisGigi(H, x, y, z, w, h, n, atas, runcing, c) { H.jp = J.licin; for (let i = 0; i < n; i++) { const t = (i + .5) / n * 2 - 1, X = x + t * w, Z = z - w * .5 * t * t, tr = runcing && (i % 3 === 1 || runcing > 1), a = h * (1 - Math.abs(t) * .35) * (tr ? 1.7 : 1); tr ? H.put(geo('con'), c, X, y + (atas ? -a * .5 : a * .5), Z, w / n * .95, a, w / n * .8, atas ? PI : 0, 0, 0) : H.put(geo('box'), c, X, y + (atas ? -a * .5 : a * .5), Z, w / n * 1.9, a, w * .22, 0, t * -.6, 0); } H.jp = undefined; }
function muka(A, mata, mulut) {
  const { H, y, f, s } = A, hm = A.hm, org = H.org && !A.keras, x = A.x || 0, K = '#150d0b', e0 = A.e, e = hm ? e0 : e0 * (org ? .84 : .9), kul = A.kulit || '#a88c70', lid = gelap(kul, .8), S = (c, X, Y, Z, a, b, d, rx, ry, rz) => H.put(geo('sph'), c, X, Y, Z, a, b, d, rx, ry, rz);
  const satu = mata === '1', xs = satu ? [0] : [-s, s], E = satu ? e * 1.6 : e, zc = hm ? f - e - (satu ? E * .4 : 0) : f - E * (org ? .42 : .3), L = org && !hm ? H.lap() : null;
  for (const q of xs) {
    const X = x + q, d = Math.sign(q), nyala = mata === 'g', tutup = mata === 't';
    if (L && !A.lubang) { L.uk(X, y - E * .05, zc + E * .95, E * 1.3, E * 1.02, E * .8, E * .55); L.cat('#1a0c0c', X, y - E * .1, zc + E * .7, E * 2.3, .6); L.ln(kul, [X - E * 1.15, y + E * (1.2 - (mata === 'm' ? d * -.35 : 0)), zc + E * .55], [X + E * 1.15, y + E * (1.2 - (mata === 'm' ? d * .35 : 0)), zc + E * .55], E * .38); }
    H.jp = J.licin; if (!tutup) {
      S(nyala ? '#1a0d08' : A.putih || '#ddd2c0', X, y, zc, E, E, E); const ix = X - d * E * .05, pk = mata === 'k' ? .1 : .21;
      if (nyala) { S('*#ff4a12', ix, y, zc + E * .78, E * .58, E * .58, E * .29); S('*#ffe9a0', ix, y, zc + E * .9, E * .2, E * .34, E * .21); }
      else { S('#140c08', ix, y, zc + E * .785, E * .55, E * .55, E * .26); S(A.iris || (mata === 'k' ? '#9aa58c' : '#6a3c1c'), ix, y, zc + E * .8, E * .5, E * .5, E * .262); S('#050303', ix, y, zc + E * .88, E * (pk + .03), E * (pk + .03), E * .198); S('*#ffffff', ix + E * .2, y + E * .24, zc + E * 1.01, E * .07, E * .07, E * .03); }
    }
    H.jp = hm || org ? J.kulit : undefined; const at = { n: .1, s: .06, m: .24, t: -.22, k: .62, o: .7 }[mata], bw = { n: -.27, t: -.22, s: -.42, k: -.62 }[mata], mr = (mata === 'm' ? d * .34 : mata === 's' ? d * -.16 : d * .03);
    const bb = bw === undefined ? (hm ? -.4 : -.55) : bw; kelopakM(H, lid, X, y, zc, E * 1.1, at === undefined ? (hm ? .34 : .5) : at, mr, Math.min(bb - .06, -.2), d); kelopak(H, lid, X, y, zc, E * 1.08, bb, mr * .3, 0);
    if (!org && !hm && mata === 'm') H.bx(K, X, y + E * 1.25, zc + E * .8, E * 2.2, E * .34, E * .5, 0, 0, satu ? 0 : d * .4); H.jp = undefined;
  }
  if (mulut === '-') return; const gg = '#cfc19a', my = y - (A.m || e0 * 2.1), mf = f + (A.mf || 0), w = A.mw || e0 * 1.35, T = A.mt || e0 * .3, LL = hm ? H.laps.find(l => l.jn === J.kulit || l.jn === J.batu) : L, M = mulut;
  if (M === 's' || M === 'c' || M === 'd') { // mulut mingkem
    const u = M === 's' ? 1 : M === 'c' ? -1 : 0, n = 7, pt = i => { const t = i / (n - 1) * 2 - 1; return [x + t * w * 1.12, my + u * t * t * w * .42 - u * w * .12, mf - t * t * w * (hm ? .5 : .3) + (hm ? T * .1 : 0)]; };
    for (let i = 0; i < n - 1; i++) { if (LL && !A.lubang) { const a = pt(i), b = pt(i + 1), r = hm ? w * .2 : w * .2; for (const q of [-1, 1]) LL.ln(hm ? A.bibir : kul, [a[0], a[1] + q * r * .8, a[2] - r * .5], [b[0], b[1] + q * r * .8, b[2] - r * .5], r); } H.putLn(K, pt(i), pt(i + 1), w * (hm ? .05 : .075)); } if (A.lubang) { barisGigi(H, x, my + w * .42, mf, w * 1.1, w * .5, 8, 1, 0, gg); barisGigi(H, x, my - w * .5, mf - T * .2, w, w * .42, 8, 0, 0, gg); } return;
  }
  const W = w * (M === 'o' ? .74 : 1.24), h = w * { o: .82, g: .56, t: .5, l: .5 }[M], up = M === 'o' ? 0 : w * .28; if (LL) { LL.uk(x, my, mf + T * .2, W, h, T * 2.6 + w * .55, w * .16); if (up) for (const q of [-1, 1]) LL.uk(x + q * W * .82, my + up * .75, mf - w * .2, W * .42, h * .42, T * 2 + w * .4, w * .16, 0, 0, q * .5); LL.cat('#0d0303', x, my, mf - w * .55, w * 1.15, .97); } else S('#140505', x, my, mf - T * .2, W, h, T * 1.1);
  if (hm && LL && !A.lubang) { const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, p = v => { const X = Math.sin(v) * W * 1.1; return [x + X, my + Math.cos(v) * h * 1.18 + up * (X / W) ** 2 * .9, mf - T * .3 - (X / W) ** 2 * w * .42]; }; LL.ln(A.bibir, p(a), p(b), w * .17); } }
  const gz = LL ? mf - w * .22 : mf + T * .5; if (M === 'g') { barisGigi(H, x, my + h * .88, gz, W * .9, h * .82, 8, 1, hm && A.R < .2 ? 1 : 0, gg); barisGigi(H, x, my - h * .9, gz - T * .3, W * .78, h * .62, 7, 0, 0, gg); } if (M === 'o') barisGigi(H, x, my + h * .9, gz - T * .4, W * .7, h * .3, 5, 1, 0, gg);
  if (M === 't') { barisGigi(H, x, my + h * .9, gz, W * .9, h * .55, 8, 1, 0, gg); H.jp = J.licin; for (const q of [-1, 1]) { H.put(geo('con'), gg, x + q * W * .58, my + h * .15, gz + T * .4, w * .17, w * .95, w * .17, PI, 0, 0); H.put(geo('con'), gg, x + q * W * .42, my - h * .35, gz, w * .13, w * .6, w * .13); } H.jp = undefined; }
  if (M === 'l') { barisGigi(H, x, my + h * .9, gz, W * .85, h * .5, 7, 1, 0, gg); H.jp = J.licin; let a = [x, my - h * .2, gz - w * .2]; for (const [dy, dz] of [[-.5, .5], [-1.1, .75], [-1.8, .72], [-2.4, .6]]) { const b = [x + Math.sin(dy * 2) * w * .08, my + dy * w * .8, mf + dz * w * .45]; S('#a8323c', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w * .4, w * .52, w * .15, .15); a = b; } H.jp = undefined; }
  if (M === 'o' || M === 'g') { H.jp = J.licin; S('#8a2a30', x, my - h * .62, gz - w * .25, W * .55, h * .35, w * .4); H.jp = undefined; }
}

// ---------- AKSESORIS ----------
// R (radius kepala), T (y puncak kepala), cy (pusat kepala y), cz, N [y,r] leher, L [x,y,z] tangan, P [y,z] punggung, B part badan
function pakai(A, n, w) {
  const { H, B, R, T } = A, x = A.x || 0, z = A.cz || 0, [hx, hy, hz] = A.L, C = A.AR || B, K = '#17110f', c2 = w[2], f = A.f;
  const hs = A.hm || 1, hy0 = T - .146 * hs, kp = (c, dy, a, b, d, rx) => { H.put(geo('lid'), c, x, hy0 + dy * hs, z, a * hs, b * hs, d * hs, rx, 0, 0); }, SH = A.hm ? {
    topi() { H.jp = J.kain; kp('#1a2a4a', .058, .1, .1, .121, -.06); H.bx('#16233f', x, hy0 + .068 * hs, z + .145 * hs, .15 * hs, .01 * hs, .1 * hs, .16); H.sp('#c9a24a', x, hy0 + .1 * hs, z + .108 * hs, .016 * hs, .016 * hs, .006 * hs); H.jp = undefined; },
    helm() { H.jp = J.licin; kp('#1f7a45', .03, .124, .136, .142, -.22); H.put(geo('tor_.07_2'), '#14161a', x, hy0 + .03 * hs, z, .122 * hs, .14 * hs, .12 * hs, PI / 2 - .22, 0, 0); H.bx('#1c2024', x, hy0 + .082 * hs, z + .152 * hs, .2 * hs, .014 * hs, .09 * hs, .22); H.bx('#e9ecef', x, hy0 + .152 * hs, z + .03 * hs, .03 * hs, .03 * hs, .18 * hs, .1); H.jp = undefined; for (const q of [-1, 1]) H.putLn('#14161a', [x + q * .095 * hs, hy0 + .01 * hs, z], [x + q * .03 * hs, hy0 - .098 * hs, z + .045 * hs], .006 * hs); },
    blangkon() { H.jp = J.kain; kp('#4a2c18', .052, .1, .094, .121, -.1); H.sp('#4a2c18', x, hy0 + .02 * hs, z - .125 * hs, .034 * hs, .03 * hs, .026 * hs); for (let i = 0; i < 4; i++) H.put(geo('tor_.055_2'), i % 2 ? '#8a6230' : '#3a2010', x, hy0 + (.06 + i * .016) * hs, z - .003 * i * hs, (.1005 - i * i * .0012) * hs, (.1215 - i * i * .0014) * hs, .1 * hs, PI / 2 - .1 - i * .05, 0, 0); H.jp = undefined; },
    peci() { H.jp = J.kain; H.put(geo('cyl_0.93'), '#17161c', x, hy0 + .115 * hs, z - .004 * hs, .096 * hs, .1 * hs, .116 * hs, -.07, 0, 0); H.jp = undefined; },
  } : {}, S = {
    topi() { H.sp('#1a2a4a', x, T - R * .22, z, R * 1.02, R * .5, R * 1.02); H.bx('#1a2a4a', x, T - R * .2, z + R * .95, R * 1.3, R * .12, R * .9, .12); H.sp('#ffd21f', x, T + R * .05, z + R * .85, R * .16); },
    'topi-lebar'() { H.cy('#f2e3bd', x, T - R * .18, z, R * 1.75, R * .1); H.sp('#f2e3bd', x, T - R * .1, z, R * .85, R * .55, R * .85); H.to(c2, x, T - R * .1, z, R * .85, .1, PI / 2); },
    peci() { H.cy('#1b1a20', x, T + R * .12, z, R * .78, R * .62, 0, 0, 0, .9); },
    blangkon() { H.sp('#6a3d1f', x, T - R * .2, z, R * 1.03, R * .55, R * 1.03); H.to('#d9a92b', x, T - R * .25, z, R * .98, .08, PI / 2); H.sp('#6a3d1f', x, T - R * .25, z - R * 1.05, R * .25); },
    konde() { H.sp('#1c1512', x, T - R * .2, z - R * .85, R * .55); H.ln('*#ffd21f', [x - R * .8, T - R * .05, z - R * .85], [x + R * .8, T - R * .25, z - R * .85], R * .05); },
    mahkota() { H.cy('#ffc83a', x, T + R * .02, z, R * .72, R * .34, 0, 0, 0, 1.12); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, X = x + Math.sin(a) * R * .74, Z = z + Math.cos(a) * R * .74; H.cn('#ffc83a', X, T + R * .36, Z, R * .2, R * .45); H.sp('*#ff3d5a', X, T + R * .6, Z, R * .08); } },
    helm() { H.sp('#2f8f55', x, T - R * .5, z - R * .05, R * 1.18, R * 1.0, R * 1.14); H.bx('#16181d', x, T - R * .1, z + R * .98, R * 1.5, R * .2, R * .35, .3); H.bx('#ffffff', x, T + R * .35, z + R * .2, R * .2, R * .3, R * 1.1); },
    'topi-pejabat'() { H.sp('#1d2433', x, T - R * .15, z, R * 1.0, R * .5, R * 1.0); H.cn('#d7262b', x, T + R * .4, z, R * .4, R * .5); H.to('#d9a92b', x, T - R * .2, z, R * .98, .09, PI / 2); H.bx('#ffe34a', x, A.y + R * .1, f + R * .22, R * .34, R * 1.0, R * .04); H.bx('#d7262b', x, A.y + R * .1, f + R * .25, R * .08, R * .7, R * .04); },
    'topi-segitiga'() { H.sp('#20242e', x, T - R * .1, z, R * .8, R * .55, R * .8); for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3 + PI; H.bx('#20242e', x + Math.sin(a) * R * .72, T + R * .02, z + Math.cos(a) * R * .72, R * 1.7, R * .46, R * .14, 0, a); } H.ln('#f4efe2', [x + R * .6, T + R * .1, z], [x + R * 1.1, T + R * .9, z - R * .3], R * .12, .3); },
    'topi-koki'() { H.cy('#ffffff', x, T + R * .1, z, R * .7, R * .55); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; H.sp('#ffffff', x + Math.sin(a) * R * .45, T + R * .55, z + Math.cos(a) * R * .45, R * .42); } },
    'ikat-kepala'() { H.to('#d7262b', x, T - R * .48, z, R * .97, .13, PI / 2); H.ln('#d7262b', [x, T - R * .5, z - R], [x + R * .5, T - R * .9, z - R * 1.5], R * .1); },
    kacamata() { if (A.hm) { const e = A.e * 1.85; H.jp = J.licin; for (const q of [-1, 1]) { H.put(geo('tor_.09_2'), '#14151a', x + q * A.s * 1.06, A.y - e * .1, f + A.e * .55, e, e * .86, e); H.putLn('#14151a', [x + q * (A.s + e), A.y, f + A.e * .4], [x + q * A.R * .8, A.y + A.e * .2, z], A.e * .1); } H.putLn('#14151a', [x - A.s * .3, A.y, f + A.e * .7], [x + A.s * .3, A.y, f + A.e * .7], A.e * .12); H.jp = undefined; return; } const e = A.e * 1.45; for (const q of [-1, 1]) { H.put(geo('cyl_1'), '#14151a', x + q * A.s * 1.05, A.y, f + A.e * .62, e, A.e * .22, e, PI / 2); H.put(geo('cyl_1'), '#3a5f7a', x + q * A.s * 1.05, A.y, f + A.e * .7, e * .78, A.e * .2, e * .78, PI / 2); H.sp('*#ffffff', x + q * A.s * 1.05 - e * .3, A.y + e * .3, f + A.e * .84, e * .2, e * .1, e * .04, 0, 0, .7); } H.bx('#14151a', x, A.y, f + A.e * .62, A.s, A.e * .2, A.e * .2); },
    kumis() { const my = A.y - (A.m || A.e * 2.1) + A.e * .75; for (const q of [-1, 1]) H.sp(K, x + q * A.e * .85, my, f + A.e * .35 + (A.mf || 0), A.e * .95, A.e * .34, A.e * .3, 0, 0, q * .28); },
    masker() { H.sp('#e9eef2', x, A.y - A.e * 2.1, f - A.e * .2, A.e * 2.2, A.e * 1.3, A.e * .8); },
    'hidung-badut'() { H.sp('#e23b3b', x, A.y - A.e * .9, f + A.e * .5, A.e * .8); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) H.sp('#ff8a1f', x + q * R * (1 + i * .12), T - R * (.3 + i * .35), z, R * .38); },
    headset() { H.to('#22252c', x, T - R * .95, z, R * 1.12, .1, 0, 0, 0, 1); for (const q of [-1, 1]) { H.cy('#22252c', x + q * R * 1.12, T - R * .95, z, R * .42, R * .3, 0, 0, PI / 2); H.cy('*' + c2, x + q * R * 1.3, T - R * .95, z, R * .25, R * .06, 0, 0, PI / 2); } },
    pita() { for (const q of [-1, 1]) H.cn(c2, x + R * .55 + q * R * .3, T - R * .08, z + R * .35, R * .28, R * .45, 0, 0, q * PI / 2); H.sp(c2, x + R * .55, T - R * .08, z + R * .35, R * .15); },
    bunga() { for (const [i, c] of ['#ffffff', c2, '#ffffff'].entries()) { const X = x + R * (.55 + i * .22), Y = T - R * (.12 + i * .28); for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; H.sp(c, X + Math.cos(a) * R * .14, Y + Math.sin(a) * R * .14, z + R * .6, R * .12, R * .12, R * .06); } H.sp('#ffd21f', X, Y, z + R * .65, R * .09); } },
    tanduk() { for (const q of [-1, 1]) { H.ln('#e9d8b4', [x + q * R * .55, T - R * .25, z], [x + q * R * 1.0, T + R * .25, z], R * .2, .7); H.ln('#c9a86b', [x + q * R * 1.0, T + R * .25, z], [x + q * R * .85, T + R * .85, z], R * .14, .1); } },
    'api-kepala'() { for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; H.cn('*#ff6a1f', x + Math.sin(a) * R * .45, T + R * .2, z + Math.cos(a) * R * .45, R * .3, R * (.8 + i % 2 * .4)); } H.cn('*#ffd94a', x, T + R * .45, z, R * .35, R * 1.3); },
    antena() { for (const q of [-1, 1]) { H.ln('#9aa3ad', [x + q * R * .15, T - R * .05, z], [x + q * R * .7, T + R * .9, z], R * .045); H.sp('*#ff3d3d', x + q * R * .7, T + R * .9, z, R * .1); } },
    lampu() { H.cy('#33383f', x, T + R * .06, z, R * .35, R * .16); H.sp('*#ffe24a', x, T + R * .28, z, R * .3); },
    lilin() { const [X, Y, Z] = A.pu || [x, T, z]; H.cy('#f7efe0', X, Y + R * .3, Z, R * .2, R * .7); H.sp('*#ffb81f', X, Y + R * .85, Z, R * .13, R * .25, R * .13); },
    dupa() { C.cy('#a85a34', hx, hy, hz, .11, .12, 0, 0, 0, 1.3); for (let i = -1; i < 2; i++) { C.ln('#8f1414', [hx + i * .04, hy, hz], [hx + i * .1, hy + .36, hz], .012); C.sp('*#ff6a1f', hx + i * .1, hy + .37, hz, .024); } },
    panci() { H.cy('#aab2ba', x, T + R * .18, z, R * .95, R * .55, 0, 0, 0, 1.08); H.to('#6c757d', x, T + R * .45, z, R * 1.02, .06, PI / 2); H.bx('#33383f', x + R * 1.5, T + R * .25, z, R * 1, R * .14, R * .2); },
    sedotan() { H.ln('#ff5fa2', [x + R * .25, T - R * .2, z], [x + R * .55, T + R * .8, z], R * .08); H.ln('#ffffff', [x + R * .55, T + R * .8, z], [x + R * 1.0, T + R * .95, z], R * .08); },
    kalung() { B.to('#ffc83a', x, A.N[0], A.N[2] || 0, A.N[1], .12, PI / 2 - .25); B.sp('*#ffe27a', x, A.N[0] - A.N[1] * .35, (A.N[2] || 0) + A.N[1] * 1.02, A.N[1] * .24); },
    rantai() { for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * PI * 1.1; B.to('#8a929b', x + Math.sin(a) * A.N[1] * 1.15, A.N[0] - .12 - Math.cos(a) * .2, (A.N[2] || 0) + Math.cos(a) * A.N[1] * 1.1, .05, .3, 0, i % 2 ? 1.4 : .2, a); } },
    dasi() { const y = A.N[0], zz = (A.N[2] || 0) + A.N[1]; B.sp(c2 === '#333' ? '#d7262b' : c2, x, y - .02, zz, .055, .045, .04); B.bx(c2 === '#333' ? '#d7262b' : c2, x, y - .18, zz + .03, .1, .28, .03, -.06); },
    lanyard() { const y = A.N[0], zz = (A.N[2] || 0) + A.N[1]; B.bx('#ffffff', x, y - .34, zz + .05, .14, .18, .02); B.bx('#1f86c9', x, y - .3, zz + .065, .1, .05, .02); },
    syal() { B.to('#d7262b', x, A.N[0], A.N[2] || 0, A.N[1] * 1.02, .22, PI / 2); B.bx('#ffffff', x + A.N[1] * .5, A.N[0] - .2, (A.N[2] || 0) + A.N[1] * .95, .13, .32, .05, -.1); },
    selendang() { B.to(c2, x, A.N[0] - .1, A.N[2] || 0, A.N[1] * 1.12, .13, PI / 2 + .1, .5); for (const q of [-1, 1]) B.ln(c2, [x + q * A.N[1], A.N[0] - .12, (A.N[2] || 0) - .05], [x + q * (A.N[1] + .35), A.N[0] - .5, -.3], .05, .4); },
    rompi() { for (const q of [-1, 1]) B.bx('#ff8a1f', x + q * A.N[1] * .55, A.N[0] - .26, (A.N[2] || 0) + A.N[1] * .8, A.N[1] * .7, .38, .1); B.bx('*#e6ff5a', x, A.N[0] - .28, (A.N[2] || 0) + A.N[1] * .87, A.N[1] * 1.8, .05, .06); },
    sarung() { B.to('#2f5f8f', x, A.N[0] - .05, A.N[2] || 0, A.N[1] * 1.1, .28, PI / 2 + .3, .4); B.to('#f4efe2', x, A.N[0] - .03, A.N[2] || 0, A.N[1] * 1.22, .09, PI / 2 + .3, .4); },
    label() { B.bx('#ffd21f', x + A.N[1] * .7, A.N[0] - .16, (A.N[2] || 0) + A.N[1] * .95, .22, .16, .02, 0, .3, .2); B.bx('#d7262b', x + A.N[1] * .7, A.N[0] - .16, (A.N[2] || 0) + A.N[1] * .98, .14, .05, .03, 0, .3, .2); },
    sayap() { for (const q of [-1, 1]) { const V = A.P2(q > 0 ? 'sayapR' : 'sayapL', [x + q * .12, A.P[0], A.P[1]]); for (let i = 0; i < 4; i++) V.sp(i % 2 ? c2 : terang(c2, .5), x + q * (.34 + i * .13), A.P[0] + .24 - i * .1, A.P[1] - .06, .3 - i * .03, .1, .04, 0, 0, q * (.75 - i * .32)); } },
    tas() { B.bx('#e8833a', x, A.P[0], A.P[1] - .1, .38, .44, .22); B.bx('#c9661f', x, A.P[0] - .08, A.P[1] - .22, .26, .2, .06); },
    'tas-kotak'() { B.bx('#1f6b3a', x, A.P[0] + .02, A.P[1] - .2, .52, .52, .42); B.bx('#e9f2ec', x, A.P[0] + .08, A.P[1] - .42, .34, .12, .02); },
    'tas-pinggang'() { B.to('#22252c', x, A.N[0] - .3, A.N[2] || 0, A.N[1] * 1.25, .08, PI / 2, .4); B.bx('#22252c', x, A.N[0] - .36, (A.N[2] || 0) + A.N[1] * 1.2, .26, .16, .12); },
    karung() { B.sp('#d9c08a', x - .1, A.P[0], A.P[1] - .24, .34, .4, .3); B.cn('#b89a5f', x - .1, A.P[0] + .42, A.P[1] - .24, .12, .2, PI); },
    koin() { C.cy('#ffd21f', hx, hy + .05, hz + .04, .15, .04, PI / 2); C.cy('#c9961f', hx, hy + .05, hz + .065, .1, .02, PI / 2); },
    hp() { C.bx('#16181d', hx, hy + .1, hz + .05, .15, .28, .03, -.15); C.bx('*#9fe8ff', hx, hy + .1, hz + .03, .12, .23, .02, -.15); },
    kopi() { C.cy('#6a3d1f', hx, hy + .05, hz + .06, .075, .15, 0, 0, 0, 1.2); C.cy('#ffffff', hx, hy + .13, hz + .06, .095, .03); },
    jamu() { B.cy('#b5853f', x, A.P[0] - .1, A.P[1] - .2, .24, .26, 0, 0, 0, 1.25); for (let i = 0; i < 4; i++) { const a = i / 4 * 2 * PI; B.cy(['#d9a92b', '#7a3f1f', '#e8c84a', '#5a8f3a'][i], x + Math.sin(a) * .13, A.P[0] + .12, A.P[1] - .2 + Math.cos(a) * .13, .06, .32, 0, 0, 0, .6); } },
    tongkat() { C.ln('#5a3219', [hx, 0.02, hz + .05], [hx, hy + .4, hz + .05], .03); C.sp('*' + c2, hx, hy + .45, hz + .05, .075); },
    pedang() { C.ln('#cfd6dc', [hx, hy, hz + .05], [hx + .1, hy + .75, hz + .35], .035, .2); C.bx('#d9a92b', hx, hy + .06, hz + .07, .2, .05, .08); },
    toa() { C.cy('#e9ecef', hx, hy + .1, hz + .16, .17, .28, -PI / 2, 0, 0, .35); C.to('#d7262b', hx, hy + .1, hz + .3, .16, .12); },
    bendera() { C.ln('#c9a86b', [hx, hy - .1, hz], [hx, hy + .8, hz], .018); C.bx('#d7262b', hx + .19, hy + .7, hz, .38, .12, .02); C.bx('#ffffff', hx + .19, hy + .58, hz, .38, .12, .02); },
    koper() { C.bx('#6a3d1f', hx, hy - .22, hz, .12, .28, .4); C.bx('#d9a92b', hx, hy - .14, hz + .2, .06, .05, .02); C.to('#333', hx, hy - .06, hz, .07, .2, 0, PI / 2, 0, 1); },
    kartu() { C.bx('#ffd21f', hx, hy + .12, hz + .05, .18, .26, .02, -.1, 0, .15); C.sp('#d7262b', hx, hy + .12, hz + .065, .05, .07, .01); },
    kamera() { B.bx('#22252c', x, A.N[0] - .24, (A.N[2] || 0) + A.N[1] + .1, .26, .18, .12); B.cy('#3a3f48', x, A.N[0] - .24, (A.N[2] || 0) + A.N[1] + .2, .07, .12, PI / 2); B.sp('*#8fd8ff', x, A.N[0] - .24, (A.N[2] || 0) + A.N[1] + .26, .045, .045, .02); },
    peluit() { B.sp('#ffd21f', x, A.N[0] - .22, (A.N[2] || 0) + A.N[1] + .05, .07, .06, .06); B.bx('#ffd21f', x + .07, A.N[0] - .2, (A.N[2] || 0) + A.N[1] + .05, .1, .04, .05); },
    balon() { for (const [i, c] of ['#ff5fa2', '#ffd21f', '#1f86c9'].entries()) { const X = hx + (i - 1) * .2, Y = hy + .85 + (i % 2) * .16; C.ln('#ffffff', [hx, hy, hz], [X, Y, hz], .008); C.sp(c, X, Y, hz, .16, .19, .16); } },
    radio() { C.bx('#33383f', hx, hy + .02, hz + .1, .44, .26, .14); for (const q of [-1, 1]) C.cy('#d9dde2', hx + q * .12, hy, hz + .18, .075, .02, PI / 2); C.bx('#ff8a1f', hx, hy + .1, hz + .18, .3, .04, .02); },
    permen() { H.sp('#ff8fc2', x, A.y - (A.m || A.e * 2.1), f + A.e * .9, A.e * 1.1); },
    lentera() { C.ln('#33383f', [hx, hy, hz], [hx, hy - .1, hz + .05], .015); C.bx('#33383f', hx, hy - .13, hz + .05, .18, .04, .18); C.bx('*#ffc94a', hx, hy - .24, hz + .05, .13, .18, .13); C.bx('#33383f', hx, hy - .35, hz + .05, .18, .04, .18); },
  }; const fn = SH[n] || S[n];
  if (fn) fn();
}

// ---------- BENTUK-BENTUK DEMIT ----------
const BENTUK = {
  kunti(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.3, 0]), kul = '#efe3d6';
    B.lt(w[0], [[.02, .12], [.2, .06], [.42, .1], [.46, .16], [.3, .55], [.2, .95], [.14, 1.1], [0, 1.12]]);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; B.sp(w[0], Math.sin(a) * .36, .1, Math.cos(a) * .36, .12, .11, .12); }
    H.sp(kul, 0, 1.38, 0, .3, .32, .28); H.sp(w[1], 0, 1.46, -.05, .35, .32, .32);
    H.sp(w[1], 0, 1.0, -.2, .3, .62, .14); for (const q of [-1, 1]) { H.sp(w[1], q * .27, 1.12, .04, .09, .46, .12, 0, 0, q * .06); H.sp(w[1], q * .15, 1.6, .16, .17, .12, .13, 0, 0, q * -.5); }
    for (const q of [-1, 1]) { const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .18, 1.0, 0]); C.ln(w[0], [q * .17, 1, 0], [q * .36, .82, .26], .09, 1.5); C.sp(kul, q * .38, .8, .3, .07); if (q > 0) P.tr = C; }
    return { H, B, y: 1.38, f: .25, e: .075, s: .115, R: .34, T: 1.78, N: [1.08, .16], L: [.4, .84, .34], P: [.95, -.2], kulit: kul, gerak: 'melayang', tinggi: 1.8 };
  },
  pocong(P, w) {
    const B = P('badan'), c = w[0], k = gelap(c, .82);
    B.lt(c, [[0, 0], [.17, .02], [.2, .12], [.3, .5], [.34, .85], [.3, 1.05], [.36, 1.3], [.34, 1.55], [.2, 1.74], [.08, 1.8], [.14, 1.94], [.17, 2.02], [0, 1.98]]);
    for (const [y, r] of [[.18, .225], [.62, .325], [1.06, .31], [1.79, .1]]) B.to(w[1], 0, y, 0, r, .11, PI / 2);
    B.sp(w[1], .1, 1.06, .3, .05); B.ln(w[1], [.1, 1.06, .3], [.18, .9, .33], .018); B.to(k, 0, .4, 0, .275, .05, PI / 2 + .2); B.to(k, 0, .85, 0, .338, .04, PI / 2 - .15);
    B.sp(gelap('#8f7a66', 1), 0, 1.38, .15, .25, .25, .22); B.to(c, 0, 1.38, .2, .24, .24);
    return { H: B, B, y: 1.42, f: .345, e: .07, s: .1, R: .3, T: 1.72, N: [1.07, .33], L: [.4, .9, .2], P: [.9, -.3], kulit: '#8f7a66', gerak: 'lompat', tinggi: 2 };
  },
  tuyul(P, w) {
    const B = P('badan'), H = P('kepala', [0, .85, 0]), c = w[0];
    B.sp(c, 0, .56, 0, .24, .26, .2); B.lt(w[1], [[.14, .22], [.24, .24], [.25, .42], [.22, .5], [0, .5]]); B.to(w[2], 0, .48, 0, .225, .1, PI / 2);
    H.sp(c, 0, 1.12, 0, .38, .36, .35); for (const q of [-1, 1]) { H.sp(c, q * .4, 1.1, 0, .12, .16, .06, 0, q * -.3); H.sp('#e89a8a', q * .41, 1.1, .03, .07, .1, .04, 0, q * -.3); }
    H.ln('#1c1512', [0, 1.46, 0], [.05, 1.6, .02], .03, .2);
    for (const q of [-1, 1]) {
      const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .2, .7, 0]); C.ln(c, [q * .2, .7, 0], [q * .36, .5, .12], .06); C.sp(c, q * .38, .48, .14, .08); if (q > 0) P.tr = C;
      const K = P(q > 0 ? 'kakiR' : 'kakiL', [q * .11, .28, 0]); K.ln(c, [q * .11, .3, 0], [q * .12, .08, 0], .07); K.sp(c, q * .12, .05, .05, .085, .055, .12);
    }
    return { H, B, y: 1.12, f: .31, e: .085, s: .135, R: .37, T: 1.47, N: [.78, .17], L: [.4, .5, .18], P: [.6, -.18], kulit: c, gerak: 'jalan', tinggi: 1.5 };
  },
  wowo(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.45, 0]), c = w[0];
    B.sp(c, 0, .95, 0, .58, .62, .46); B.sp(w[1], 0, .82, .2, .38, .42, .3);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .5 + i / 26 * .95, r = .5 * Math.sin((y - .3) / 1.3 * PI) + .08; if (Math.cos(a) > .55 && y < 1.2) continue; B.cn(terang(c, .1 * (i % 3)), Math.sin(a) * r * 1.1, y, Math.cos(a) * r * .9, .12, .34, Math.cos(a) * 2.5, 0, -Math.sin(a) * 2.5); }
    H.sp(c, 0, 1.62, .08, .42, .36, .36); H.sp(w[1], 0, 1.55, .26, .31, .24, .2); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.6; H.cn(c, Math.sin(a) * .34, 1.62 + Math.cos(a) * .36, -.02, .12, .36, -.3, 0, -a); }
    for (const q of [-1, 1]) {
      const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .5, 1.25, 0]); C.ln(c, [q * .48, 1.28, 0], [q * .78, .78, .1], .17, .9); C.ln(c, [q * .78, .8, .1], [q * .74, .4, .26], .15, 1.1); C.sp(w[1], q * .74, .34, .28, .16); if (q > 0) P.tr = C;
      const K = P(q > 0 ? 'kakiR' : 'kakiL', [q * .25, .45, 0]); K.ln(c, [q * .25, .5, 0], [q * .27, .12, 0], .2); K.sp(w[1], q * .27, .08, .1, .2, .1, .28);
    }
    return { H, B, y: 1.66, f: .42, e: .075, s: .13, R: .42, T: 1.95, N: [1.32, .4, .05], L: [.76, .36, .44], P: [1.05, -.42], kulit: w[1], gerak: 'jalan', tinggi: 2.1, pipi: 0, mw: .15 };
  },
  kuyang(P, w) {
    const H = P('badan'), kul = w[0];
    H.sp(kul, 0, 1.3, 0, .34, .35, .32); H.sp(w[1], 0, 1.4, -.07, .39, .34, .34); for (const q of [-1, 1]) { H.sp(w[1], q * .33, 1.12, -.03, .1, .42, .14, 0, 0, q * .2); H.sp(w[1], q * .16, 1.56, .18, .19, .12, .14, 0, 0, q * -.5); } H.sp(w[1], 0, 1, -.26, .28, .5, .12, .2);
    for (let i = 0; i < 5; i++) { const E = P('ekor' + i, [(i - 2) * .09, .95, 0]); const x = (i - 2) * .09; for (let k = 0; k < 6; k++) E.sp(k % 2 ? w[2] : terang(w[2], .35), x + Math.sin(k * 1.1 + i) * .05 + (i - 2) * k * .018, .92 - k * .12, Math.cos(k + i) * .05, .075 - k * .007, .085, .07 - k * .007); }
    H.sp('*#ff9fb0', 0, .86, .04, .09, .1, .08);
    return { H, B: H, y: 1.3, f: .28, e: .08, s: .13, R: .36, T: 1.73, N: [.98, .15], L: [.5, 1, .2], P: [1.15, -.3], kulit: kul, gerak: 'melayang', tinggi: 1.8 };
  },
  api(P, w) {
    const B = P('badan'); B.sp('*' + w[0], 0, .8, 0, .48, .46, .44); B.sp('*' + w[1], 0, .72, .1, .38, .34, .36);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI, E = P('lidah' + i, [Math.sin(a) * .22, 1, Math.cos(a) * .2 - .05]); E.cn('*' + w[0], Math.sin(a) * .24, 1.28, Math.cos(a) * .22 - .05, .2, .62 + i % 2 * .2, Math.cos(a) * .25, 0, -Math.sin(a) * .25); }
    const E = P('lidah9', [0, 1.1, 0]); E.cn('*' + w[1], 0, 1.4, 0, .22, .85); for (let i = 0; i < 3; i++) P('percik' + i, [0, .8, 0]).sp('*' + w[1], Math.sin(i * 2.1) * .7, .7 + i * .2, Math.cos(i * 2.1) * .7, .07);
    return { H: B, B, y: .84, f: .41, e: .1, s: .16, R: .44, T: 1.2, N: [.5, .4], L: [.55, .7, .2], P: [.9, -.35], kulit: w[0], gerak: 'melayang', tinggi: 1.7, pipi: '*' + w[2] };
  },
  kaki4(P, w, o) { // badan hewan kaki empat
    const B = P('badan'), c = w[0], [L, R, kh, kr] = o.b; B.sp(c, 0, kh + R * .8, 0, R, R * .95, L);
    for (const qx of [-1, 1]) for (const qz of [-1, 1]) { const K = P('kaki' + (qx * qz > 0 ? 'L' : 'R') + qz, [qx * R * .6, kh + R * .3, qz * L * .62]); K.ln(c, [qx * R * .6, kh + R * .3, qz * L * .62], [qx * R * .62, .05, qz * L * .64], kr, .85); K.sp(o.kuku || c, qx * R * .62, .04, qz * L * .64 + .02, kr * 1.05, .05, kr * 1.2); }
    return B;
  },
  babi(P, w) {
    const B = BENTUK.kaki4(P, w, { b: [.52, .42, .2, .1], kuku: gelap(w[1], .7) }), H = P('kepala', [0, .65, .4]), c = w[0];
    H.sp(c, 0, .72, .52, .32, .3, .28); H.cy(w[1], 0, .66, .82, .13, .12, PI / 2); for (const q of [-1, 1]) { H.sp(K0, q * .05, .67, .885, .025, .035, .01); H.cn(w[1], q * .2, 1.0, .48, .1, .2, .3, 0, q * -.4); }
    P('ekor', [0, .7, -.5]).to(w[1], 0, .72, -.56, .09, .25, 0, PI / 2);
    return { H, B, y: .8, f: .76, e: .065, s: .14, m: .24, mf: .05, R: .3, T: 1.0, cz: .5, N: [.66, .3, .28], L: [.5, .5, .5], P: [.85, -.2], kulit: c, gerak: 'jalan', tinggi: 1.1, pu: [0, 1.0, -.05] };
  },
  tikus(P, w) {
    const B = BENTUK.kaki4(P, w, { b: [.42, .32, .12, .07], kuku: w[1] }), H = P('kepala', [0, .5, .35]), c = w[0];
    H.sp(c, 0, .58, .45, .25, .24, .3); H.cn(c, 0, .53, .76, .15, .3, PI / 2); H.sp(w[1], 0, .54, .92, .05); for (const q of [-1, 1]) { H.sp(c, q * .22, .82, .34, .17, .17, .05); H.sp(w[1], q * .22, .82, .38, .12, .12, .03); for (let i = -1; i < 2; i++) H.ln('#333', [q * .06, .53, .84], [q * .3, .53 + i * .07, .8], .006); }
    const E = P('ekor', [0, .4, -.4]); for (let i = 0; i < 7; i++) E.sp(w[1], Math.sin(i * .7) * .08, .36 + i * i * .012, -.42 - i * .08, .045 - i * .003, .04, .07);
    return { H, B, y: .64, f: .67, e: .06, s: .11, m: .17, mf: .1, mw: .06, R: .24, T: .82, cz: .42, N: [.52, .22, .28], L: [.35, .45, .5], P: [.62, -.1], kulit: c, gerak: 'jalan', tinggi: 1 };
  },
  kucing(P, w) { return kucingan(P, w, 0); },
  macan(P, w) { return kucingan(P, w, 1); },
  anjing(P, w) {
    const B = BENTUK.kaki4(P, w, { b: [.44, .28, .26, .08], kuku: w[1] }), H = P('kepala', [0, .75, .35]), c = w[0];
    H.sp(c, 0, .88, .45, .28, .27, .27); H.sp(terang(c, .5), 0, .8, .68, .15, .12, .16); H.sp(K0, 0, .86, .83, .06, .045, .04); for (const q of [-1, 1]) H.sp(w[1], q * .28, .86, .42, .08, .22, .12, 0, 0, q * .2);
    P('ekor', [0, .65, -.4]).ln(w[1], [0, .65, -.4], [0, 1, -.62], .07, .5); B.sp(w[1], .1, .66, -.15, .2, .17, .2);
    return { H, B, y: .95, f: .67, e: .065, s: .12, m: .22, mf: .12, R: .28, T: 1.14, cz: .43, N: [.66, .22, .3], L: [.4, .5, .5], P: [.75, -.1], kulit: c, gerak: 'jalan', tinggi: 1.2 };
  },
  kuda(P, w) {
    const B = BENTUK.kaki4(P, w, { b: [.58, .34, .5, .09], kuku: w[1] }), H = P('kepala', [0, 1, .45]), c = w[0];
    H.ln(c, [0, .9, .4], [0, 1.42, .68], .2, .8); H.sp(c, 0, 1.5, .76, .2, .22, .24); H.sp(terang(c, .25), 0, 1.38, 1.0, .15, .15, .18); for (const q of [-1, 1]) { H.cn(c, q * .12, 1.76, .68, .06, .18); H.sp(K0, q * .06, 1.4, 1.17, .02); }
    for (let i = 0; i < 6; i++) H.sp(w[1], 0, 1.72 - i * .13, .56 - i * .06, .06, .12, .12); H.to(w[2], 0, 1.4, .94, .165, .12); const E = P('ekor', [0, 1, -.55]); E.sp(w[1], 0, .78, -.66, .08, .34, .1, .3);
    B.bx(w[2], 0, 1.08, -.05, .5, .1, .42);
    return { H, B, y: 1.56, f: .95, e: .06, s: .13, m: .26, mf: .2, R: .24, T: 1.72, cz: .7, N: [1.05, .22, .48], L: [.45, .9, .5], P: [1.15, -.05], kulit: c, gerak: 'jalan', tinggi: 1.9 };
  },
  rusa(P, w) {
    const B = BENTUK.kaki4(P, w, { b: [.46, .26, .46, .06], kuku: w[2] }), H = P('kepala', [0, .95, .35]), c = w[0];
    H.ln(c, [0, .85, .32], [0, 1.22, .5], .14, .8); H.sp(c, 0, 1.32, .56, .21, .2, .22); H.sp(w[1], 0, 1.24, .75, .11, .09, .12); H.sp(K0, 0, 1.28, .86, .045);
    for (const q of [-1, 1]) { H.sp(c, q * .24, 1.38, .48, .13, .06, .05, 0, 0, q * .3); H.ln(w[2], [q * .1, 1.48, .5], [q * .24, 1.86, .42], .03); H.ln(w[2], [q * .17, 1.66, .46], [q * .36, 1.78, .5], .025); H.ln(w[2], [q * .24, 1.84, .42], [q * .16, 2.02, .45], .022); }
    for (let i = 0; i < 9; i++) B.sp(w[1], Math.sin(i * 1.9) * .22, .8 + Math.cos(i * 2.3) * .06 + .06, -.3 + i * .07, .035); P('ekor', [0, .8, -.42]).sp(w[1], 0, .8, -.48, .07, .1, .07);
    return { H, B, y: 1.36, f: .74, e: .055, s: .1, m: .17, mf: .12, mw: .06, R: .2, T: 1.5, cz: .54, N: [.95, .16, .36], L: [.4, .7, .4], P: [.9, -.1], kulit: c, gerak: 'jalan', tinggi: 1.9 };
  },
  kodok(P, w) {
    const B = P('badan'), c = w[0]; B.sp(c, 0, .38, 0, .46, .36, .42); B.sp(w[1], 0, .3, .12, .38, .26, .34); for (const q of [-1, 1]) { B.sp(c, q * .2, .7, .18, .15); B.sp(c, q * .4, .2, -.06, .18, .2, .28); B.sp(c, q * .36, .06, .34, .14, .05, .15); }
    for (let i = 0; i < 5; i++) B.sp(w[2], Math.sin(i * 2) * .25, .66 - i * .03, -.14 - i * .05, .05);
    return { H: B, B, y: .72, f: .29, e: .09, s: .2, m: .32, mf: .16, mw: .2, R: .34, T: .82, N: [.5, .38], L: [.5, .3, .35], P: [.5, -.35], kulit: c, gerak: 'lompat', tinggi: .95 };
  },
  kura(P, w) {
    const B = P('badan'), H = P('kepala', [0, .4, .4]), c = w[0]; B.sp(w[1], 0, .42, 0, .52, .38, .56); B.sp(c, 0, .24, 0, .5, .14, .54); for (let i = 0; i < 7; i++) { const a = i ? i / 6 * 2 * PI : 0, r = i ? .3 : 0; B.sp(gelap(w[1], .75), Math.sin(a) * r, .8 - (i ? .15 : .03), Math.cos(a) * r, .13, .05, .13, Math.cos(a) * .7 * (i ? 1 : 0), 0, -Math.sin(a) * .7 * (i ? 1 : 0)); }
    H.ln(c, [0, .34, .42], [0, .5, .68], .13); H.sp(c, 0, .6, .76, .24, .22, .22); for (const a of [-1, 1]) for (const b of [-1, 1]) P('kaki' + (a * b > 0 ? 'L' : 'R') + b, [a * .36, .22, b * .34]).sp(c, a * .42, .12, b * .38, .13, .13, .16);
    return { H, B, y: .65, f: .94, e: .06, s: .1, m: .15, mw: .08, R: .22, T: .8, cz: .74, N: [.45, .17, .58], L: [0, .86, -.05], P: [.6, -.5], kulit: c, gerak: 'jalan', tinggi: 1 };
  },
  buaya(P, w) {
    const B = BENTUK.kaki4(P, w, { b: [.62, .32, .12, .1], kuku: w[1] }), H = P('kepala', [0, .4, .5]), c = w[0]; B.sp(w[1], 0, .3, .04, .27, .24, .56);
    for (let i = 0; i < 6; i++) B.cn(gelap(c, .7), 0, .72 - Math.abs(i - 2) * .02, .4 - i * .2, .08, .18); H.bx(c, 0, .52, .86, .4, .18, .7); H.bx(w[1], 0, .38, .84, .36, .1, .64); for (const q of [-1, 1]) { H.sp(c, q * .14, .68, .6, .12); H.sp(K0, q * .07, .63, 1.2, .025); for (let i = 0; i < 5; i++) H.cn('#fff', q * .19, .43, .62 + i * .13, .03, .08, PI); }
    const E = P('ekor', [0, .36, -.5]); for (let i = 0; i < 5; i++) { E.sp(c, 0, .34 - i * .02, -.62 - i * .18, .22 - i * .035, .18 - i * .03, .16); E.cn(gelap(c, .7), 0, .52 - i * .04, -.62 - i * .18, .05, .12); }
    return { H, B, y: .72, f: .69, e: .07, s: .14, m: .12, mf: .52, mw: .1, R: .25, T: .76, cz: .6, N: [.45, .3, .35], L: [.45, .3, .6], P: [.65, -.1], kulit: c, gerak: 'jalan', tinggi: 1, pipi: 0 };
  },
  monyet(P, w) {
    const B = P('badan'), H = P('kepala', [0, .9, 0]), c = w[0]; B.sp(c, 0, .6, 0, .27, .34, .23); B.sp(w[1], 0, .56, .1, .18, .24, .16); H.sp(c, 0, 1.15, 0, .32, .3, .28); H.sp(w[1], 0, 1.18, .12, .25, .2, .18); H.sp(w[1], 0, 1.03, .18, .17, .12, .14); for (const q of [-1, 1]) { H.sp(w[1], q * .34, 1.16, 0, .11, .12, .05); const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .24, .85, 0]); C.ln(c, [q * .24, .85, 0], [q * .44, .56, .16], .065); C.sp(w[1], q * .45, .54, .18, .08); if (q > 0) P.tr = C; const K = P(q > 0 ? 'kakiR' : 'kakiL', [q * .13, .36, 0]); K.ln(c, [q * .13, .36, 0], [q * .17, .08, .04], .075); K.sp(w[1], q * .17, .05, .1, .09, .05, .13); }
    const E = P('ekor', [0, .4, -.2]); for (let i = 0; i < 9; i++) E.sp(c, Math.sin(i * .5) * .1, .4 + i * .08, -.25 - Math.sin(i * .38) * .28, .045);
    return { H, B, y: 1.2, f: .29, e: .07, s: .1, m: .19, mf: .02, mw: .085, R: .31, T: 1.44, N: [.88, .17], L: [.46, .56, .22], P: [.7, -.22], kulit: w[1], gerak: 'jalan', tinggi: 1.5 };
  },
  burung(P, w) {
    const B = P('badan'), c = w[0]; B.sp(c, 0, .62, 0, .34, .38, .36); B.sp(terang(c, .35), 0, .54, .12, .26, .28, .26); B.sp(c, 0, 1.08, .08, .28, .27, .26); B.cn(w[2], 0, 1.02, .42, .08, .22, PI / 2); for (const q of [-1, 1]) { P(q > 0 ? 'sayapR' : 'sayapL', [q * .3, .8, 0]).sp(w[1], q * .38, .6, -.04, .09, .32, .26, 0, 0, q * .2); B.ln(w[2], [q * .12, .3, 0], [q * .12, .04, .02], .03); for (let i = -1; i < 2; i++) B.ln(w[2], [q * .12, .03, .02], [q * .12 + i * .06, .02, .14], .02); } for (let i = -1; i < 2; i++) B.sp(w[1], i * .1, .48, -.44, .07, .04, .24, .4, i * -.2);
    return { H: B, B, y: 1.14, f: .29, e: .07, s: .13, m: .3, mw: .05, R: .27, T: 1.34, N: [.84, .27, .03], L: [.5, .6, .2], P: [.75, -.32], kulit: c, gerak: 'hinggap', tinggi: 1.35 };
  },
  'burung-api'(P, w) {
    const B = P('badan'); B.sp('*' + w[0], 0, .8, 0, .34, .4, .34); B.sp('*' + w[2], 0, .74, .14, .24, .3, .24); B.sp('*' + w[0], 0, 1.3, .1, .28, .28, .26); B.cn('#8f3a10', 0, 1.24, .44, .08, .22, PI / 2);
    for (const q of [-1, 1]) { const V = P(q > 0 ? 'sayapR' : 'sayapL', [q * .25, 1, 0]); for (let i = 0; i < 6; i++) V.sp('*' + [w[1], w[0], w[2]][i % 3], q * (.48 + i * .14), 1.18 - i * .1, -.04 - i * .02, .36 - i * .02, .1, .05, 0, 0, q * (.85 - i * .28)); } for (let i = 0; i < 5; i++) { const E = P('ekor' + i, [0, .6, -.25]); for (let k = 0; k < 5; k++) E.sp('*' + [w[1], w[0], w[2]][k % 3], (i - 2) * (.06 + k * .07), .5 - k * .12, -.3 - k * .14, .1 - k * .01, .1, .12); E.sp('*#ffffff', (i - 2) * .36, 0, -.92, .05); }
    return { H: B, B, y: 1.36, f: .31, e: .07, s: .12, m: .3, mw: .05, R: .27, T: 1.56, N: [1.02, .27], L: [.6, .8, .2], P: [.9, -.3], kulit: w[0], gerak: 'melayang', tinggi: 1.9, pipi: 0 };
  },
  kelelawar(P, w) {
    const B = P('badan'), c = w[0]; B.sp(c, 0, .95, 0, .34, .34, .3); B.sp(w[1], 0, .88, .1, .22, .22, .22); for (const q of [-1, 1]) { B.cn(c, q * .2, 1.36, 0, .13, .34, 0, 0, q * -.25); B.cn(w[2], q * .2, 1.33, .05, .08, .24, 0, 0, q * -.25); const V = P(q > 0 ? 'sayapR' : 'sayapL', [q * .28, 1, 0]); V.ln(c, [q * .28, 1, 0], [q * .9, 1.32, -.04], .035); for (let i = 0; i < 3; i++) V.sp(w[1], q * (.46 + i * .19), 1.02 + i * .03, -.03, .14, .26 - i * .03, .03, 0, 0, q * -.25); B.ln(w[2], [q * .08, .64, 0], [q * .1, .5, .04], .025); }
    return { H: B, B, y: 1, f: .27, e: .085, s: .125, R: .32, T: 1.26, N: [.72, .27], L: [.4, .7, .2], P: [1, -.28], kulit: c, gerak: 'melayang', tinggi: 1.5 };
  },
  serangga(P, w) {
    const B = P('badan'), H = P('kepala', [0, .6, .3]), c = w[0]; B.sp(w[1], 0, .5, -.38, .28, .25, .38); B.sp(c, 0, .5, .08, .2, .2, .2); for (let i = 0; i < 3; i++) B.to(c, 0, .5, -.25 - i * .15, .26 - i * .025, .08); H.sp(c, 0, .68, .42, .27, .26, .24); for (const q of [-1, 1]) { H.ln(w[2], [q * .1, .9, .45], [q * .22, 1.2, .6], .018); H.sp(w[2], q * .22, 1.2, .6, .045); for (let i = 0; i < 3; i++) { const K = P('kaki' + ((i % 2 ? 1 : -1) * q > 0 ? 'L' : 'R') + i, [q * .15, .45, .1 - i * .14]); K.ln(w[2], [q * .15, .45, .1 - i * .14], [q * .45, .52, .2 - i * .24], .028); K.ln(w[2], [q * .45, .52, .2 - i * .24], [q * .56, .02, .26 - i * .3], .022); } }
    return { H, B, y: .72, f: .62, e: .08, s: .125, R: .25, T: .92, cz: .4, N: [.56, .2, .2], L: [.4, .5, .5], P: [.7, -.05], kulit: c, gerak: 'jalan', tinggi: 1.1 };
  },
  ikan(P, w) {
    const B = P('badan'), c = w[0]; B.sp(c, 0, .78, 0, .36, .38, .62); B.sp(w[1], 0, .68, .08, .31, .3, .54); const E = P('ekor', [0, .78, -.55]); E.sp(c, 0, .95, -.78, .05, .26, .17, .7); E.sp(c, 0, .62, -.78, .05, .26, .17, -.7); B.sp(c, 0, 1.16, -.12, .05, .22, .28, -.3);
    for (const q of [-1, 1]) { P(q > 0 ? 'sayapR' : 'sayapL', [q * .3, .7, .1]).sp(gelap(c, .8), q * .46, .6, .05, .2, .04, .14, 0, 0, q * -.5); B.ln(w[2], [q * .18, .66, .55], [q * .55, .5, .78], .018); B.ln(w[2], [q * .16, .6, .56], [q * .36, .32, .76], .016); }
    return { H: B, B, y: .92, f: .5, e: .085, s: .17, m: .25, mf: .08, mw: .13, R: .32, T: 1.14, cz: .12, N: [.72, .36, .05], L: [.5, .6, .3], P: [1, -.25], kulit: c, gerak: 'melayang', tinggi: 1.4 };
  },
  kepiting(P, w) {
    const B = P('badan'), c = w[0]; B.sp(c, 0, .42, 0, .54, .3, .4); B.sp(w[1], 0, .34, .1, .44, .2, .34); for (let i = 0; i < 5; i++) B.sp(w[1], Math.sin(i * 2.2) * .3, .66 - Math.abs(Math.sin(i * 2.2)) * .05, -.1 + Math.cos(i * 1.7) * .12, .05);
    for (const q of [-1, 1]) { B.ln(c, [q * .17, .62, .2], [q * .19, .86, .26], .04); const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .5, .5, .1]); C.ln(c, [q * .48, .46, .12], [q * .74, .66, .3], .09); C.sp(c, q * .78, .82, .38, .2, .24, .15, 0, 0, q * -.3); C.cn(c, q * .7, 1.1, .38, .09, .28, 0, 0, q * .3); C.cn(c, q * .92, 1.06, .38, .08, .24, 0, 0, q * -.3); if (q > 0) P.tr = C; for (let i = 0; i < 3; i++) P('kaki' + ((i % 2 ? 1 : -1) * q > 0 ? 'L' : 'R') + i, [q * .44, .36, -.1 - i * .1]).ln(c, [q * .44, .36, -.06 - i * .12], [q * .76, .03, .02 - i * .2], .05, .5); }
    return { H: B, B, y: .92, f: .28, e: .095, s: .19, m: .48, mf: .12, mw: .13, R: .32, T: 1.02, cz: .1, N: [.5, .46], L: [.78, .8, .5], P: [.6, -.35], kulit: c, gerak: 'jalan', tinggi: 1.25, pipi: 0 };
  },
  ular(P, w) {
    const B = P('badan'), H = P('kepala', [0, .9, .1]), c = w[0]; for (let i = 0; i < 26; i++) { const a = i * .42, r = .5 - i * .008; B.sp(i % 3 ? c : w[1], Math.sin(a) * r, .14 + i * .011, Math.cos(a) * r - .05, .145 + Math.min(i, 8) * .003); } for (let i = 0; i < 6; i++) H.sp(i % 3 ? c : w[1], 0, .45 + i * .12, .16 + Math.sin(i * .7) * .1, .15); H.sp(c, 0, 1.24, .22, .27, .22, .28); H.sp(w[1], 0, 1.17, .28, .22, .13, .24); H.ln(w[2], [0, 1.12, .5], [0, 1.08, .68], .016); for (const q of [-1, 1]) H.ln(w[2], [0, 1.08, .68], [q * .05, 1.06, .76], .012);
    return { H, B, y: 1.3, f: .43, e: .07, s: .12, m: .16, mf: .06, mw: .1, R: .25, T: 1.45, cz: .2, N: [.95, .16, .2], L: [.5, .5, .4], P: [.8, 0], kulit: c, gerak: 'goyang', tinggi: 1.5 };
  },
  naga(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.2, .3]), c = w[0]; for (let i = 0; i < 24; i++) { const t = i / 23, x = Math.sin(t * 7) * .42 * (1 - t * .2), y = .2 + t * .95, z = -.75 + t * 1.0; B.sp(c, x, y, z, .1 + t * .1); B.sp(w[1], x, y - .05, z + .04, .08 + t * .09); if (i % 2) B.cn(w[1], x, y + .18 + t * .06, z, .05, .18); }
    H.sp(c, 0, 1.36, .4, .32, .28, .3); H.sp(c, 0, 1.24, .68, .22, .15, .22); for (const q of [-1, 1]) { H.ln(w[2], [q * .13, 1.58, .3], [q * .3, 1.95, .1], .045, .2); H.ln(w[2], [q * .2, 1.74, .22], [q * .4, 1.76, .16], .03, .2); H.ln(w[1], [q * .16, 1.24, .84], [q * .55, 1.1, .95], .02); H.sp(K0, q * .08, 1.33, .87, .025); for (let i = 0; i < 3; i++) H.cn(w[1], q * (.3 + i * .04), 1.42 - i * .14, .2, .07, .26, -.6, 0, q * -1.5); }
    return { H, B, y: 1.44, f: .64, e: .075, s: .13, m: .25, mf: .2, mw: .12, R: .29, T: 1.62, cz: .36, N: [1.1, .2, .22], L: [.5, .8, .5], P: [1, -.1], kulit: c, gerak: 'melayang', tinggi: 1.95, pipi: 0 };
  },
  gurita(P, w) {
    const B = P('badan'), c = w[0]; B.sp(c, 0, 1.0, 0, .4, .44, .38); B.sp(c, 0, .68, 0, .34, .2, .32); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .39, E = P('ekor' + i, [Math.sin(a) * .2, .6, Math.cos(a) * .2]); for (let k = 0; k < 6; k++) E.sp(k % 2 ? c : w[1], Math.sin(a) * (.26 + k * .1), Math.max(.07, .55 - k * .13) + (k === 5 ? .08 : 0), Math.cos(a) * (.26 + k * .1), .1 - k * .008); } for (let i = 0; i < 4; i++) B.sp(w[1], Math.sin(i * 1.7 + 2) * .28, 1.28, Math.cos(i * 1.7 + 2) * .24, .06);
    return { H: B, B, y: 1.0, f: .35, e: .085, s: .14, R: .38, T: 1.42, N: [.68, .33], L: [.72, .3, .5], P: [.95, -.35], kulit: c, gerak: 'goyang', tinggi: 1.5 };
  },
  uburubur(P, w) {
    const B = P('badan'); B.sp('~' + w[0], 0, 1.15, 0, .48, .4, .46); B.sp(w[1], 0, 1.1, 0, .3, .22, .28); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; B.sp(w[0], Math.sin(a) * .42, .92, Math.cos(a) * .42, .11, .08, .11); } for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, E = P('ekor' + i, [Math.sin(a) * .24, .9, Math.cos(a) * .24]); for (let k = 0; k < 6; k++) E.sp(k % 2 ? w[1] : w[0], Math.sin(a) * .24 + Math.sin(k + i) * .04, .84 - k * .12, Math.cos(a) * .24, .05 - k * .004, .07, .05); } for (const q of [-1, 1]) B.to(w[0], q * .14, 1.58, 0, .1, .25, 0, 0, 0, 1);
    return { H: B, B, y: 1.1, f: .43, e: .08, s: .14, R: .42, T: 1.5, N: [.85, .36], L: [.5, .8, .2], P: [1.1, -.4], kulit: w[0], gerak: 'melayang', tinggi: 1.7 };
  },
  duyung(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.1, 0]), c = w[0]; B.sp(c, 0, .9, 0, .18, .24, .14); B.bx(w[1], 0, .96, .05, .38, .17, .24); for (let i = 0; i < 9; i++) B.sp(i % 2 ? w[1] : terang(w[1], .2), 0, .7 - i * .06, -i * i * .012, .22 - i * .016, .1, .19 - i * .014); const E = P('ekor', [0, .2, -.8]); for (const q of [-1, 1]) E.sp(w[1], q * .2, .24, -.95, .24, .05, .14, 0, q * .6, 0);
    H.sp(c, 0, 1.38, 0, .3, .3, .28); H.sp(w[2], 0, 1.47, -.06, .34, .3, .31); H.sp(w[2], 0, 1.1, -.22, .26, .48, .12); for (const q of [-1, 1]) { H.sp(w[2], q * .15, 1.6, .14, .17, .1, .14, 0, 0, q * -.5); const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .18, 1.04, 0]); C.ln(c, [q * .18, 1.04, 0], [q * .36, .82, .16], .05); C.sp(c, q * .37, .8, .18, .065); if (q > 0) P.tr = C; }
    return { H, B, y: 1.38, f: .25, e: .075, s: .115, R: .32, T: 1.77, N: [1.08, .13], L: [.39, .82, .22], P: [.95, -.14], kulit: c, gerak: 'melayang', tinggi: 1.8 };
  },
  pohon(P, w) {
    const B = P('badan'), H = B, c = w[0]; B.lt(c, [[.42, 0], [.3, .18], [.26, .6], [.28, 1.0], [.36, 1.2], [0, 1.25]]); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .5; B.ln(c, [Math.sin(a) * .26, .18, Math.cos(a) * .26], [Math.sin(a) * .58, .03, Math.cos(a) * .58], .09, .4); } const D = P('daun', [0, 1.2, 0]); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .42 : 0; D.sp(i % 3 ? w[1] : terang(w[1], .15), Math.sin(a) * r, 1.52 + (i % 3) * .14, Math.cos(a) * r - .05, .33, .28, .33); } for (let i = 0; i < 12; i++) { const a = i * 1.9; D.sp(w[2], Math.sin(a) * .66, 1.45 + (i % 4) * .15, Math.cos(a) * .6, .06); }
    for (const q of [-1, 1]) { const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .26, .85, 0]); C.ln(c, [q * .24, .85, 0], [q * .6, .8, .18], .07, .7); for (let i = -1; i < 2; i++) C.ln(c, [q * .6, .8, .18], [q * .74, .8 + i * .1, .26], .025, .5); if (q > 0) P.tr = C; for (let i = 0; i < 3; i++) D.ln(w[1], [q * (.4 + i * .1), 1.3, .2 - i * .2], [q * (.42 + i * .1), .9 - i * .08, .2 - i * .2], .018); }
    return { H, B: D, y: .88, f: .26, e: .085, s: .125, mf: .0, R: .5, T: 2.0, N: [1.22, .4], L: [.72, .82, .3], P: [1.2, -.4], kulit: c, gerak: 'goyang', tinggi: 2.1, pipi: 0 };
  },
  payung(P, w) {
    const B = P('badan'), c = w[0]; for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; B.sp(i % 2 ? c : w[1], Math.sin(a) * .2, 1.16, Math.cos(a) * .2, .24, .6, .24, Math.cos(a) * -.32, 0, Math.sin(a) * .32); } B.cn(w[2], 0, 1.85, 0, .05, .2); B.cy(w[2], 0, .42, 0, .045, .7); B.sp('#e8c0a0', 0, .06, .07, .12, .07, .2); B.to(w[2], 0, .7, 0, .3, .07, PI / 2);
    return { H: B, B, y: 1.12, f: .5, e: .1, s: .14, m: .3, mf: .02, R: .25, T: 1.75, N: [.75, .35], L: [.5, .9, .3], P: [1.1, -.4], kulit: c, gerak: 'lompat', tinggi: 1.9 };
  },
  gundul(P, w) {
    const B = P('badan', [0, .5, 0]), c = w[0]; B.sp(c, 0, .5, 0, .48, .48, .46); B.sp(w[1], 0, .8, -.05, .34, .2, .32); for (let i = 0; i < 7; i++) { const a = i * .9; B.ln(w[1], [Math.sin(a) * .2, .9, Math.cos(a) * .2 - .05], [Math.sin(a) * .32, 1.1, Math.cos(a) * .3 - .05], .04, .2); } B.sp(w[2], 0, .44, .2, .36, .28, .3);
    return { H: B, B, y: .56, f: .44, e: .1, s: .15, m: .25, R: .42, T: .96, N: [.14, .32], L: [.5, .4, .2], P: [.5, -.4], kulit: c, gerak: 'guling', tinggi: 1.1 };
  },
  asap(P, w) {
    const B = P('badan'), c = w[0]; B.sp('~' + c, 0, .95, 0, .52, .46, .44); for (let i = 0; i < 7; i++) { const a = i * 2.4; P('awan' + i, [0, .8, 0]).sp('~' + (i % 2 ? c : w[1]), Math.sin(a) * .42, .75 + i * .1, Math.cos(a) * .25 - .1, .27, .24, .25); } for (let i = 0; i < 4; i++) B.sp('~' + w[1], Math.sin(i) * .1, .5 - i * .12, -i * .06, .26 - i * .055); B.sp('*' + w[2], .5, .66, .22, .05); B.ln(w[1], [.28, .74, .36], [.5, .66, .23], .035);
    return { H: B, B, y: 1.0, f: .42, e: .09, s: .15, R: .42, T: 1.45, N: [.62, .36], L: [.55, .8, .25], P: [.95, -.4], kulit: c, gerak: 'melayang', tinggi: 1.7 };
  },
  cair(P, w) {
    const B = P('badan'), c = w[0]; B.lt(c, [[.62, 0], [.58, .08], [.4, .2], [.36, .5], [.38, .8], [.28, 1.08], [.08, 1.32], [0, 1.42]]); B.sp(w[1], -.14, .98, .2, .08, .16, .06, 0, 0, .4); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; B.sp(c, Math.sin(a) * .56, .07, Math.cos(a) * .56, .16, .09, .16); P('percik' + i % 4, [0, .6, 0]).sp(w[1], Math.sin(a) * .6, .55 + (i % 3) * .28, Math.cos(a) * .5, .06, .085, .06); } for (const q of [-1, 1]) { const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .34, .7, 0]); C.ln(c, [q * .32, .7, 0], [q * .6, .62, .16], .1, .8); C.sp(c, q * .62, .62, .18, .1); if (q > 0) P.tr = C; }
    return { H: B, B, y: .78, f: .36, e: .09, s: .14, R: .3, T: 1.12, N: [.4, .36], L: [.64, .64, .24], P: [.7, -.36], kulit: c, gerak: 'goyang', tinggi: 1.5 };
  },
  batu(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.25, 0]), c = w[0]; B.bx(w[1], 0, .12, 0, .8, .24, .7); B.bx(gelap(c, .85), 0, .5, 0, .46, .6, .36); B.bx(c, 0, .96, 0, .58, .5, .4); H.bx(c, 0, 1.48, 0, .5, .48, .44); H.bx(w[1], 0, 1.7, -.03, .54, .14, .48); B.sp(w[2], .2, 1.1, .18, .09, .07, .05); B.sp('#6a8f4a', -.2, .28, .3, .12, .06, .08);
    for (const q of [-1, 1]) { const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .32, 1.12, 0]); if (q > 0) { C.ln(c, [q * .34, 1.12, 0], [q * .58, 1.62, .08], .1); C.sp(c, q * .6, 1.68, .09, .12); P.tr = C; } else { C.ln(c, [q * .34, 1.12, 0], [q * .5, .7, .08], .1); C.sp(c, q * .5, .66, .1, .11); } }
    return { H, B, y: 1.5, f: .22, e: .07, s: .115, R: .28, T: 1.76, N: [1.2, .24], L: [.6, 1.68, .18], P: [.95, -.22], kulit: c, gerak: 'goyang', tinggi: 1.9, pipi: 0 };
  },
  karung(P, w) {
    const B = P('badan'), c = w[0]; B.lt(c, [[0, 0], [.42, .02], [.52, .2], [.5, .6], [.34, .95], [.14, 1.08], [.24, 1.26], [0, 1.22]]); B.to(w[2], 0, 1.07, 0, .15, .28, PI / 2); B.bx(w[1], .2, .3, .45, .22, .2, .05, 0, .4, .1); for (const q of [-1, 1]) { B.sp(w[1], q * .24, .05, .2, .15, .08, .2); const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .46, .6, 0]); C.ln(w[1], [q * .44, .6, .05], [q * .66, .44, .18], .07); if (q > 0) P.tr = C; }
    return { H: B, B, y: .72, f: .42, e: .085, s: .14, R: .3, T: 1.2, N: [.95, .33], L: [.68, .46, .24], P: [.6, -.48], kulit: c, gerak: 'goyang', tinggi: 1.35 };
  },
  tangan(P, w) {
    const B = P('badan'), c = w[0]; B.sp(c, 0, .5, -.02, .36, .3, .36); B.ln(c, [0, .56, -.2], [0, .95, -.55], .2, .95); B.to(w[2], 0, .9, -.5, .2, .25, -.75); B.bx('#f4efe2', 0, 1.06, -.66, .44, .3, .44, -.75); for (let i = 0; i < 4; i++) { const x = -.27 + i * .18, K = P('kaki' + (i % 2 ? 'L' : 'R') + i, [x, .5, .25]); K.ln(c, [x, .5, .2], [x * 1.25, .46, .5], .085); K.ln(c, [x * 1.25, .46, .5], [x * 1.3, .06, .6], .075); K.sp(w[1], x * 1.3, .07, .67, .05, .06, .03); } B.ln(c, [.3, .44, 0], [.56, .1, .2], .085);
    return { H: B, B, y: .72, f: .24, e: .085, s: .13, m: .22, mf: .12, R: .3, T: .84, N: [.5, .36], L: [.5, .4, .3], P: [.8, -.4], kulit: c, gerak: 'jalan', tinggi: 1.25 };
  },
  tengkorak(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.15, 0]), c = w[0]; B.cy(c, 0, .78, 0, .05, .6); for (let i = 0; i < 4; i++) B.put(geo('tor_.14_2'), c, 0, 1.0 - i * .1, .02, .22 - i * .022, .15, .2, PI / 2); B.sp(c, 0, .5, 0, .2, .1, .13); B.bx(w[1], 0, .46, 0, .36, .16, .28); H.sp(c, 0, 1.42, 0, .33, .31, .31); H.bx(c, 0, 1.2, .1, .32, .18, .26); for (const q of [-1, 1]) { H.sp('#2a2320', q * .12, 1.42, .24, .1, .11, .09); const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .24, 1.0, 0]); C.ln(c, [q * .22, 1.02, 0], [q * .38, .78, .02], .035); C.ln(c, [q * .38, .78, .02], [q * .42, .6, .2], .032); C.sp(c, q * .42, .58, .22, .065); if (q > 0) P.tr = C; const K = P(q > 0 ? 'kakiR' : 'kakiL', [q * .12, .42, 0]); K.ln(c, [q * .12, .42, 0], [q * .14, .06, 0], .04); K.sp(c, q * .14, .05, .06, .075, .05, .13); }
    H.cn('#2a2320', 0, 1.32, .3, .035, .07);
    return { H, B, y: 1.42, f: .3, e: .065, s: .12, m: .2, mf: -.05, mw: .1, R: .32, T: 1.72, N: [1.1, .17], L: [.44, .6, .28], P: [.9, -.2], kulit: c, gerak: 'jalan', tinggi: 1.8, pipi: 0 };
  },
  vampir(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.15, 0]), c = w[0]; B.lt(w[1], [[.28, .1], [.3, .14], [.26, .6], [.24, 1.0], [.14, 1.12], [0, 1.14]]); B.bx(w[2], 0, .62, .25, .12, .95, .06); B.cy('#d9a92b', 0, .86, .27, .15, .03, PI / 2); B.bx(w[2], 0, .84, .29, .1, .1, .02); H.sp(c, 0, 1.4, 0, .3, .3, .28); for (const q of [-1, 1]) { B.sp('#16181d', q * .12, .06, .04, .12, .07, .17); const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .22, 1, 0]); C.ln(w[1], [q * .22, 1, 0], [q * .24, 1.0, .5], .09, 1.3); C.sp(c, q * .24, 1.0, .58, .08); if (q > 0) P.tr = C; } H.ln('#1c1512', [0, 1.3, -.27], [0, .7, -.34], .05);
    return { H, B, y: 1.38, f: .25, e: .07, s: .115, R: .31, T: 1.72, N: [1.08, .17], L: [.24, 1, .66], P: [.9, -.24], kulit: c, gerak: 'lompat', tinggi: 1.9 };
  },
  orang(P, w) { // arwah orang: bawahnya ngambang kayak asap
    const B = P('badan'), H = P('kepala', [0, 1.1, 0]), c = w[0]; B.lt(w[1], [[0, .08], [.1, .14], [.2, .3], [.28, .55], [.27, .85], [.17, 1.06], [0, 1.1]]); P('ekor', [0, .3, 0]).sp(w[1], .04, .14, -.1, .12, .1, .14).sp(w[1], .1, .06, -.2, .07, .06, .09); B.to(w[2], 0, .62, 0, .285, .09, PI / 2); B.sp(w[2], 0, 1.02, .1, .1, .06, .08);
    H.sp(c, 0, 1.38, 0, .31, .31, .29); const rb = ['#1c1512', '#3a2416', '#2a2a30', '#4a2a1a'][(w[1].charCodeAt(2) + w[2].charCodeAt(1)) % 4]; H.sp(rb, 0, 1.47, -.06, .34, .29, .31); for (const q of [-1, 1]) { H.sp(rb, q * .14, 1.62, .13, .17, .09, .14, 0, 0, q * -.35); H.sp(c, q * .31, 1.36, 0, .05, .08, .05); const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .24, 1, 0]); C.ln(w[1], [q * .24, .98, 0], [q * .42, .74, .14], .085, 1.15); C.sp(c, q * .44, .71, .17, .08); if (q > 0) P.tr = C; }
    return { H, B, y: 1.38, f: .265, e: .075, s: .118, R: .32, T: 1.74, N: [1.03, .19], L: [.46, .74, .24], P: [.85, -.25], kulit: c, gerak: 'melayang', tinggi: 1.8 };
  },
  buntung(P, w) {
    const B = P('badan'), H = P('kepala', [-.42, .95, .22]), c = w[0]; B.lt(w[1], [[.36, .04], [.38, .1], [.3, .6], [.28, 1.1], [.18, 1.3], [0, 1.32]]); B.to(w[2], 0, 1.3, 0, .15, .4, PI / 2); B.sp('~#dfe8ff', 0, 1.46, 0, .1, .16, .1); B.bx(gelap(w[1], .7), 0, .72, .26, .05, 1.0, .1); B.to(w[2], 0, .74, 0, .31, .08, PI / 2);
    H.sp(c, -.42, .95, .26, .28, .28, .26); H.sp('#3a2416', -.42, 1.04, .2, .3, .25, .27); for (const q of [-1, 1]) { const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .26, 1.15, 0]); C.ln(w[1], [q * .26, 1.14, 0], [q * .46, .85, .05], .1, .9); if (q > 0) { C.ln(w[1], [.46, .86, .05], [.48, .78, .3], .09); C.sp(c, .48, .78, .34, .08); P.tr = C; } else C.sp(c, -.44, .7, .22, .1); }
    return { H, B, x: -.42, cz: .24, y: .95, f: .49, e: .07, s: .11, R: .28, T: 1.27, N: [1.1, .27], L: [.48, .74, .36], P: [.95, -.26], kulit: c, gerak: 'melayang', tinggi: 1.7 };
  },
  ondel(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.45, 0]); B.lt(w[0], [[.5, .06], [.54, .1], [.5, .5], [.42, 1.0], [.3, 1.36], [0, 1.42]]); B.to(w[1], 0, .2, 0, .53, .07, PI / 2); B.to(w[1], 0, .62, 0, .5, .05, PI / 2); B.bx(w[2], 0, .8, .4, .3, .6, .12, -.22); for (let i = 0; i < 7; i++) B.sp(w[1], Math.sin(i) * .38, .35 + i * .12, Math.cos(i) * .36, .05); H.sp(w[0] === '#1f6fb5' ? '#d9574a' : '#f2c9a8', 0, 1.68, 0, .33, .35, .3); H.sp('#1c1512', 0, 1.8, -.06, .36, .3, .32);
    for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * 3.1, a2 = .5 + (i % 2) * .1; H.ln('#c9a86b', [Math.sin(a) * .28, 1.88 + Math.cos(a) * .1, -.05], [Math.sin(a) * a2, 1.92 + Math.cos(a) * a2, -.08], .012); H.sp([w[1], '#ff5fa2', '#2f8f55', '#ffffff'][i % 4], Math.sin(a) * a2, 1.92 + Math.cos(a) * a2, -.08, .065); } H.bx(w[1], 0, 1.96, .22, .5, .12, .12);
    for (const q of [-1, 1]) { const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .36, 1.2, 0]); C.ln(w[0], [q * .34, 1.2, 0], [q * .62, .74, .06], .1, .9); C.sp('#f2c9a8', q * .64, .7, .07, .085); if (q > 0) P.tr = C; B.sp('#16181d', q * .16, .05, .12, .12, .06, .16); }
    return { H, B, y: 1.7, f: .28, e: .085, s: .125, R: .34, T: 2.0, N: [1.34, .3], L: [.66, .72, .14], P: [1.1, -.36], kulit: '#f2c9a8', gerak: 'goyang', tinggi: 2.5 };
  },
  jelang(P, w) {
    const B = P('badan'), H = P('kepala', [0, 1.1, 0]); B.ln('#8f6a3a', [0, .02, 0], [0, 1.2, 0], .04); B.ln('#8f6a3a', [-.55, .9, 0], [.55, .9, 0], .035); B.lt(w[1], [[.36, .34], [.34, .4], [.2, .9], [.1, 1.04], [0, 1.05]]); for (const q of [-1, 1]) { B.ln(w[1], [q * .12, .92, 0], [q * .46, .88, 0], .1, 1.3); for (let i = -1; i < 2; i++) B.ln('#c9a86b', [q * .5, .9, 0], [q * .66, .9 + i * .09, .04], .016); } B.bx(w[2], .1, .6, .28, .16, .16, .03, -.2, .3); H.sp(w[0], 0, 1.4, 0, .33, .34, .3); H.to(gelap(w[0], .7), 0, 1.4, 0, .33, .05, PI / 2); H.to(gelap(w[0], .7), 0, 1.4, 0, .33, .05, 0, PI / 2); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; H.ln('#d9c08a', [Math.sin(a) * .1, 1.7, Math.cos(a) * .1], [Math.sin(a) * .26, 1.92, Math.cos(a) * .22], .02, .4); }
    return { H, B, y: 1.42, f: .29, e: .08, s: .12, R: .33, T: 1.74, N: [1.06, .15], L: [.6, .9, .1], P: [.8, -.22], kulit: w[0], gerak: 'goyang', tinggi: 1.95 };
  },
  barong(P, w) {
    const B = BENTUK.kaki4(P, w, { b: [.68, .44, .3, .13], kuku: w[1] }), H = P('kepala', [0, .9, .5]), c = w[0]; for (let i = 0; i < 20; i++) { const a = i * 2.4, z = .45 - i * .055; B.sp(i % 2 ? w[2] : w[1], Math.sin(a) * .36, .72 + Math.abs(Math.cos(a)) * .3, z, .14, .16, .14); } H.sp(w[1], 0, 1.12, .48, .56, .52, .26); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; H.sp(i % 2 ? w[2] : w[1], Math.sin(a) * .5, 1.12 + Math.cos(a) * .48, .44, .16); } H.sp(c, 0, 1.12, .64, .42, .38, .32); H.bx(c, 0, .9, .84, .5, .2, .34); H.sp(w[1], 0, 1.06, .98, .12, .09, .1); for (const q of [-1, 1]) { H.sp(c, q * .4, 1.44, .5, .12, .14, .07); H.cn('#fff', q * .17, .9, 1.02, .04, .2); }
    P('ekor', [0, .9, -.65]).ln(w[1], [0, .85, -.62], [0, 1.4, -.9], .09, .5).sp(w[2], 0, 1.46, -.92, .16);
    return { H, B, y: 1.24, f: .9, e: .1, s: .17, m: .36, mf: .12, mw: .17, R: .4, T: 1.56, cz: .5, N: [.8, .42, .4], L: [.6, .6, .8], P: [1.1, -.15], kulit: c, gerak: 'jalan', tinggi: 1.85, pipi: 0 };
  },
  'botol-raja'(P, w) {
    const B = P('badan'), c = w[0]; B.lt(c, [[0, .02], [.3, .03], [.52, .4], [.54, .75], [.34, 1.16], [.24, 1.28], [.34, 1.42], [.3, 1.46], [0, 1.3]]); B.to(w[1], 0, .42, 0, .53, .05, PI / 2); B.to(w[1], 0, 1.16, 0, .36, .07, PI / 2); B.bx(w[2], 0, .36, .46, .8, .14, .1); for (let i = 0; i < 3; i++) B.cy(w[1], -.24 + i * .1, .36, .53, .04, .02, PI / 2); for (const q of [-1, 1]) { B.to(c, q * .5, 1.0, 0, .17, .25, 0, 0, q * -PI / 2, 1); B.sp('#16181d', q * .2, .05, .16, .16, .08, .2); const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .5, .7, 0]); C.ln(w[2], [q * .5, .7, .05], [q * .72, .56, .25], .09); C.sp('#fff', q * .73, .55, .28, .09); if (q > 0) P.tr = C; }
    return { H: B, B, y: .84, f: .48, e: .09, s: .15, R: .34, T: 1.46, N: [1.2, .3], L: [.74, .58, .34], P: [.9, -.45], kulit: c, gerak: 'goyang', tinggi: 1.9 };
  },
  benda(P, w, v) { return BENDA[v](P, w); },
};
const K0 = '#17110f';
function kucingan(P, w, besar) {
  const B = BENTUK.kaki4(P, w, { b: besar ? [.58, .34, .3, .11] : [.4, .25, .24, .065], kuku: terang(w[0], .3) }), k = besar ? 1.25 : 1, hy = besar ? 1.02 : .86, hz = besar ? .55 : .36, H = P('kepala', [0, hy - .15, hz]), c = w[0];
  H.sp(c, 0, hy, hz, .29 * k, .26 * k, .25 * k); H.sp(terang(c, .55), 0, hy - .09 * k, hz + .2 * k, .13 * k, .09 * k, .09 * k); H.sp('#e07a8a', 0, hy - .03 * k, hz + .285 * k, .035 * k, .025 * k, .02);
  for (const q of [-1, 1]) { besar ? H.sp(c, q * .28, hy + .27, hz - .02, .11, .12, .06) : H.cn(c, q * .17, hy + .28, hz, .1, .22, 0, 0, q * -.2); besar ? H.sp(w[1], q * .28, hy + .27, hz + .03, .06, .07, .04) : H.cn(w[2], q * .17, hy + .27, hz + .04, .06, .15, 0, 0, q * -.2); for (let i = -1; i < 2; i++) H.ln('#ffffff', [q * .1 * k, hy - .08 * k, hz + .26 * k], [q * .36 * k, hy - .06 * k + i * .06, hz + .2 * k], .006); }
  if (besar) for (let i = 0; i < 16; i++) { const a = i * 1.3; B.sp(w[1], Math.sin(a) * .33, .6 + Math.abs(Math.cos(a)) * .26, .4 - i * .055, .05, .09, .035); } else B.sp(w[1], 0, .62, -.1, .14, .1, .2);
  const E = P('ekor', [0, besar ? .7 : .55, besar ? -.55 : -.38]); for (let i = 0; i < 8; i++) E.sp(besar && i % 2 ? w[1] : c, 0, (besar ? .7 : .55) + i * .085, (besar ? -.6 : -.42) - Math.sin(i * .42) * .2, .055 * k);
  return { H, B, y: hy + .05 * k, f: hz + .215 * k, e: .07 * k, s: .115 * k, m: .17 * k, mf: .09 * k, mw: .06 * k, R: .28 * k, T: hy + .25 * k, cz: hz, N: [besar ? .8 : .66, besar ? .27 : .2, hz - .12], L: [.42 * k, .55, hz + .1], P: [besar ? .85 : .7, -.1], kulit: c, gerak: 'jalan', tinggi: besar ? 1.5 : 1.25, pipi: besar ? 0 : undefined };
}

// ---------- BENDA KESURUPAN ----------
function tk(P, c, x, y, z) { // tangan & kaki mini
  for (const q of [-1, 1]) { const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * x, y, 0]); C.ln(c, [q * x, y, 0], [q * (x + .2), y - .16, .14], .04); C.sp(c, q * (x + .21), y - .18, .16, .07); if (q > 0) P.tr = C; const K = P(q > 0 ? 'kakiR' : 'kakiL', [q * x * .5, .25, 0]); K.ln(c, [q * x * .5, .28, 0], [q * x * .5, .06, 0], .045); K.sp(c, q * x * .5, .05, .05, .09, .055, .13); }
}
const jk = (B, o) => Object.assign({ H: B, B, e: .09, s: .15, R: .3, N: [.4, .35], L: [.6, .5, .2], P: [.7, -.25], gerak: 'jalan', tinggi: 1.4, kulit: '#d9d9d9' }, o);
const BENDA = {
  kursi(P, w) { const B = P('badan'); tk(P, w[2], .4, .6); B.bx(w[0], 0, .42, .12, .78, .22, .6); B.bx(w[0], 0, .9, -.14, .78, .86, .2); B.bx(w[1], 0, .78, -.02, .5, .1, .06); for (const q of [-1, 1]) B.bx(w[1], q * .42, .62, .1, .08, .1, .5); return jk(B, { y: 1.06, f: -.03, R: .36, T: 1.33, N: [.66, .3], kulit: w[0] }); },
  kereta(P, w) { const B = P('badan'); B.bx(w[0], 0, .72, 0, .8, .9, 1.3); B.bx(w[1], 0, .4, .02, .84, .16, 1.32); B.bx(w[2], 0, .54, .02, .83, .06, 1.32); B.bx('#16202c', 0, .86, .6, .68, .4, .12); for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) B.bx('*#ffeaa0', q * .4, .85, .35 - i * .38, .04, .26, .24); B.sp('*#fff6c9', q * .26, .42, .66, .07); for (const z of [-.4, .4]) P('roda' + q + z, [q * .3, .16, z]).cy('#33383f', q * .3, .16, z, .16, .1, 0, 0, PI / 2); } B.bx('#8a929b', 0, 1.2, 0, .5, .1, .9); return jk(B, { y: .88, f: .66, m: .28, R: .36, T: 1.24, N: [.3, .42], gerak: 'getar', tinggi: 1.35, pipi: 0 }); },
  gantungan(P, w) { const B = P('badan'); B.bx('#8a929b', 0, 1.7, 0, .7, .07, .07); B.bx(w[1], 0, 1.4, 0, .1, .6, .05); B.put(geo('tor_.24_2'), w[0], 0, .72, 0, .38, .38, .38); B.sp(w[0], 0, .72, -.03, .33, .33, .06); for (const q of [-1, 1]) B.ln(w[0], [q * .32, .5, 0], [q * .5, .3, .1], .05); return jk(B, { y: .8, f: .05, e: .085, s: .12, R: .3, T: 1.14, N: [.4, .25], gerak: 'ayun', tinggi: 1.75, kulit: w[0] }); },
  kartu(P, w) { const B = P('badan'); tk(P, w[2], .46, .7); B.bx(w[0], 0, .8, 0, 1.0, .7, .1); B.bx(w[2], -.28, .9, .06, .2, .16, .03); B.bx(w[1], .1, .58, .06, .6, .06, .03); return jk(B, { x: .1, y: .96, f: .06, e: .07, s: .12, R: .3, T: 1.16, N: [.5, .3], tinggi: 1.25, kulit: w[0] }); },
  lemari(P, w) { const B = P('badan'); B.bx(w[0], 0, .95, 0, .95, 1.6, .55); B.bx(w[1], 0, 1.78, 0, 1.08, .14, .66); for (const q of [-1, 1]) { B.bx(w[1], q * .23, .9, .28, .4, 1.3, .05); B.sp(w[2], q * .07, .8, .33, .04); B.sp(w[1], q * .36, .09, .1, .1, .1, .1); } B.sp(w[2], 0, 1.9, .2, .16, .1, .08); for (let i = 0; i < 3; i++) B.sp('#0e0b0a', 0, .5 + i * .16, .31, .05, .1, .02); return jk(B, { y: 1.28, f: .33, s: .2, e: .1, R: .42, T: 1.9, N: [.7, .5], gerak: 'getar', tinggi: 2, kulit: w[1] }); },
  cermin(P, w) { const B = P('badan'); B.put(geo('tor_.14_2'), w[0], 0, 1.05, 0, .46, .62, .46); B.sp('#dff3f7', 0, 1.05, 0, .44, .6, .05); B.sp('*#ffffff', -.18, 1.34, .04, .05, .16, .01, 0, 0, -.5); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; B.sp(w[0], Math.sin(a) * .5, 1.05 + Math.cos(a) * .67, 0, .08); } for (const q of [-1, 1]) B.ln(w[2], [q * .18, .44, 0], [q * .36, .03, .05], .05); return jk(B, { y: 1.12, f: .05, R: .34, T: 1.74, N: [.6, .34], L: [.55, .8, .1], gerak: 'getar', tinggi: 1.8, kulit: '#dff3f7' }); },
  setrika(P, w) { const B = P('badan'); B.sp(w[1], 0, .34, 0, .42, .26, .62); B.bx(w[0], 0, .12, 0, .78, .12, 1.1); B.cn(w[0], 0, .12, .7, .36, .36, PI / 2); B.to('#33383f', 0, .62, -.05, .32, .2, 0, PI / 2, 0, 1); for (let i = 0; i < 6; i++) P('ekor', [0, .5, -.5]).sp('#333', Math.sin(i) * .1, .5 + i * .1, -.6 - i * .07, .04); return jk(B, { y: .44, f: .5, m: .17, mf: .1, e: .085, s: .15, R: .28, T: .9, cz: 0, N: [.3, .4], gerak: 'getar', tinggi: 1.1, kulit: w[1] }); },
  lift(P, w) { const B = P('badan'); B.bx(w[1], 0, .95, 0, 1.15, 1.85, .6); for (const q of [-1, 1]) B.bx(w[0], q * .24, .85, .3, .44, 1.5, .06); B.bx('#16181d', 0, 1.72, .32, .5, .2, .05); B.bx('*#ff5a3d', -.07, 1.72, .35, .05, .12, .02); B.bx('*#ff5a3d', .07, 1.72, .35, .1, .12, .02); B.sp('*' + w[2], .5, .95, .33, .05); return jk(B, { y: 1.15, f: .34, s: .22, e: .1, R: .45, T: 1.9, N: [.8, .5], gerak: 'getar', tinggi: 2 }); },
  gelas(P, w) { const B = P('badan'); tk(P, w[2], .34, .65); B.lt(w[0], [[0, .2], [.26, .2], [.36, .95], [0, .97]]); B.lt(w[1], [[.27, .18], [.3, .4], [.28, .4], [.24, .18]]); B.sp('#fff', 0, .98, 0, .36, .14, .36); B.to(w[2], 0, .96, 0, .37, .09, PI / 2); for (let i = 0; i < 6; i++) B.sp('#2a1a12', Math.sin(i * 1.1) * .22, .3, Math.cos(i * 1.1) * .22, .06); return jk(B, { y: .78, f: .32, e: .085, s: .13, R: .34, T: 1.12, N: [.5, .3], tinggi: 1.2, kulit: w[0] }); },
  skuter(P, w) { const B = P('badan'); B.bx(w[0], 0, .24, 0, .26, .1, 1.0); B.ln(w[2], [0, .25, .46], [0, 1.2, .3], .06); B.ln(w[1], [-.34, 1.2, .3], [.34, 1.2, .3], .045); for (const z of [-.48, .5]) P('roda' + z, [0, .17, z]).cy(w[1], 0, .17, z, .17, .1, 0, 0, PI / 2); B.bx(w[0], 0, .9, .4, .44, .4, .14); return jk(B, { y: .96, f: .48, e: .085, s: .11, m: .16, mw: .08, R: .22, T: 1.24, cz: .3, N: [.6, .12, .38], gerak: 'getar', tinggi: 1.35, kulit: w[0] }); },
  lampu(P, w) { const B = P('badan'); B.cy('#8a929b', 0, .35, 0, .07, .7); B.cy('#8a929b', 0, .05, 0, .28, .1); B.bx(w[0], 0, 1.18, 0, .5, 1.15, .34); for (const [i, c] of [w[1], '#ffd21f', w[2]].entries()) { B.cy('#16181d', 0, 1.55 - i * .36, .17, .17, .1, PI / 2); if (i !== 0) B.sp((i === 2 ? '' : '*') + c, 0, 1.55 - i * .36, .2, .13, .13, .05); } return jk(B, { y: 1.55, f: .22, e: .1, s: .1, m: .7, mf: .08, R: .26, T: 1.77, N: [.66, .15], gerak: 'goyang', tinggi: 1.85, pipi: 0 }); },
  gunting(P, w) { const B = P('badan'), E = P('tanganL', [0, .75, 0]), F = P('tanganR', [0, .75, 0]); E.bx(w[0], .14, 1.25, 0, .16, 1.0, .05, 0, 0, -.25); E.to(w[1], -.24, .32, 0, .2, .3); F.bx(w[0], -.14, 1.25, .05, .16, 1.0, .05, 0, 0, .25); F.to(w[1], .24, .32, .05, .2, .3); B.sp(w[1], 0, .76, .05, .24, .22, .12); return jk(B, { y: .8, f: .16, e: .08, s: .1, m: .14, mw: .08, R: .2, T: 1, gerak: 'melayang', tinggi: 1.7, kulit: w[1] }); },
  jahit(P, w) { const B = P('badan'); B.bx(w[2], 0, .18, 0, 1.1, .16, .6); for (const q of [-1, 1]) B.bx('#33383f', q * .44, .06, 0, .08, .14, .5); B.bx(w[0], .32, .62, 0, .28, .8, .32); B.bx(w[0], -.02, .92, 0, .95, .3, .32); B.bx(w[0], -.38, .7, 0, .2, .3, .26); B.ln('#d9dde2', [-.38, .56, 0], [-.38, .28, 0], .018); P('roda', [.54, .88, 0]).cy(w[1], .54, .88, 0, .2, .08, 0, 0, PI / 2); B.bx(w[1], 0, 1.02, .165, .7, .03, .02); B.cy('#d63f86', .1, 1.15, 0, .07, .18); return jk(B, { x: .06, y: .96, f: .16, e: .07, s: .12, m: .13, mw: .09, R: .24, T: 1.08, N: [.5, .3], gerak: 'getar', tinggi: 1.3, kulit: w[0] }); },
  dompet(P, w) { const B = P('badan'), J = P('kepala', [0, .5, -.1]); tk(P, w[1], .42, .45); B.bx(w[0], 0, .42, .05, .9, .36, .4); J.bx(w[0], 0, .8, -.05, .9, .5, .2, -.25); J.bx(w[1], 0, .76, .05, .78, .38, .06, -.25); J.bx(w[2], .1, 1.06, -.06, .5, .22, .02, -.25, 0, .1); B.cy('#d9a92b', .3, .42, .26, .06, .03, PI / 2); return Object.assign(jk(J, { y: .84, f: .08, m: .17, R: .35, T: 1.05, N: [.35, .34], tinggi: 1.15, kulit: w[1] }), { B }); },
  layangan(P, w) { const B = P('badan'); B.bx(w[0], 0, 1.05, 0, .74, .74, .04, 0, 0, PI / 4); B.bx(w[1], -.19, 1.24, .02, .36, .36, .03, 0, 0, PI / 4); B.bx(w[2], .19, .86, .02, .36, .36, .03, 0, 0, PI / 4); B.ln('#8f6a3a', [0, .5, -.03], [0, 1.6, -.03], .02); B.ln('#8f6a3a', [-.55, 1.05, -.03], [.55, 1.05, -.03], .02); const E = P('ekor0', [0, .5, 0]); for (let i = 0; i < 5; i++) { E.ln('#fff', [Math.sin(i) * .07, .5 - i * .1, 0], [Math.sin(i + 1) * .07, .4 - i * .1, 0], .01); for (const q of [-1, 1]) E.cn([w[1], w[2], w[0]][i % 3], Math.sin(i) * .07 + q * .06, .46 - i * .1, 0, .04, .09, 0, 0, q * PI / 2); } return jk(B, { y: 1.12, f: .05, s: .13, R: .22, T: 1.56, N: [.7, .2], gerak: 'melayang', tinggi: 1.7, kulit: w[0] }); },
  wajan(P, w) { const B = P('badan'); tk(P, w[2], .48, .5); B.cy(w[0], 0, .75, 0, .55, .12, PI / 2); B.to(w[0], 0, .75, .06, .54, .1); B.sp(w[1], 0, .75, .07, .44, .44, .07); for (let i = 0; i < 9; i++) { const a = i * 2.4; B.sp(i % 2 ? '#7a4a1f' : '#f7efe0', Math.sin(a) * .33, .75 + Math.cos(a) * .33, .13, .05, .05, .03); } B.bx('#7a4a28', .62, 1.3, 0, .12, .7, .08, 0, 0, -.7); return jk(B, { y: .82, f: .14, R: .32, T: 1.28, N: [.4, .4], tinggi: 1.5, kulit: w[1] }); },
  balon(P, w) { const B = P('badan'); B.sp(w[0], 0, 1.15, 0, .46, .52, .46); B.cn(w[0], 0, .6, 0, .08, .12); B.sp('*#ffffff', -.2, 1.42, .32, .05, .1, .03, 0, 0, -.5); const E = P('ekor0', [0, .55, 0]); for (let i = 0; i < 6; i++) E.sp('#fff', Math.sin(i * 1.2) * .06, .5 - i * .08, 0, .02, .05, .02); for (const q of [-1, 1]) { B.sp(w[0], q * .3, 1.62, 0, .16, .16, .1); B.sp(w[1], q * .3, 1.62, .06, .09, .09, .06); } return jk(B, { y: 1.18, f: .42, s: .15, R: .42, T: 1.66, N: [.72, .24], gerak: 'melayang', tinggi: 1.8, kulit: w[0] }); },
  lampion(P, w) { const B = P('badan'); B.sp('*' + w[0], 0, 1, 0, .48, .42, .48); for (let i = 0; i < 6; i++) { const a = i / 6 * PI; B.put(geo('tor_.03_2'), w[2], 0, 1, 0, .485, .425, .485, 0, a); } B.cy(w[1], 0, 1.42, 0, .22, .1); B.cy(w[1], 0, .58, 0, .22, .1); const E = P('ekor0', [0, .55, 0]); for (let i = -2; i < 3; i++) E.ln(w[1], [i * .06, .55, 0], [i * .07, .18, 0], .018); B.ln('#33383f', [0, 1.45, 0], [0, 1.7, 0], .015); return jk(B, { y: 1.04, f: .45, R: .3, T: 1.48, N: [.62, .25], gerak: 'melayang', tinggi: 1.75, pipi: 0 }); },
  colokan(P, w) { const B = P('badan'); tk(P, w[1], .36, .6); B.bx(w[0], 0, .68, 0, .72, .72, .26); B.cy('#d9d4c8', 0, .68, .13, .29, .04, PI / 2); for (const q of [-1, 1]) B.cy('#8a929b', q * .1, 1.14, 0, .045, .26); const E = P('ekor', [0, .5, -.15]); for (let i = 0; i < 7; i++) E.sp(w[1], Math.sin(i * .8) * .12, .4 - i * .04, -.2 - i * .07, .045); return jk(B, { y: .76, f: .16, e: .085, s: .12, m: .2, R: .3, T: 1.06, N: [.42, .3], tinggi: 1.3, kulit: w[0] }); },
  tv(P, w) { const B = P('badan'); tk(P, '#33383f', .5, .6); B.bx(w[0], 0, .82, 0, 1.1, .84, .5); B.bx('#16181d', -.1, .84, .24, .8, .64, .06); B.bx(w[1], -.1, .84, .26, .72, .56, .05); for (let i = 0; i < 24; i++) B.sp(i % 2 ? '#fff' : '#4a4f55', -.1 + Math.sin(i * 7.3) * .31, .84 + Math.sin(i * 3.1) * .23, .285, .018); for (let i = 0; i < 3; i++) B.cy(w[2], .44, 1.04 - i * .16, .26, .05, .05, PI / 2); return jk(B, { x: -.1, y: .9, f: .29, m: .22, R: .34, T: 1.24, N: [.44, .4], tinggi: 1.45, kulit: w[1] }); },
  radio(P, w) { const B = P('badan'); tk(P, w[2], .48, .5); B.bx(w[0], 0, .7, 0, 1.05, .66, .36); B.bx(w[1], 0, .9, .17, .9, .16, .04); B.ln('*#ff3d3d', [.1, .84, .2], [.1, .96, .2], .012); for (const q of [-1, 1]) { B.cy(w[1], q * .38, .56, .17, .13, .05, PI / 2); } B.to(w[2], 0, 1.02, 0, .26, .1, 0, 0, 0, 1); return jk(B, { y: .7, f: .19, e: .08, s: .12, m: .16, mw: .08, R: .28, T: 1.04, N: [.4, .4], tinggi: 1.3, kulit: w[0] }); },
  botol(P, w) { const B = P('badan'); tk(P, w[0], .28, .6); B.lt(w[0], [[0, .15], [.28, .16], [.3, .3], [.3, .85], [.12, 1.1], [.11, 1.3], [0, 1.3]]); B.cy(w[2], 0, 1.36, 0, .14, .14); B.cy(w[1], 0, .6, 0, .31, .44); B.cy(w[2], 0, .42, 0, .315, .06); return jk(B, { y: .7, f: .3, e: .075, s: .11, R: .17, T: 1.44, N: [1.0, .2], tinggi: 1.5, kulit: w[1] }); },
  bakpao(P, w) { const B = P('badan'); B.sp(w[0], 0, .42, 0, .56, .42, .52); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; B.sp(w[0], Math.sin(a) * .16, .8, Math.cos(a) * .15, .1, .09, .1); } B.sp(w[2], 0, .9, 0, .08, .05, .08); B.bx(w[1], 0, .03, 0, .9, .05, .9); return jk(B, { y: .5, f: .48, s: .17, R: .34, T: .88, N: [.2, .5], gerak: 'lompat', tinggi: 1, kulit: w[0] }); },
  kaset(P, w) { const B = P('badan'); tk(P, w[1], .46, .55); B.bx(w[0], 0, .76, 0, 1.06, .68, .16); B.bx(w[1], 0, .84, .07, .88, .38, .04); for (const q of [-1, 1]) { P('roda' + q, [q * .22, .84, .1]).cy(w[2], q * .22, .84, .1, .13, .03, PI / 2); } const E = P('ekor', [0, .45, 0]); for (let i = 0; i < 14; i++) E.sp('#6a3d1f', Math.sin(i * .9) * .36, .4 - Math.abs(Math.cos(i * .7)) * .2, .1 + Math.cos(i * 1.3) * .16, .06, .025, .045); return jk(B, { y: .85, f: .12, e: .1, s: .22, m: .3, R: .3, T: 1.1, N: [.5, .36], tinggi: 1.25, kulit: w[1] }); },
  meriam(P, w) { const B = P('badan'); B.ln(w[0], [0, .5, -.5], [0, .72, .6], .28, .85); B.to(w[0], 0, .72, .6, .24, .25, -.2); B.sp('#0e0b0a', 0, .72, .61, .19, .19, .05); B.sp(w[0], 0, .5, -.56, .28); B.sp(w[0], 0, .46, -.86, .09); B.bx(w[1], 0, .3, -.15, .4, .2, .9); for (const q of [-1, 1]) { const R = P('roda' + q, [q * .36, .3, .05]); R.to(w[1], q * .36, .3, .05, .28, .14, 0, PI / 2); for (let i = 0; i < 3; i++) R.bx(w[1], q * .36, .3, .05, .05, .5, .05, i * PI / 3); } P('ekor', [0, .8, -.5]).ln('#c9a86b', [0, .76, -.48], [0, 1.0, -.56], .02).sp('*' + w[2], 0, 1.03, -.57, .06); return jk(B, { y: .98, f: .28, m: .26, mf: .36, mw: .11, e: .085, s: .13, R: .26, T: 1.04, cz: .1, N: [.55, .3, .2], gerak: 'getar', tinggi: 1.2, pipi: 0, kulit: w[0] }); },
  lonceng(P, w) { const B = P('badan'); B.lt(w[0], [[.5, .28], [.52, .34], [.4, .5], [.32, .95], [.2, 1.16], [0, 1.2]]); B.to(w[1], 0, .32, 0, .5, .08, PI / 2); B.to(w[1], 0, .98, 0, .32, .06, PI / 2); B.to(w[1], 0, 1.3, 0, .12, .25); P('lidah0', [0, .7, 0]).ln(w[2], [0, .7, 0], [0, .22, 0], .03).sp(w[2], 0, .18, 0, .11); return jk(B, { y: .78, f: .33, R: .24, T: 1.2, N: [.48, .42], gerak: 'ayun', tinggi: 1.45, kulit: w[0] }); },
  buku(P, w) { const B = P('badan'); tk(P, w[2], .42, .6); for (const q of [-1, 1]) { B.bx(w[0], q * .28, .82, -.03, .6, .8, .06, 0, q * -.3); B.bx(w[1], q * .27, .82, .03, .52, .7, .08, 0, q * -.3); for (let i = 0; i < 4; i++) B.bx('#8a7f70', q * .28, .68 - i * .08, .1, .34, .018, .02, 0, q * -.3); } B.bx(w[2], .06, .5, .06, .06, .34, .02); return jk(B, { y: .98, f: .09, s: .2, m: .12, mw: .08, R: .3, T: 1.24, N: [.5, .36], tinggi: 1.35, kulit: w[1] }); },
  lukisan(P, w) { const B = P('badan'); B.bx(w[0], 0, .98, 0, 1.0, 1.24, .12); B.bx(w[1], 0, .98, .05, .8, 1.02, .05); B.sp(w[2], 0, 1.04, .07, .24, .28, .06); B.sp('#3a2416', 0, 1.2, .06, .28, .2, .05); B.sp('#1c1512', 0, .6, .07, .34, .18, .05); B.sp('#fff', 0, .76, .09, .14, .06, .04); for (const a of [-1, 1]) for (const b of [-1, 1]) B.sp(w[0], a * .48, .98 + b * .6, .03, .1); B.ln('#33383f', [-.3, 1.6, 0], [0, 1.82, 0], .012); B.ln('#33383f', [.3, 1.6, 0], [0, 1.82, 0], .012); return jk(B, { y: 1.07, f: .11, e: .065, s: .1, R: .3, T: 1.6, N: [.7, .3], gerak: 'ayun', tinggi: 1.85, kulit: w[2] }); },
  kunci(P, w) { const B = P('badan'); B.to(w[0], 0, 1.2, 0, .34, .25); B.sp(w[0], 0, 1.2, -.02, .3, .3, .05); B.cy(w[0], 0, .5, 0, .07, .9); B.bx(w[1], .16, .18, 0, .24, .1, .08); B.bx(w[1], .13, .36, 0, .18, .08, .08); B.to(w[2], 0, .82, 0, .1, .3, PI / 2); return jk(B, { y: 1.24, f: .05, e: .1, s: .12, m: .22, mw: .1, R: .3, T: 1.6, N: [.85, .14], gerak: 'melayang', tinggi: 1.7, kulit: w[0] }); },
  kapal(P, w) { const B = P('badan'); B.sp(w[0], 0, .42, 0, .36, .3, .72); B.bx(w[0], 0, .6, 0, .6, .12, 1.1); B.bx(gelap(w[0], .75), 0, .66, 0, .46, .06, .9); B.ln(w[0], [0, .6, .5], [0, .86, .98], .05, .5); B.ln('#5a3219', [0, .6, -.05], [0, 1.85, -.05], .04); B.sp(w[1], 0, 1.28, .06, .44, .38, .1); B.bx(w[2], 0, 1.1, .14, .6, .1, .04); B.cn(w[2], .12, 1.8, -.05, .09, .24, 0, 0, -PI / 2); return jk(B, { y: 1.36, f: .15, e: .085, s: .14, m: .17, mw: .1, R: .25, T: 1.62, N: [.62, .34], gerak: 'ayun', tinggi: 1.9, kulit: w[1] }); },
  pelampung(P, w) { const B = P('badan'); tk(P, w[1], .5, .5); B.put(geo('tor_.34_2'), w[0], 0, .78, 0, .4, .4, .4); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; B.sp(w[1], Math.sin(a) * .4, .78 + Math.cos(a) * .4, 0, .15, .15, .155); } B.sp(w[2], 0, .78, -.05, .3, .3, .05); return jk(B, { y: .84, f: .0, e: .085, s: .12, R: .4, T: 1.3, N: [.4, .3], tinggi: 1.4, kulit: w[2] }); },
  bianglala(P, w) { const B = P('badan'), R = P('roda', [0, 1.15, 0]); for (const q of [-1, 1]) B.ln('#d9dde2', [q * .4, 0, -.05], [0, 1.15, -.05], .05); R.to(w[0], 0, 1.15, 0, .7, .06); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; R.ln('#fff', [0, 1.15, 0], [Math.sin(a) * .7, 1.15 + Math.cos(a) * .7, 0], .02); R.sp([w[1], w[2], w[0], '#fff'][i % 4], Math.sin(a) * .72, 1.15 + Math.cos(a) * .72, 0, .13); } B.sp(w[1], 0, 1.15, .08, .34, .34, .14); return jk(B, { y: 1.2, f: .2, e: .08, s: .125, R: .25, T: 1.5, N: [.8, .2], gerak: 'getar', tinggi: 2, kulit: w[1] }); },
  bola(P, w) { const B = P('badan', [0, .5, 0]); B.sp(w[0], 0, .5, 0, .5); for (let i = 0; i < 11; i++) { const y = 1 - (i / 10) * 2, r = Math.sqrt(1 - y * y), a = i * 2.4 + 2.6; if (r * Math.cos(a) > .55) continue; B.sp(w[1], r * Math.sin(a) * .43, .5 + y * .43, r * Math.cos(a) * .43, .15); } return jk(B, { y: .56, f: .46, s: .16, R: .44, T: .98, N: [.2, .4], gerak: 'guling', tinggi: 1, kulit: w[0] }); },
  toa(P, w) { const B = P('badan'); tk(P, w[1], .3, .6); B.cy(w[0], 0, .85, .14, .52, .6, PI / 2, 0, 0, .35); B.to(w[1], 0, .85, .44, .5, .08); B.sp('#c9cfd6', 0, .85, .34, .42, .42, .05); B.cy(w[1], 0, .85, -.28, .2, .3, PI / 2); B.bx(w[2], 0, .5, -.25, .12, .4, .16); return Object.assign(jk(B, { y: .96, f: .4, R: .34, T: 1.32, N: [.5, .28], tinggi: 1.45, kulit: '#c9cfd6' })); },
  tumbler(P, w) { const B = P('badan'); tk(P, w[1], .28, .6); B.cy(w[0], 0, .74, 0, .3, 1.0); B.cy(w[1], 0, 1.3, 0, .31, .16); B.to(w[1], 0, 1.44, 0, .14, .25, 0, 0, 0, 1); B.cy(w[2], 0, .34, 0, .305, .08); return jk(B, { y: .9, f: .28, e: .08, s: .12, R: .28, T: 1.38, N: [.5, .3], tinggi: 1.6, kulit: w[0] }); },
  peluit(P, w) { const B = P('badan'); tk(P, w[1], .3, .5); B.cy(w[0], 0, .7, 0, .42, .46, 0, 0, PI / 2); B.bx(w[0], 0, 1.0, -.36, .44, .2, .6); B.bx(w[1], 0, 1.12, -.12, .3, .06, .14); B.to(w[2], 0, 1.12, -.62, .12, .2, 0, PI / 2); return jk(B, { y: .8, f: .38, e: .085, s: .12, R: .28, T: 1.1, N: [.4, .36], tinggi: 1.25, kulit: w[0] }); },
  trofi(P, w) { const B = P('badan'); B.cy('#3a2416', 0, .12, 0, .32, .24); B.cy(w[1], 0, .32, 0, .1, .22); B.lt(w[0], [[.08, .4], [.2, .46], [.42, .8], [.46, 1.25], [.5, 1.3], [.4, 1.28], [0, .9]]); for (const q of [-1, 1]) B.to(w[1], q * .48, 1.0, 0, .2, .17); B.sp('*#ffffff', -.22, 1.1, .36, .03, .1, .02); return jk(B, { y: .98, f: .4, R: .4, T: 1.3, N: [.6, .24], gerak: 'getar', tinggi: 1.5, kulit: w[0] }); },
  motor(P, w) { const B = P('badan'); for (const z of [-.6, .62]) { const R = P('roda' + z, [0, .28, z]); R.to('#1a1b1f', 0, .28, z, .23, .3, 0, PI / 2); R.cy('#9aa3ad', 0, .28, z, .13, .1, 0, 0, PI / 2); } B.sp(w[0], 0, .62, -.2, .22, .22, .5); B.bx('#1a1b1f', 0, .84, -.25, .28, .12, .66); B.ln(w[2], [0, .3, .6], [0, 1.1, .36], .05); B.bx(w[1], 0, .7, .42, .36, .5, .14, -.25); B.ln('#1a1b1f', [-.38, 1.14, .32], [.38, 1.14, .32], .04); B.sp(w[0], 0, 1.06, .42, .25, .22, .18); for (const q of [-1, 1]) { B.ln('#1a1b1f', [q * .26, 1.14, .34], [q * .38, 1.36, .3], .015); B.sp('#9aa3ad', q * .39, 1.38, .3, .09, .065, .02); } B.ln('#9aa3ad', [.18, .3, -.1], [.2, .36, -.82], .065); return jk(B, { y: 1.08, f: .58, e: .1, s: .12, m: .3, mf: -.02, mw: .1, R: .24, T: 1.27, cz: .38, N: [.7, .2, .3], P: [.9, -.5], L: [.4, 1.1, .4], gerak: 'getar', tinggi: 1.5, kulit: w[0], pipi: 0 }); },
  paku(P, w) { const B = P('badan'); B.cy(w[0], 0, 1.5, 0, .34, .12); B.cy(w[0], 0, .95, 0, .15, 1.0); B.cn(w[1], 0, .24, 0, .15, .46, PI); B.sp(w[0], 0, 1.16, .02, .22, .24, .18); B.sp(w[2], .05, 1.54, .1, .16, .03, .12); return jk(B, { y: 1.2, f: .18, e: .075, s: .1, m: .15, mw: .07, R: .3, T: 1.56, N: [.85, .16], gerak: 'lompat', tinggi: 1.65, kulit: w[0] }); },
  mobil(P, w) { const B = P('badan'); B.bx(w[0], 0, .48, 0, .96, .42, 1.6); B.bx(w[0], 0, .84, -.12, .86, .44, .95); B.bx('#1f2a36', 0, .86, .32, .74, .32, .12, -.25); for (const q of [-1, 1]) { B.bx('#1f2a36', q * .42, .86, -.14, .05, .26, .7); B.sp('*#fff6c9', q * .34, .5, .8, .08, .07, .04); for (const z of [-.5, .5]) P('roda' + q + z, [q * .44, .22, z]).cy('#1a1b1f', q * .44, .22, z, .22, .16, 0, 0, PI / 2); } B.bx(w[2], 0, .3, .8, .9, .12, .08); B.bx('#fff', 0, .32, .85, .3, .1, .02); return jk(B, { y: .89, f: .4, e: .1, s: .17, m: .4, mf: .41, mw: .15, R: .38, T: 1.06, cz: -.1, N: [.4, .5], gerak: 'getar', tinggi: 1.2, kulit: w[0], pipi: 0 }); },
  lubang(P, w) { const B = P('badan'); B.lt(w[0], [[.78, 0], [.74, .14], [.6, .2], [.5, .12], [0, .08]]); B.cy(w[1], 0, .12, 0, .52, .04); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; B.bx(w[0], Math.sin(a) * .68, .16, Math.cos(a) * .64, .26, .16, .2, 0, a, .15); } const H = P('kepala', [0, .2, 0]); H.sp(w[1], 0, .46, 0, .38, .42, .34); for (const q of [-1, 1]) { const C = P(q > 0 ? 'tanganR' : 'tanganL', [q * .4, .2, .1]); C.ln(w[1], [q * .36, .3, .1], [q * .62, .24, .32], .08); if (q > 0) P.tr = C; } B.cn('#ff8a1f', .62, .42, -.3, .14, .44); B.to('#fff', .62, .42, -.3, .08, .3, PI / 2); return Object.assign(jk(H, { y: .58, f: .3, R: .34, T: .88, N: [.24, .36], gerak: 'goyang', tinggi: 1, kulit: w[1], pipi: 0 }), { B }); },
  helm(P, w) { const B = P('badan'); tk(P, w[2], .4, .36); B.sp(w[0], 0, .74, 0, .5, .48, .5); B.bx('#16181d', 0, .7, .36, .78, .42, .3); B.sp(w[1], 0, 1.06, .2, .1, .18, .3, .6); B.to(w[1], 0, .44, 0, .44, .08, PI / 2); for (let i = 0; i < 4; i++) P('awan' + i, [0, 1, 0]).sp('~' + w[2], Math.sin(i * 2) * .35, 1.28 + i * .1, Math.cos(i * 2) * .2, .1); return jk(B, { y: .78, f: .5, m: .2, R: .44, T: 1.2, N: [.4, .4], tinggi: 1.4, kulit: '#16181d' }); },
  hp(P, w) { const B = P('badan'); tk(P, w[0], .3, .6); B.bx(w[0], 0, .9, 0, .66, 1.25, .12); B.bx('*#12343a', 0, .92, .05, .58, 1.08, .04); for (let i = 0; i < 4; i++) B.bx(i < 1 ? '*' + w[1] : '#4a5058', .04 + i * .07, 1.32 + i * .02, .08, .045, .06 + i * .04, .01); B.ln('*' + w[2], [0, 1.28, .09], [.28, 1.5, .09], .014); B.to('*' + w[1], 0, .52, .08, .07, .2); return jk(B, { y: 1.06, f: .08, e: .09, s: .13, R: .25, T: 1.52, N: [.5, .28], tinggi: 1.7, kulit: '#12343a' }); },
  bus(P, w) { const B = P('badan'); B.bx(w[0], 0, .8, 0, .9, 1.0, 1.7); B.bx(w[1], 0, .5, 0, .93, .2, 1.72); B.bx('#1f2a36', 0, 1.0, .8, .8, .42, .12); B.bx('#16181d', 0, 1.24, .84, .5, .12, .05); B.bx('*#ffb81f', 0, 1.24, .87, .4, .06, .02); for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) B.bx('#1f2a36', q * .45, 1.0, .5 - i * .38, .03, .3, .28); B.sp('*#fff6c9', q * .32, .46, .86, .08); for (const z of [-.5, .55]) P('roda' + q + z, [q * .4, .2, z]).cy('#1a1b1f', q * .4, .2, z, .2, .16, 0, 0, PI / 2); } return jk(B, { y: 1.0, f: .86, e: .11, s: .2, m: .36, R: .4, T: 1.32, N: [.45, .5], gerak: 'getar', tinggi: 1.4, kulit: w[0], pipi: 0 }); },
  mangkok(P, w) { const B = P('badan'); tk(P, w[1], .46, .4); B.lt(w[0], [[0, .16], [.22, .16], [.24, .24], [.52, .6], [.56, .74], [.5, .72], [0, .6]]); B.cy(w[1], 0, .68, 0, .5, .05); for (let i = 0; i < 9; i++) { const a = i * 2.4; B.sp(i % 3 ? '#7a3a1a' : w[2], Math.sin(a) * .28, .73, Math.cos(a) * .26, .1, .06, .09); } B.to(w[2], 0, .56, 0, .5, .03, PI / 2); B.ln('#aab2ba', [.2, .74, -.1], [.56, 1.14, -.3], .03); for (let i = 0; i < 3; i++) P('awan' + i, [0, .8, 0]).sp('~#ffffff', (i - 1) * .2, .95 + i * .09, 0, .08, .13, .07); return jk(B, { y: .48, f: .42, e: .085, s: .14, m: .16, mf: -.1, R: .4, T: .78, N: [.3, .32], tinggi: 1.2, kulit: w[0] }); },
  sate(P, w) { const B = P('badan'); B.cy(w[2], 0, .95, 0, .035, 1.8); for (let i = 0; i < 4; i++) { B.bx(i % 2 ? w[0] : terang(w[0], .25), 0, .62 + i * .32, 0, .5, .3, .4, 0, i * .25); B.sp(w[1], Math.sin(i * 2) * .18, .74 + i * .32, .17, .07, .03, .04); } return jk(B, { y: 1.3, f: .22, e: .085, s: .12, m: .3, R: .26, T: 1.74, N: [.78, .26], gerak: 'lompat', tinggi: 1.85, kulit: w[0] }); },
  speaker(P, w) { const B = P('badan'); tk(P, w[2], .42, .7); B.bx(w[0], 0, .92, 0, .86, 1.4, .56); for (const [y, r] of [[.6, .3], [1.24, .2]]) { const C = P('roda' + y, [0, y, .28]); B.cy('#4a4f55', 0, y, .27, r * 1.12, .05, PI / 2); C.cy(w[1], 0, y, .29, r, .05, PI / 2); if (y < 1) C.sp('#16181d', 0, y, .3, r * .5, r * .5, .06); } for (const q of [-1, 1]) B.bx(w[2], q * .41, .92, .27, .05, 1.3, .04); return jk(B, { y: 1.24, f: .31, s: .18, e: .1, m: .62, mf: .05, mw: .18, R: .36, T: 1.62, N: [.9, .3], tinggi: 1.7, kulit: w[0], pipi: 0 }); },
  arcade(P, w) { const B = P('badan'); B.bx(w[0], 0, .9, -.05, .9, 1.7, .6); B.bx(w[1], 0, 1.66, .16, .92, .26, .3); B.bx('#16181d', 0, 1.2, .24, .74, .56, .1); B.bx('*#1f5f8f', 0, 1.2, .28, .66, .48, .05); B.bx(w[2], 0, .78, .36, .88, .12, .4); B.ln('#d9dde2', [-.22, .82, .4], [-.22, 1.0, .4], .025); B.sp('*#ff3d3d', -.22, 1.02, .4, .06); for (let i = 0; i < 3; i++) B.sp('*' + [w[1], '#35c17a', '#fff'][i], .08 + i * .12, .86, .42, .04, .025, .04); B.bx('#16181d', 0, .4, .25, .3, .3, .04); for (const q of [-1, 1]) B.bx('*' + w[2], q * .46, .9, .12, .03, 1.5, .06); return jk(B, { y: 1.28, f: .32, e: .09, s: .15, R: .4, T: 1.8, N: [.7, .4], gerak: 'getar', tinggi: 1.9, kulit: '#1f5f8f', pipi: 0 }); },
  ban(P, w) { const B = P('badan', [0, .56, 0]); B.put(geo('tor_.34_2'), w[0], 0, .56, 0, .42, .42, .42); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; B.bx('#3a3e46', Math.sin(a) * .55, .56 + Math.cos(a) * .55, 0, .1, .06, .26, 0, 0, -a); } B.cy(w[1], 0, .56, 0, .31, .12, PI / 2); B.sp(w[2], .4, .9, .1, .1, .05, .1); return jk(B, { y: .62, f: .06, e: .08, s: .12, m: .18, mw: .08, R: .4, T: 1.1, N: [.3, .3], gerak: 'getar', tinggi: 1.15, kulit: w[1] }); },
  nisan(P, w) { const B = P('badan'); B.sp('#6a4a30', 0, .08, .1, .7, .16, .6); B.bx(w[0], 0, .7, 0, .72, .95, .22); B.cy(w[0], 0, 1.16, 0, .36, .22, PI / 2); B.bx(w[1], 0, .46, .11, .44, .05, .02); B.bx(w[1], .03, .36, .11, .34, .05, .02); B.bx('#d7262b', 0, .41, .125, .5, .03, .02, 0, 0, .25); for (let i = 0; i < 7; i++) B.cn(w[2], -.5 + i * .17, .26, .3 + Math.sin(i) * .1, .03, .22); B.sp(w[2], -.28, 1.2, .08, .14, .1, .08); return jk(B, { y: 1.02, f: .12, R: .36, T: 1.5, N: [.6, .35], gerak: 'lompat', tinggi: 1.55, kulit: w[0] }); },
  bunga(P, w) { const B = P('badan'), H = P('kepala', [0, .7, 0]); B.ln('#3f7a3a', [0, .05, 0], [0, .8, 0], .06); for (const q of [-1, 1]) B.sp('#4f9a4a', q * .28, .35, .05, .26, .05, .13, 0, 0, q * .5); B.sp('#6a4a30', 0, .05, 0, .3, .08, .3); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; H.sp(i % 2 ? w[0] : terang(w[0], .35), Math.sin(a) * .4, 1.15 + Math.cos(a) * .4, -.02 - (i % 2) * .04, .2, .24, .07, 0, 0, -a); } for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + .2; H.sp(w[2], Math.sin(a) * .68, 1.15 + Math.cos(a) * .66, -.08, .09); } H.sp(w[1], 0, 1.15, .03, .33, .33, .13); return Object.assign(jk(H, { y: 1.22, f: .14, e: .085, s: .12, R: .38, T: 1.66, N: [.8, .14], L: [.45, .5, .1], gerak: 'goyang', tinggi: 1.85, kulit: w[1] }), { B }); },
};

// ---------- RAKIT ----------
const CETAK = new Map();
// jenis permukaan per bentuk: j = [warna1, warna2, warna3], kr = keriput [dalam, rapat x y z], k = kelenturan sambungan
const BL = [.011, 24, 11, 24], KU = [.006, 20, 20, 20];
const CARA = {
  kunti: { j: [6, 16, 6], rd: .1 }, pocong: { j: [6, 6, 6], rd: .12 }, tuyul: { j: [7, 6, 6] }, kuyang: { j: [7, 16, 14] }, orang: { j: [7, 6, 6] }, vampir: { j: [7, 6, 6] }, buntung: { j: [7, 6, 6] }, duyung: { j: [7, 13, 16] }, tengkorak: { j: [12, 6, 6], rd: .15 }, wowo: { j: [8, 7, 7], kr: [.016, 20, 8, 20], k: .09 },
  api: { rd: 0 }, 'burung-api': { rd: 0 }, babi: { j: [7, 7, 7], kr: KU }, tikus: { j: [8, 7, 7], kr: BL }, kucing: { j: [8, 8, 7], kr: BL }, macan: { j: [8, 8, 7], kr: BL, k: .07 }, anjing: { j: [8, 8, 7], kr: BL }, kuda: { j: [8, 16, 6], kr: [.006, 20, 9, 20] }, rusa: { j: [8, 8, 4], kr: BL }, kodok: { j: [7, 7, 7], kr: [.014, 16, 16, 16] }, kura: { j: [13, 12, 12], kr: [.01, 14, 14, 14] }, buaya: { j: [13, 13, 13], kr: [.016, 15, 15, 15] }, monyet: { j: [8, 7, 7], kr: BL }, burung: { j: [8, 8, 7], kr: BL }, kelelawar: { j: [8, 7, 7], kr: BL }, serangga: { j: [14, 14, 14], k: .035 }, ikan: { j: [13, 13, 7], kr: [.005, 16, 16, 16] }, kepiting: { j: [14, 7, 7], kr: [.014, 14, 14, 14] }, ular: { j: [13, 13, 14], k: .05 }, naga: { j: [13, 13, 4], k: .05, kr: [.01, 18, 18, 18] }, gurita: { j: [7, 7, 7], kr: [.01, 15, 15, 15] }, uburubur: { j: [14, 14, 14], rd: .1 }, pohon: { j: [12, 9, 14], kr: [.03, 12, 4, 12], k: .09 }, payung: { j: [6, 6, 4], lp: { n: 8, am: .05 } }, gundul: { j: [7, 16, 16], kr: [.01, 15, 15, 15] }, asap: { rd: .1 }, cair: { j: [14, 14, 14], lp: { n: 5, am: .1 } }, batu: { j: [12, 12, 12], kr: [.02, 9, 9, 9], k: .05 }, karung: { j: [6, 7, 4], lp: { n: 7, am: .08 } }, tangan: { j: [7, 14, 6], kr: KU, k: .045 }, ondel: { j: [6, 14, 6], lp: { n: 10, am: .07 } }, jelang: { j: [6, 6, 6], lp: { n: 7, am: .16, koyak: .1 } }, barong: { j: [14, 8, 14], kr: [.02, 18, 8, 18], k: .07 }, 'botol-raja': { j: [14, 14, 6], rd: .1 },
};
function cetakDemit(id) {
  const kunci = RINCI === 1 ? id : 'k' + id; if (CETAK.has(kunci)) return CETAK.get(kunci);
  const d0 = DEMIT[id], bn = d0.arch === 'benda', C0 = CARA[d0.arch] || {}, d = Object.assign({}, d0, { w: d0.w.map(c => redam(c, bn ? .1 : C0.rd === undefined ? .26 : C0.rd)) }), pt = {}; (C0.j || []).forEach((j, i) => { if (pt[d.w[i]] === undefined) pt[d.w[i]] = j; }); Bld.PETA = pt; Bld.ORG = !bn; Bld.JN = bn ? 0 : (C0.j || [7])[0]; Bld.SEL = C0.sel || .026; Bld.K = C0.k === undefined ? .06 : C0.k; Bld.KER = C0.kr || null; Bld.LIPAT = C0.lp || null;
  const parts = [], P = (n, p) => { let b = parts.find(q => q.n === n); if (!b) { b = new Bld(n, p); parts.push(b); } return b; };
  const A = BENTUK[d.arch](P, d.w, d.varian); A.AR = P.tr; A.P2 = P;
  if (A.pu === undefined && A.T === undefined) A.T = A.y + A.R;
  muka(A, d.mata, d.mulut); parts.forEach(b => { b.org = false; }); Bld.ORG = false; d.ak.forEach(a => pakai(A, a, d.w));
  const g = new THREE.Group(); parts.forEach(b => g.add(b.mesh())); g.scale.setScalar(d.uk); Bld.PETA = Bld.KER = Bld.LIPAT = null; Bld.JN = 0;
  const bx = new THREE.Box3().setFromObject(g); A.foto = Math.max(A.tinggi * d.uk * 1.1, bx.max.y * 1.04, (bx.max.x - bx.min.x) * .95); const r = { g, A }; CETAK.set(kunci, r); if (CETAK.size > 48) { const [k, x] = CETAK.entries().next().value; x.g.traverse(q => q.isMesh && q.geometry.dispose()); CETAK.delete(k); } return r;
}
function buatDemit(id) {
  const { g, A } = cetakDemit(id), m = new THREE.Group(), c = g.clone(); m.add(c);
  const bag = {}, wj = []; c.children.forEach(q => { bag[q.name] = q; q.userData.p0 = q.position.clone(); }); c.traverse(q => { if (q.isMesh && q.userData.mor) wj.push(q); });
  m.userData = { id, bag, wj, isi: c, gerak: A.gerak, tinggi: A.tinggi * DEMIT[id].uk, foto: A.foto, f: Math.random() * 9, uk: DEMIT[id].uk }; return m;
}
const kedipan = T => { const x = (T * .27) % 1, y = (T * .27 * .37) % 1; return x < .045 ? Math.sin(x / .045 * PI) : y > .5 && y < .512 ? Math.sin((y - .5) / .012 * PI) : 0; };
function gerakDemit(m, t, jalan) {
  for (const q of m.userData.wj) { const w = q.morphTargetInfluences, M = m.userData.manual, r = m.userData.ngamuk || 0; if (M) BENTUK_MUKA.forEach((n, i) => { w[i] = M[n] || 0; }); else { w[0] = kedipan(t + m.userData.f); w[2] += ((jalan ? .8 : r) - w[2]) * .15; } }
  const u = m.userData, b = u.bag, c = u.isi, T = t + u.f, s = Math.sin, k = jalan ? 9 : 2.4; c.position.y = 0; c.rotation.set(0, 0, 0); c.scale.setScalar(u.uk);
  if (u.gerak === 'melayang') { c.position.y = (.28 + s(T * 2) * .1) * u.uk; c.rotation.x = jalan ? .14 : 0; c.rotation.z = s(T * 1.3) * .05; }
  else if (u.gerak === 'lompat') { const q = Math.abs(s(T * (jalan ? 6 : 2.6))), h = jalan ? .45 : .16; c.position.y = q * h * u.uk; const e = 1 + (q - .5) * .12; c.scale.set(u.uk * (2 - e), u.uk * e, u.uk * (2 - e)); }
  else if (u.gerak === 'guling') { if (jalan) b.badan.rotation.x = T * 6; else { b.badan.rotation.x = s(T * 1.6) * .14; b.badan.rotation.z = s(T * 1.1) * .2; } }
  else if (u.gerak === 'goyang') { c.rotation.z = s(T * (jalan ? 7 : 2)) * (jalan ? .12 : .05); c.position.y = jalan ? Math.abs(s(T * 7)) * .1 : 0; }
  else if (u.gerak === 'ayun') { c.position.y = .22 * u.uk; c.rotation.z = s(T * 2.2) * .16; }
  else if (u.gerak === 'getar') { c.position.y = Math.abs(s(T * (jalan ? 14 : 5))) * .04; c.rotation.z = s(T * (jalan ? 17 : 6)) * .022; }
  else if (u.gerak === 'hinggap') { c.position.y = jalan ? .5 + s(T * 5) * .12 : Math.max(0, s(T * 3)) * .05; }
  else c.position.y = jalan ? Math.abs(s(T * 9)) * .07 : s(T * 2.4) * .012;
  for (const n in b) {
    const q = b[n];
    if (n === 'tanganL' || n === 'tanganR') q.rotation.x = s(T * k + (n === 'tanganL' ? PI : 0)) * (jalan ? .5 : .12);
    else if (n.startsWith('kaki')) q.rotation.x = jalan ? s(T * 9 + (n[4] === 'L' ? 0 : PI)) * .7 : 0;
    else if (n === 'kepala') { q.rotation.z = s(T * 1.5) * .05; q.rotation.y = s(T * .8) * .12; }
    else if (n.startsWith('sayap')) q.rotation.z = (n === 'sayapR' ? 1 : -1) * (s(T * (jalan ? 12 : 6)) * .4);
    else if (n.startsWith('ekor')) { q.rotation.z = s(T * 2.4 + (+n[4] || 0) * .9) * .18; q.rotation.x = s(T * 1.9 + (+n[4] || 0)) * .12; }
    else if (n.startsWith('lidah')) { const z = 1 + s(T * 9 + (+n[5] || 0) * 2) * .16; q.scale.set(1, z, 1); }
    else if (n.startsWith('percik')) { q.rotation.y = T * 1.6 + (+n[6] || 0) * 2; q.position.y = q.userData.p0.y + s(T * 3 + (+n[6] || 0)) * .12; }
    else if (n.startsWith('awan')) q.position.y = q.userData.p0.y + s(T * 1.7 + (+n[4] || 0) * 1.3) * .07;
    else if (n.startsWith('roda')) { if (u.gerak === 'getar' && DEMIT[u.id].varian === 'bianglala') q.rotation.z = T * .8; else if (DEMIT[u.id].varian === 'speaker') q.scale.setScalar(1 + Math.max(0, s(T * 9)) * .07); else if (DEMIT[u.id].varian === 'kaset') q.rotation.z = T * 3; else q.rotation.x = jalan ? T * 9 : 0; }
    else if (n === 'daun') q.rotation.z = s(T * 1.2) * .05;
  }
}

// ---------- KENDI ----------
function buatKendi(jenis) {
  const [c, d] = BARANG[jenis].w.map(q => redam(q, .15)), g = new THREE.Group(), B = new Bld('kendi'), T = new Bld('tutup', [0, .74, 0]); B.jp = jenis === 'kendi' ? J.plester : J.licin; T.jp = J.kain;
  B.lt(c, [[0, 0], [.18, .01], [.36, .2], [.38, .36], [.22, .54], [.13, .6], [.14, .7], [.19, .75], [.12, .74], [0, .6]]); B.sp('#120c0a', 0, .72, 0, .13, .03, .13);
  B.to(d, 0, .36, 0, .375, .06, PI / 2); B.to(d, 0, .55, 0, .21, .1, PI / 2); B.ln(c, [.3, .38, 0], [.52, .62, 0], .07, .6); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; B.sp(d, Math.sin(a) * .345, .22, Math.cos(a) * .345, .035); }
  T.sp('#d7262b', 0, .76, 0, .22, .09, .22); T.to('#f4efe2', 0, .68, 0, .17, .16, PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; T.sp('#d7262b', Math.sin(a) * .2, .66, Math.cos(a) * .2, .06, .09, .06); }
  const b = B.mesh(), t = T.mesh(); g.add(b, t); g.userData = { tutup: t }; return g;
}
