// Mesin realis: tekstur + normal map dibikin di browser, bentuk organik dipahat dari medan jarak (SDF),
// langit, kaca gedung berisi ruangan, genangan yang mantul, dan lensa kamera. Tanpa file gambar.

const HP = Math.min(screen.width, screen.height) < 620 || /Android|iPhone|iPad/i.test(navigator.userAgent);
// jenis permukaan (nomor lapis di tekstur susun)
const J = { polos: 0, aspal: 1, paving: 2, plester: 3, kayu: 4, logam: 5, kain: 6, kulit: 7, bulu: 8, semak: 9, rumput: 10, genteng: 11, batu: 12, sisik: 13, licin: 14, pasir: 15, rambut: 16, seng: 17, awan: 18 };
const SKALA = [.8, .52, .6, .25, .6, .7, 3.4, 4.2, 2.2, 1, .36, .42, .8, 2.4, 1, .33, 3.6, .5, .1];

// ---------- TEKSTUR SUSUN ----------
const TEX = { value: null };
function bikinTekstur() {
  const S = HP ? 256 : 512, M = S - 1, n2 = S * S, hs = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const ns = (nx, ny, s) => { const o = new Float32Array(n2); for (let y = 0; y < S; y++) { const v = y / S * ny, j = Math.floor(v), b = v - j, B = b * b * (3 - 2 * b); for (let x = 0; x < S; x++) { const u = x / S * nx, i = Math.floor(u), a = u - i, A = a * a * (3 - 2 * a), i1 = (i + 1) % nx, j1 = (j + 1) % ny; o[y * S + x] = (hs(i, j, s) * (1 - A) + hs(i1, j, s) * A) * (1 - B) + (hs(i, j1, s) * (1 - A) + hs(i1, j1, s) * A) * B; } } return o; };
  const wl = (n, s) => { const o = new Float32Array(n2), q = new Float32Array(n2), id = new Float32Array(n2); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * n, v = y / S * n, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, c = 0; for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { const I = (i + di + n) % n, K = (j + dj + n) % n, X = i + di + hs(I, K, s) - u, Y = j + dj + hs(I, K, s + 7) - v, d = Math.sqrt(X * X + Y * Y); if (d < a) { b = a; a = d; c = hs(I, K, s + 3); } else if (d < b) b = d; } const k = y * S + x; o[k] = a; q[k] = b - a; id[k] = c; } return { a: o, e: q, i: id }; };
  const T4 = ns(4, 4, 1), T8 = ns(8, 8, 2), T16 = ns(16, 16, 3), T32 = ns(32, 32, 4), T64 = ns(64, 64, 5), T128 = ns(128, 128, 6), W7 = wl(7, 11), W24 = wl(24, 12), W56 = wl(56, 13), SB = ns(110, 9, 21), SR = ns(150, 5, 22), SK = ns(5, 90, 23), SV = ns(40, 3, 24);
  const c01 = v => v < 0 ? 0 : v > 1 ? 1 : v, sm = (a, b, v) => { v = c01((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const F = { // [tinggi, kecerahan (.5 = netral), kasar], kekuatan normal
    0: [2, k => [T64[k] * .5 + T128[k] * .5, .47 + T32[k] * .06, .55 + T32[k] * .1]],
    1: [5, k => { const r = sm(.045, 0, W7.e[k] + (T32[k] - .5) * .05) * sm(.42, .6, T8[k]), g = 1 - W56.a[k]; return [g * .5 + T128[k] * .3 - r * .9, .36 + g * .1 + T128[k] * .12 + T8[k] * .1 - r * .24, .93 - g * .12]; }],
    2: [4, (k, u, v) => { const R = 8, r = Math.floor(v * R), a = u * 5 + (r % 2) * .5, fx = a % 1, fy = (v * R) % 1, g = Math.min(sm(0, .05, Math.min(fx, 1 - fx)), sm(0, .09, Math.min(fy, 1 - fy))), id = hs(Math.floor(a) % 5, r, 41); return [g * .8 + T128[k] * .2, .3 * (1 - g) * .6 + g * (.38 + id * .16 + T64[k] * .08) + T8[k] * .05, .82 + T32[k] * .1]; }],
    3: [2, k => { const st = sm(.5, .8, SV[k]) * sm(.35, .7, T8[k]); return [T64[k] * .4 + T128[k] * .5 - sm(.02, 0, W7.e[k]) * .4 * sm(.6, .75, T8[k]), .47 + T16[k] * .09 - st * .12, .86]; }],
    4: [3, (k, u, v) => { const p = u * 4, f = p % 1, g = sm(0, .03, Math.min(f, 1 - f)), w = SB[k]; return [g * .6 + w * .4, (.36 + hs(Math.floor(p), 3, 5) * .1 + w * .2) * (.5 + g * .5), .72]; }],
    5: [1.2, k => { const kr = sm(.62, .8, T8[k] * .7 + T64[k] * .3); return [SK[k] * .5 + kr * T128[k] * .7, .47 + SK[k] * .07 - kr * .14, .34 + SK[k] * .12 + kr * .4]; }],
    6: [3, (k, u, v) => { const a = Math.sin(u * 64 * 2 * Math.PI), b = Math.sin(v * 64 * 2 * Math.PI); return [(a * b > 0 ? Math.abs(a) : Math.abs(b)) * .35 + T16[k] * 1.1 + T8[k] * 1.4, .44 + T16[k] * .1 + (a * b) * .02, .9]; }],
    7: [2.2, k => [(.5 - sm(.22, 0, W56.a[k]) * .28) + T64[k] * .25 - sm(.08, 0, W24.e[k]) * .1, .46 + T16[k] * .07 + T64[k] * .03, .44 + T32[k] * .12]],
    8: [6, k => [SB[k] * .8 + T16[k] * .4, .24 + SB[k] * .46 + T16[k] * .08, .88]],
    9: [6, k => [1 - W24.a[k], .3 + W24.i[k] * .3 + (1 - W24.a[k]) * .1, .7]],
    10: [6, k => { const r = SB[k] * .5 + T128[k] * .5, t = sm(.5, .66, T8[k] * .6 + T32[k] * .4); return [r * (1 - t * .5), .28 + r * .36 - t * .06, .95]; }],
    11: [5, (k, u, v) => { const r = v * 8, fy = r % 1, a = u * 10 + (Math.floor(r) % 2) * .5, fx = a % 1, id = hs(Math.floor(a) % 10, Math.floor(r), 51), h = Math.sin(fx * Math.PI) * .6 + (1 - fy) * .5; return [h, (.34 + id * .16 + T32[k] * .08) * (.55 + .45 * sm(0, .14, fy) * sm(0, .1, Math.min(fx, 1 - fx))), .78]; }],
    12: [7, k => { const e = sm(.16, 0, W7.e[k] + (T32[k] - .5) * .2); return [T16[k] * .6 + T64[k] * .35 - e * .5 + SB[k] * .2, .42 + T16[k] * .14 - e * .16 + T64[k] * .05, .88]; }],
    13: [6, k => [1 - W24.a[k] * 1.2, .34 + (1 - W24.a[k]) * .14 + W24.i[k] * .07 - sm(.1, 0, W24.e[k]) * .14, .38]],
    14: [.25, k => [T16[k], .495 + T32[k] * .01, .1]],
    15: [4, k => [Math.sin((T8[k] * 3 + k / S / S * 16) * Math.PI * 2) * .12 + T128[k] * .5 + T16[k] * .5, .44 + T128[k] * .1 + T16[k] * .05, .96]],
    16: [7, k => [SR[k] * .8 + SB[k] * .3, .2 + SR[k] * .5 + SB[k] * .1, .42]],
    17: [5, (k, u, v) => [Math.abs(Math.sin(v * 16 * Math.PI)) * .8, .4 + Math.abs(Math.sin(v * 16 * Math.PI)) * .1 + T16[k] * .05, .5 + T16[k] * .15]],
    18: [1, k => { const f = T4[k] * .5 + T8[k] * .27 + T16[k] * .14 + T32[k] * .09; return [f, c01((f - .5) * 1.7 + .5), T8[k]]; }],
  };
  const L = 19, D = new Uint8Array(n2 * 4 * L), H = new Float32Array(n2);
  for (let l = 0; l < L; l++) {
    const [pw, f] = F[l], o = l * n2 * 4, k2 = pw * S / 512;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, r = f(k, x / S, y / S); H[k] = r[0]; D[o + k * 4 + 2] = c01(r[1]) * 255; D[o + k * 4 + 3] = c01(r[2]) * 255; }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, dx = (H[y * S + ((x - 1) & M)] - H[y * S + ((x + 1) & M)]) * k2, dy = (H[((y - 1) & M) * S + x] - H[((y + 1) & M) * S + x]) * k2, q = 1 / Math.sqrt(dx * dx + dy * dy + 1); D[o + k * 4] = (dx * q * .5 + .5) * 255; D[o + k * 4 + 1] = (dy * q * .5 + .5) * 255; }
  }
  const t = new THREE.DataTexture2DArray(D, S, S, L); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = HP ? 2 : 8; t.needsUpdate = true; TEX.value = t;
}
bikinTekstur();

// ---------- BAHAN ----------
const UNI = { uBasah: { value: .85 }, uMalam: { value: 0 }, uWaktu: { value: 0 }, uCermin: { value: null }, uCM: { value: new THREE.Matrix4() }, uCk: { value: 0 }, uLihat: { value: 0 }, uRim: { value: new THREE.Color(0, 0, 0) } };
const GLSL_SK = `const float SK[19]=float[19](${SKALA.map(v => v.toFixed(3)).join(',')});`;
function bahan(m, o) { // o.dunia: koordinat dunia (gedung, jalan); selain itu nempel di badan modelnya
  o = o || {}; m.customProgramCacheKey = () => 'jd' + (o.dunia ? 1 : 0) + (HP ? 'h' : 'l');
  m.onBeforeCompile = s => {
    s.uniforms.uA = TEX; Object.assign(s.uniforms, UNI);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float jn; flat varying float vJ; varying vec3 vOp; varying vec3 vOn; varying vec3 vWq; varying vec3 vBw; vec3 pelangi(float i){return .5+.5*cos(6.2832*(i*.381+vec3(0.,.33,.67)));}')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvJ=jn; vWq=(modelMatrix*vec4(position,1.)).xyz; vBw=vec3(.4);
#ifdef USE_SKINNING
vBw=pelangi(skinIndex.x)*skinWeight.x+pelangi(skinIndex.y)*skinWeight.y+pelangi(skinIndex.z)*skinWeight.z+pelangi(skinIndex.w)*skinWeight.w;
#endif
${o.dunia ? 'vOp=vWq; vOn=mat3(modelMatrix)*normal;' : 'vOp=position; vOn=normal;'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray; uniform sampler2DArray uA; flat varying float vJ; varying vec3 vOp; varying vec3 vOn; varying vec3 vWq; ${o.dunia ? '' : 'uniform mat3 normalMatrix;'}
uniform float uBasah; uniform sampler2D uCermin; uniform mat4 uCM; uniform float uCk; uniform float uLihat; uniform vec3 uRim; varying vec3 vBw; ${GLSL_SK}
vec4 dA; vec3 dN; float gen=0.;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 nn=normalize(vOn), n=abs(nn), p=vOp*SK[int(vJ+.5)];
${o.dunia ? `vec3 px=dFdx(p), py=dFdy(p);
if(n.y>=n.x&&n.y>=n.z){ dA=textureGrad(uA,vec3(p.xz,vJ),px.xz,py.xz); vec2 q=dA.xy*2.-1.; dN=vec3(q.x,0.,q.y); }
else if(n.x>n.z){ dA=textureGrad(uA,vec3(p.zy,vJ),px.zy,py.zy); vec2 q=dA.xy*2.-1.; dN=vec3(0.,q.y,q.x); }
else { dA=textureGrad(uA,vec3(p.xy,vJ),px.xy,py.xy); vec2 q=dA.xy*2.-1.; dN=vec3(q.x,q.y,0.); }
float mk=texture(uA,vec3(vOp.xz*.017+vec2(vOp.y*.013),18.)).b; diffuseColor.rgb*=dA.b*2.*(.74+.52*mk);
if(n.y<.5) diffuseColor.rgb*=mix(.58,1.,smoothstep(0.,1.5,vOp.y));
if(nn.y>.9&&vOp.y<.3&&vJ>.5&&vJ<3.5){ float g=texture(uA,vec3(vOp.xz*.031,18.)).b, lk=vJ<1.5?.0:.07; gen=smoothstep(.57+lk,.66+lk,g+(dA.b-.45)*.25)*uBasah; float lmb=smoothstep(.36,.6,g)*uBasah; diffuseColor.rgb*=mix(1.,.5,max(gen,lmb*.8)); dA.a=mix(mix(dA.a,dA.a*.5,lmb),.035,gen); dN*=(1.-gen)*(vJ<1.5?.45:.8); }` : `
vec3 w=pow(n,vec3(4.)); w/=w.x+w.y+w.z; vec4 a=texture(uA,vec3(p.zy,vJ)), b=texture(uA,vec3(p.xz,vJ)), c=texture(uA,vec3(p.xy,vJ)); dA=a*w.x+b*w.y+c*w.z;
vec2 x=a.xy*2.-1., y=b.xy*2.-1., z=c.xy*2.-1.; dN=vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z.xy,0.)*w.z; diffuseColor.rgb*=dA.b*2.;`} }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(dA.a,.03,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=(vJ>4.5&&vJ<5.5)?.45:0.;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n normal=normalize(normal+${o.dunia ? '(viewMatrix*vec4(dN,0.)).xyz' : 'normalMatrix*dN'}*${o.dunia ? '1.' : '.85'});`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
${o.dunia ? `if(gen>.01&&uCk>.5){ vec4 q=uCM*vec4(vWq+vec3(dA.x-.5,0.,dA.y-.5)*.03,1.); vec3 r=min(texture2D(uCermin,q.xy/q.w).rgb,vec3(3.)); float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.); float fr=.07+.93*pow(1.-nv,4.); totalEmissiveRadiance+=r*fr*gen; roughnessFactor=mix(roughnessFactor,.55,gen); }` : `
if(vJ>6.5&&vJ<7.5){ float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.); totalEmissiveRadiance+=diffuseColor.rgb*vec3(.5,.16,.1)*pow(1.-nv,2.5)*.22; }
if(vJ>7.5&&vJ<8.5){ float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.); totalEmissiveRadiance+=diffuseColor.rgb*pow(1.-nv,2.)*.35; }
{ float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.); totalEmissiveRadiance+=(diffuseColor.rgb*.75+.04)*uRim*pow(1.-nv,2.6)*smoothstep(-.3,.7,normal.y+normal.x*.5); }`}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
${o.dunia ? '' : `if(uLihat>.5){ vec3 k=vec3(.5), n=abs(normalize(vOn)); float sh=.55+.45*clamp(dot(normalize(vNormal),normalize(vec3(.4,.6,.8))),0.,1.);
if(uLihat<1.5) k=vBw*sh;
else if(uLihat<2.5){ vec2 t=(n.y>=n.x&&n.y>=n.z)?vOp.xz:(n.x>n.z?vOp.zy:vOp.xy); t*=22.; vec2 c=floor(t), f=abs(fract(t)-.5); float q=mod(c.x+c.y,2.); k=mix(.35,1.,q)*(.35+.65*vec3(fract(c.x*.125),fract(c.y*.125),1.-fract(c.x*.125))); k=mix(k,vec3(1.),step(.47,max(f.x,f.y))*.7); k*=sh; }
else if(uLihat<3.5) k=normalize(vec3((dA.xy*2.-1.)*1.6,1.))*.5+.5;
else k=vec3(roughnessFactor);
gl_FragColor=vec4(pow(k,vec3(2.2))*1.15,1.); }`}`);
  };
  return m;
}
function pijar(m) { // yang nyala: inti terang, pinggir adem, ada gejolak
  m.customProgramCacheKey = () => 'jdg'; m.onBeforeCompile = s => {
    s.uniforms.uWaktu = UNI.uWaktu; s.uniforms.uA = TEX;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGn; varying vec3 vGp; varying vec3 vGo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGn=normalMatrix*normal; vGp=(modelViewMatrix*vec4(position,1.)).xyz; vGo=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray uA; uniform float uWaktu; varying vec3 vGn; varying vec3 vGp; varying vec3 vGo;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float nv=abs(dot(normalize(vGn),normalize(vGp))); float g=texture(uA,vec3(vGo.xy*.45+vec2(vGo.z*.3,-uWaktu*.22),18.)).b; diffuseColor.rgb=mix(diffuseColor.rgb*.55,diffuseColor.rgb*1.5+vec3(.22),pow(nv,1.6)*(.55+.7*g))*1.5; }');
  }; return m;
}

// ---------- PAHAT (SDF) ----------
const _hs3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 91283); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function derau3(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const L = (p, q, t) => p + (q - p) * t; return L(L(L(_hs3(i, j, k), _hs3(i + 1, j, k), a), L(_hs3(i, j + 1, k), _hs3(i + 1, j + 1, k), a), b), L(L(_hs3(i, j, k + 1), _hs3(i + 1, j, k + 1), a), L(_hs3(i, j + 1, k + 1), _hs3(i + 1, j + 1, k + 1), a), b), c) * 2 - 1; }

let RINCI = 1; // makin besar makin kasar: dipakai buat yang jauh
const kasarin = (k, f) => { const a = RINCI; RINCI = k; try { return f(); } finally { RINCI = a; } };
class Lapis { // satu lapis pahatan: gumpalan yang nyatu, dengan warna, jenis, dan tulang
  constructor(o) { o = o || {}; this.sel = (o.sel || .026) * (HP ? 1.3 : 1.08) * RINCI; this.k = o.k === undefined ? .05 : o.k; this.p = []; this.neg = []; this.cats = []; this.potong = o.potong || null; this.jn = o.jn || 0; this.tl = 0; this.keriput = o.keriput || null; this.peta = o.peta || null; this.w0 = null; }
  _q(c, o) { if (this.w0 === null) this.w0 = c; o.c = c; o.jn = this.peta && this.peta[c] !== undefined ? this.peta[c] : this.jn; o.tl = this.tl; o.k = c === this.w0 ? this.k : this.k * .4; this.p.push(o); return this; }
  _el(x, y, z, a, b, d, rx, ry, rz) { const o = { t: 0, x, y, z, a, b, d, m: null, R: Math.max(a, b, d) }; if (rx || ry || rz) { const e = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)).elements; o.m = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]]; } return o; }
  _gr(a, b, r1, r2) { const X = b[0] - a[0], Y = b[1] - a[1], Z = b[2] - a[2]; return { t: 1, x: a[0], y: a[1], z: a[2], X, Y, Z, l: X * X + Y * Y + Z * Z || 1e-9, r1, r2 }; }
  sp(c, x, y, z, a, b, d, rx, ry, rz) { b = b === undefined ? a : b; d = d === undefined ? a : d; return this._q(c, this._el(x, y, z, a, b, d, rx, ry, rz)); }
  ln(c, a, b, r, t) { return this._q(c, this._gr(a, b, r, r * (t === undefined ? 1 : t))); }
  uk(x, y, z, a, b, d, k, rx, ry, rz) { const o = this._el(x, y, z, a, b === undefined ? a : b, d === undefined ? a : d, rx, ry, rz); o.k = k || .02; this.neg.push(o); return this; }
  cat(c, x, y, z, r, q) { this.cats.push([kol(c), x, y, z, r, q === undefined ? .7 : q]); return this; }
  static jr(p, x, y, z) {
    if (p.t) { const a = x - p.x, b = y - p.y, c = z - p.z; let h = (a * p.X + b * p.Y + c * p.Z) / p.l; h = h < 0 ? 0 : h > 1 ? 1 : h; const u = a - p.X * h, v = b - p.Y * h, w = c - p.Z * h; return Math.sqrt(u * u + v * v + w * w) - p.r1 - (p.r2 - p.r1) * h; }
    let a = x - p.x, b = y - p.y, c = z - p.z; const m = p.m; if (m) { const u = a * m[0] + b * m[1] + c * m[2], v = a * m[3] + b * m[4] + c * m[5], w = a * m[6] + b * m[7] + c * m[8]; a = u; b = v; c = w; }
    a /= p.a; b /= p.b; c /= p.d; const k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-3) return -Math.min(p.a, p.b, p.d); a /= p.a; b /= p.b; c /= p.d; return k0 * (k0 - 1) / Math.sqrt(a * a + b * b + c * c);
  }
  d(x, y, z) {
    let d = 9; const P = this.p, N = this.neg; for (let i = 0; i < P.length; i++) { const p = P[i], e = Lapis.jr(p, x, y, z), k = p.k, h = k - Math.abs(d - e); if (e < d) d = e; if (h > 0) d -= h * h / k * .25; }
    for (let i = 0; i < N.length; i++) { const p = N[i], e = -Lapis.jr(p, x, y, z), k = p.k, h = k - Math.abs(d - e); if (e > d) d = e; if (h > 0) d += h * h / k * .25; }
    if (this.potong) { const e = this.potong(x, y, z); if (e > d) d = e; } return d;
  }
  geo() { // jadi jaring segitiga (surface nets)
    if (!this.p.length) return null; const s = this.sel, lo = [9, 9, 9], hi = [-9, -9, -9], ad = (x, y, z, r) => { const q = [x, y, z]; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i] - r); hi[i] = Math.max(hi[i], q[i] + r); } };
    for (const p of this.p) if (p.t) { ad(p.x, p.y, p.z, p.r1 + .01); ad(p.x + p.X, p.y + p.Y, p.z + p.Z, p.r2 + .01); } else if (p.m) ad(p.x, p.y, p.z, p.R + .01); else { ad(p.x - p.a, p.y - p.b, p.z - p.d, .01); ad(p.x + p.a, p.y + p.b, p.z + p.d, .01); }
    const nx = Math.ceil((hi[0] - lo[0]) / s) + 3, ny = Math.ceil((hi[1] - lo[1]) / s) + 3, nz = Math.ceil((hi[2] - lo[2]) / s) + 3, ox = lo[0] - s, oy = lo[1] - s, oz = lo[2] - s, V = new Float32Array(nx * ny * nz), B = 4, rb = s * B * .5 * 1.733 * 1.5 + this.k * .3;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const c = this.d(ox + (i + 1.5) * s, oy + (j + 1.5) * s, oz + (k + 1.5) * s), far = Math.abs(c) > rb, K = Math.min(nz, k + B), Q = Math.min(ny, j + B), I = Math.min(nx, i + B);
      for (let z = k; z < K; z++) for (let y = j; y < Q; y++) for (let x = i; x < I; x++) V[(z * ny + y) * nx + x] = far ? c : this.d(ox + x * s, oy + y * s, oz + z * s);
    }
    const id = new Int32Array(nx * ny * nz).fill(-1), P = [], sx = 1, sy = nx, sz = nx * ny, E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const o = (z * ny + y) * nx + x; let m = 0; for (let q = 0; q < 8; q++) { v[q] = V[o + (q & 1) + (q >> 1 & 1) * sy + (q >> 2) * sz]; if (v[q] < 0) m++; } if (m === 0 || m === 8) continue;
      let a = 0, b = 0, c = 0, n = 0; for (const [p, q] of E) if ((v[p] < 0) !== (v[q] < 0)) { const t = v[p] / (v[p] - v[q]); a += (p & 1) + ((q & 1) - (p & 1)) * t; b += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; c += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++; }
      id[o] = P.length / 3; P.push(ox + (x + a / n) * s, oy + (y + b / n) * s, oz + (z + c / n) * s);
    }
    const I = []; for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const o = (z * ny + y) * nx + x, a = V[o] < 0; for (const [d, u, w] of [[sx, sy, sz], [sy, sz, sx], [sz, sx, sy]]) { if (a === V[o + d] < 0) continue; const A = id[o], Bq = id[o - u], C = id[o - u - w], D = id[o - w]; if (A < 0 || Bq < 0 || C < 0 || D < 0) continue; a ? I.push(A, Bq, C, A, C, D) : I.push(A, C, Bq, A, D, C); } }
    const n = P.length / 3, N = new Float32Array(n * 3), e = s * .6, sh = new Float32Array(n), k1 = new Uint16Array(n), k2 = new Uint16Array(n), kt = new Float32Array(n), jn = new Float32Array(n), nama = [], nm = c => { let i = nama.indexOf(c); if (i < 0) { i = nama.length; nama.push(c); } return i; }, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), ct = new Float32Array(n * 3).fill(1), KR = this.keriput;
    for (let i = 0; i < n; i++) {
      let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a, b, c, l; const g = () => { a = this.d(x + e, y, z) - this.d(x - e, y, z); b = this.d(x, y + e, z) - this.d(x, y - e, z); c = this.d(x, y, z + e) - this.d(x, y, z - e); l = Math.sqrt(a * a + b * b + c * c) || 1; a /= l; b /= l; c /= l; }; g();
      const d0 = this.d(x, y, z), dd = Math.max(-s, Math.min(s, d0)); x -= a * dd; y -= b * dd; z -= c * dd;
      const o1 = this.d(x + a * .03, y + b * .03, z + c * .03) / .03, o2 = this.d(x + a * .09, y + b * .09, z + c * .09) / .09; sh[i] = Math.max(.34, Math.min(1, .36 + .3 * Math.max(0, o1) + .36 * Math.max(0, o2)));
      let m1 = 9, m2 = 9, p1 = this.p[0], p2 = null; const bn = {}; let tot = 0; for (const p of this.p) { const q = Lapis.jr(p, x, y, z); if (q < m1) { if (p.c !== p1.c) { m2 = m1; p2 = p1; } m1 = q; p1 = p; } else if (q < m2 && p.c !== p1.c) { m2 = q; p2 = p; } }
      for (const p of this.p) { const q = Lapis.jr(p, x, y, z) - m1, w = Math.exp(-q / .016); if (w > .02) { bn[p.tl] = (bn[p.tl] || 0) + w; } }
      const ur = Object.entries(bn).sort((u, w) => w[1] - u[1]).slice(0, 4); ur.forEach(u => tot += u[1]); ur.forEach((u, q) => { si[i * 4 + q] = +u[0]; sw[i * 4 + q] = u[1] / tot; });
      k1[i] = nm(p1.c); k2[i] = nm((p2 || p1).c); kt[i] = p2 ? Math.max(0, .5 - (m2 - m1) / (s * 1.1)) : 0; jn[i] = p1.jn;
      if (KR) { const [am, fx, fy, fz] = KR, q = (X, Y, Z) => derau3(X * fx, Y * fy, Z * fz) + .5 * derau3(X * fx * 2.1, Y * fy * 2.1, Z * fz * 2.1), h = q(x, y, z), u = .006, gx = (q(x + u, y, z) - h) / u * am, gy = (q(x, y + u, z) - h) / u * am, gz = (q(x, y, z + u) - h) / u * am, t = gx * a + gy * b + gz * c; x += a * h * am; y += b * h * am; z += c * h * am; a -= gx - t * a; b -= gy - t * b; c -= gz - t * c; l = Math.sqrt(a * a + b * b + c * c); a /= l; b /= l; c /= l; sh[i] *= 1 + h * .12; }
      for (const [co, X, Y, Z, r, q] of this.cats) { const u = Math.sqrt((x - X) ** 2 + (y - Y) ** 2 + (z - Z) ** 2) / r; if (u < 1) { const w = (1 - u * u) * q; ct[i * 3] *= 1 - w + w * co.r; ct[i * 3 + 1] *= 1 - w + w * co.g; ct[i * 3 + 2] *= 1 - w + w * co.b; } }
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; N[i * 3] = a; N[i * 3 + 1] = b; N[i * 3 + 2] = c;
    }
    const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('jn', new THREE.BufferAttribute(jn, 1)); r.setIndex(I); r.userData = { sh, k1, k2, kt, ct, nama, si, sw }; return r;
  }
}
function warnai(g, peta) { // isi warna per titik; peta: {'@baju': '#...'} buat yang warnanya gonta-ganti
  const { sh, k1, k2, kt, ct, nama } = g.userData, n = sh.length, C = new Float32Array(n * 3), K = nama.map(c => kol((peta && peta[c]) || (c[0] === '@' ? '#888888' : c)));
  for (let i = 0; i < n; i++) { const a = K[k1[i]], b = K[k2[i]], t = kt[i], s = sh[i]; C[i * 3] = (a.r + (b.r - a.r) * t) * s * ct[i * 3]; C[i * 3 + 1] = (a.g + (b.g - a.g) * t) * s * ct[i * 3 + 1]; C[i * 3 + 2] = (a.b + (b.b - a.b) * t) * s * ct[i * 3 + 2]; } return C;
}

// kain jatuh: putaran profil dengan lipatan yang makin ke bawah makin dalam
function kainGeo(pts, o) {
  o = o || {}; const n = o.n || 9, am = o.am === undefined ? .1 : o.am, U = HP ? 48 : 72, V = HP ? 22 : 34, cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'catmullrom', .35), Q = cv.getPoints(V), y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1])), P = [], I = [], f = o.f || 0;
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = i / U * 2 * Math.PI, q = Q[j], t = 1 - (q.y - y0) / (y1 - y0 || 1), w = Math.cos(a * n + Math.sin(a * 2 + f) * 1.4 + t * .9 + f) * .6 + Math.cos(a * (n * 2 + 1) - t * 2 + f * 3) * .25 + derau3(Math.sin(a) * 2.4 + f, q.y * 2.2, Math.cos(a) * 2.4) * .5, r = Math.max(0, q.x) * (1 + w * am * (.25 + t)); let y = q.y; if (o.koyak && t > .75) y -= o.koyak * (t - .75) * 4 * (.5 + .5 * Math.sin(a * 13 + f) * Math.sin(a * 5 + 1)); P.push(Math.sin(a) * r * (o.sx || 1), y, Math.cos(a) * r * (o.sz || 1)); }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= V; j++) { const a = j * (U + 1), b = a + U, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  let c = 0; for (let i = 0; i < N.count; i++) c += N.getX(i) * P[i * 3] + N.getZ(i) * P[i * 3 + 2]; if (c < 0) { for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } g.setIndex(I); } return g;
}

// ---------- KACA GEDUNG: ada ruangan di dalamnya (parallax) ----------
function bahanGedung() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, emissive: new THREE.Color(1, 1, 1) }); m.customProgramCacheKey = () => 'jdf';
  m.onBeforeCompile = s => {
    s.uniforms.uA = TEX; s.uniforms.uMalam = UNI.uMalam;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uv; varying vec2 vF; varying vec3 vWn; varying vec3 vWq;'.replace('attribute vec2 uv; ', '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=uv*8.; vWn=normal; vWq=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray; uniform sampler2DArray uA; uniform float uMalam; varying vec2 vF; varying vec3 vWn; varying vec3 vWq; float kaca=0.; vec3 dlm=vec3(0.); float rgh=.85;
float hh(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 id=floor(vF), f=fract(vF), fw=fwidth(vF)*1.2; float gy=fract(dot(vColor,vec3(13.7,7.3,5.1))*3.), km=step(.5,gy); vec4 r=mix(vec4(.17,.2,.83,.84),vec4(.03,.1,.97,.985),km);
 vec2 a=smoothstep(r.xy-fw,r.xy+fw,f)*(1.-smoothstep(r.zw-fw,r.zw+fw,f)); kaca=a.x*a.y; float mu=km>.5?abs(fract(f.x*2.)-.5)*.5:abs(f.x-.5); float jarak2=max(fw.x,fw.y); kaca*=mix(1.,smoothstep(.012,.02,mu),step(jarak2,.06)); kaca=mix(kaca,.5,smoothstep(.35,.9,jarak2));
 vec3 T=normalize(cross(vec3(0.,1.,0.),vWn)), V=normalize(vWq-cameraPosition); vec3 d=vec3(dot(V,T)/3.,V.y/3.5,max(.02,-dot(V,vWn))/4.5); vec3 o=vec3(f,0.), t3=vec3(((d.x>0.?1.:0.)-o.x)/d.x,((d.y>0.?1.:0.)-o.y)/d.y,1./d.z); float t=min(t3.x,min(t3.y,t3.z)); vec3 h=o+d*t;
 float q=hh(id+floor(vColor.rg*97.)), q2=hh(id.yx+11.+floor(vColor.b*53.)), ny=step(1.-(.12+.5*uMalam),q); vec3 dd=mix(vec3(.75,.7,.6),vec3(.55,.66,.72),step(.6,q2)); vec3 w=dd; if(t==t3.y) w=d.y>0.?vec3(.9)+vec3(2.2)*step(abs(h.x-.5),.16)*step(abs(h.z-.45),.2):vec3(.3,.24,.2); else if(t==t3.z) w=dd*.8*(step(.62,h.y)+.55)*mix(vec3(1.),vec3(.5,.36,.28),step(h.y,.38)*step(abs(h.x-.3-q2*.4),.2)); else w=dd*.62;
 float td=step(.68,q2)*step(1.-q*.9,f.y); w=mix(w,vec3(.72,.68,.6)*(.8+.2*sin(f.x*60.)),td); w*=1.-h.z*.35; vec3 lm=mix(vec3(1.,.74,.42),vec3(.78,.9,1.),step(.55,q2)); dlm=w*mix(vec3(.045,.05,.055),lm*(.3+1.25*uMalam),ny)*kaca;
 vec3 pn=texture(uA,vec3(vec2(vWq.x+vWq.z,vWq.y)*.25,3.)).rgb; vec3 tb=diffuseColor.rgb*pn.b*2.*(.72+.5*texture(uA,vec3(vec2(vWq.x+vWq.z,vWq.y*.3)*.05,18.)).b); tb*=mix(.55,1.,smoothstep(0.,3.,vWq.y)); tb*=1.-.35*smoothstep(.1,0.,abs(f.y-r.y+.03))*(1.-km); diffuseColor.rgb=mix(tb,vec3(.012,.018,.022),kaca); rgh=mix(.85,.07,kaca); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rgh;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kaca*.25;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=dlm;');
  }; return m;
}

// ---------- LANGIT ----------
const LANGIT = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, s: { value: new THREE.Vector3(0, 1, 0) }, c: { value: new THREE.Color() }, w: { value: 0 }, m: { value: 0 } };
function bahanLangit() {
  return new THREE.ShaderMaterial({
    uniforms: LANGIT, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 a,b,s,c;uniform float w,m;varying vec3 v;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float r=0.,k=.5;for(int i=0;i<${HP ? 4 : 6};i++){r+=k*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;k*=.5;}return r;}
void main(){vec3 d=normalize(v);float y=d.y,sd=max(0.,dot(d,s));vec3 k=mix(b,a,smoothstep(-.02,.55,y));k+=c*(pow(sd,6.)*.22+pow(sd,60.)*.5)*(1.-m*.8);k+=c*smoothstep(.9994,.9997,sd)*14.*(1.-m);
if(y>.01){vec2 p=d.xz/(y+.13);float f=fb(p*1.15+w*.012),g=fb(p*1.15+s.xz*.16+w*.012);float q=smoothstep(.43,.78,f);float l=clamp(.55+(f-g)*2.6,0.,1.);vec3 wr=mix(mix(a,b,.55)*.62,mix(vec3(1.),c,.55)*(1.15-m*.9)+b*.25,l);wr+=c*pow(sd,5.)*.6*(1.-q)*(1.-m);k=mix(k,wr,q*.88*smoothstep(.01,.16,y));}
if(y<0.)k=mix(b*.55,vec3(.09,.085,.08)*(1.1-m),smoothstep(0.,-.25,y));gl_FragColor=vec4(k,1.);
#include <encodings_fragment>
}`
  });
}

// ---------- LENSA: pantulan genangan, bloom, fokus, warna film ----------
const LENSA = (() => {
  let R, A, B1, B2, D, CM, W = 0, H = 0, tipe; const q = new THREE.Scene(), k = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.add(m); m.frustumCulled = false;
  const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', sh = (f, un) => new THREE.ShaderMaterial({ uniforms: un, vertexShader: vs, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
  const U = { t: { value: null }, z: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, fk: { value: 8 }, bu: { value: 0 }, ex: { value: 1 }, ml: { value: 0 }, bk: { value: 1 } };
  const terang = sh('uniform sampler2D t;uniform vec2 p;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=min(texture2D(t,u+p*vec2(float(i),float(j))*1.5).rgb,vec3(6.));c/=9.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}', { t: { value: null }, p: { value: new THREE.Vector2() } });
  const kabur = sh('uniform sampler2D t;uniform vec2 p;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<6;i++){float w=.155-float(i)*.0235;c+=(texture2D(t,u+p*float(i)*1.4).rgb+texture2D(t,u-p*float(i)*1.4).rgb)*w;}gl_FragColor=vec4(c,1.);}', { t: { value: null }, p: { value: new THREE.Vector2() } });
  const akhir = sh(`uniform sampler2D t,z,b;uniform vec2 p,nf;uniform float fk,bu,ex,ml,bk;varying vec2 u;
vec3 ac(vec3 x){x*=ex;const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return pow(clamp(c*x,0.,1.),vec3(1./2.2));}
vec3 g(vec2 v){return ac(texture2D(t,v).rgb);} float lu(vec3 c){return dot(c,vec3(.299,.587,.114));} float jz(vec2 v){float d=texture2D(z,v).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
void main(){vec3 c;float cc=0.;if(bu>0.){float d=jz(u);cc=clamp(abs(d-fk)/max(d,.5)*1.5-.12,0.,1.)*bu;}
if(cc>.06){vec3 s=vec3(0.);float w=0.;for(int i=0;i<22;i++){float a=float(i)*2.39996,r=sqrt(float(i)+.5)/4.7;vec2 o=vec2(cos(a),sin(a))*r*cc*9.*p;float d=jz(u+o),q=(d<fk-.4&&cc<.3)?.1:clamp(abs(d-fk)/max(d,.5)*3.,.12,1.);vec3 x=texture2D(t,u+o).rgb;x=min(x,vec3(5.));s+=x*q;w+=q;}c=ac(s/w);}
else{vec3 m=g(u);float a=lu(g(u+p*vec2(-1,-1))),b2=lu(g(u+p*vec2(1,-1))),d=lu(g(u+p*vec2(-1,1))),e=lu(g(u+p)),l=lu(m),n=min(l,min(min(a,b2),min(d,e))),x=max(l,max(max(a,b2),max(d,e)));c=m;if(x-n>max(.04,x*.1)){vec2 r=vec2(-((a+b2)-(d+e)),(a+d)-(b2+e));float q=max((a+b2+d+e)*.03125,.0078),i=1./(min(abs(r.x),abs(r.y))+q);r=clamp(r*i,-8.,8.)*p;vec3 A=.5*(g(u+r*(-.16667))+g(u+r*.16667)),B=A*.5+.25*(g(u-r*.5)+g(u+r*.5));float y=lu(B);c=(y<n||y>x)?A:B;}}
c+=ac(texture2D(b,u).rgb*.5)*.55*bk;float l=lu(c);c=mix(c,c*vec3(1.04,1.,.95)+vec3(.0,.004,.014)*(1.-l),.9);c=mix(c,c*vec3(.86,.97,1.1),ml*.55);c=mix(vec3(l),c,1.08);c=(c-.5)*1.04+.5;vec2 v=u-.5;c*=1.-dot(v,v)*.55;c+=(fract(sin(dot(u,vec2(12.98,78.23)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}`, U);
  const cm = new THREE.PerspectiveCamera(), v = new THREE.Vector3(), l = new THREE.Vector3(), up = new THREE.Vector3();
  const lukis = (mat, ke) => { m.material = mat; R.setRenderTarget(ke || null); R.render(q, k); };
  return {
    buram: 0, fokus: 8, ex: 1, cermin: !HP, bloom: true,
    ukur(r) { R = r; const s = R.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(2, s.x), h = Math.max(2, s.y); if (w === W && h === H) return; W = w; H = h; if (!tipe) { const gl = R.getContext(); tipe = (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) ? THREE.HalfFloatType : THREE.UnsignedByteType; }
      [A, B1, B2, CM].forEach(x => x && x.dispose()); if (D) D.dispose(); const o = { type: tipe, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat }; D = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); A = new THREE.WebGLRenderTarget(w, h, o); A.depthTexture = D; const bw = w >> 2 || 1, bh = h >> 2 || 1; B1 = new THREE.WebGLRenderTarget(bw, bh, { ...o, depthBuffer: false }); B2 = B1.clone(); CM = new THREE.WebGLRenderTarget(w >> 1 || 1, h >> 1 || 1, o); U.p.value.set(1 / w, 1 / h); },
    gambar(s, kam, yA) {
      const pakai = this.cermin && kam.position.y > yA + .1; UNI.uCk.value = 0; UNI.uCermin.value = null;
      if (pakai) { // kamera dibalik di bawah aspal
        kam.updateMatrixWorld(); v.setFromMatrixPosition(kam.matrixWorld); l.set(0, 0, -1).transformDirection(kam.matrixWorld).add(v); up.set(0, 1, 0).transformDirection(kam.matrixWorld); cm.position.set(v.x, 2 * yA - v.y, v.z); cm.up.set(up.x, -up.y, up.z); cm.lookAt(l.x, 2 * yA - l.y, l.z); cm.near = kam.near; cm.far = 80; cm.projectionMatrix.copy(kam.projectionMatrix); cm.updateMatrixWorld(); cm.matrixWorldInverse.copy(cm.matrixWorld).invert();
        UNI.uCM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cm.projectionMatrix).multiply(cm.matrixWorldInverse);
        const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -yA - .03).applyMatrix4(cm.matrixWorldInverse), c4 = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = cm.projectionMatrix.elements, qx = (Math.sign(c4.x) + e[8]) / e[0], qy = (Math.sign(c4.y) + e[9]) / e[5], qw = (1 + e[10]) / e[14]; c4.multiplyScalar(2 / (c4.x * qx + c4.y * qy - c4.z + c4.w * qw)); e[2] = c4.x; e[6] = c4.y; e[10] = c4.z + 1; e[14] = c4.w;
        const sa = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(CM); R.render(s, cm); R.shadowMap.autoUpdate = sa; UNI.uCermin.value = CM.texture; UNI.uCk.value = 1;
      }
      R.setRenderTarget(A); R.render(s, kam); U.bk.value = this.bloom ? 1 : 0;
      if (this.bloom) { terang.uniforms.t.value = A.texture; terang.uniforms.p.value.set(1 / W, 1 / H); lukis(terang, B1); for (let i = 0; i < 2; i++) { kabur.uniforms.t.value = B1.texture; kabur.uniforms.p.value.set((1 + i) * 4 / W, 0); lukis(kabur, B2); kabur.uniforms.t.value = B2.texture; kabur.uniforms.p.value.set(0, (1 + i) * 4 / H); lukis(kabur, B1); } }
      U.t.value = A.texture; U.z.value = D; U.b.value = B1.texture; U.nf.value.set(kam.near, kam.far); U.fk.value = this.fokus; U.bu.value = this.buram; U.ex.value = this.ex; U.ml.value = UNI.uMalam.value; lukis(akhir, null);
    }
  };
})();
