// Aturan duel. Nggak nyentuh layar sama sekali, dan semua keberuntungan lewat rng yang dikasih,
// jadi dua HP dengan bibit yang sama pasti dapet hasil yang sama (dipakai buat PVP).

function rngDari(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function jurusDari(id, lv) { // empat jurus: khas, elemen sendiri, jurus luar elemen, jurus dukungan
  const d = DEMIT[id], t = lv >= 30 ? 2 : lv >= 14 ? 1 : 0, kunci = Object.keys(ELEMEN), q = JURUS_EL[d.el], J = (x, el) => ({ n: x[0], el, daya: x[1], ak: x[2], ef: x[3] || '' });
  const lain = kunci[(kunci.indexOf(d.el) + 1 + (id * 7) % 6) % 7], u = JURUS_EL[lain][lv >= 24 ? 1 : 0];
  return [
    { n: JURUS_KHAS[d.arch] || 'Ngagetin', el: '', daya: 42 + Math.min(28, Math.floor(lv * .8)), ak: 100, ef: d.arch === 'tuyul' ? 'duit' : '' },
    J(q[t], d.el), lv >= 8 ? J(u, lain) : { n: JURUS_UMUM[id % JURUS_UMUM.length], el: '', daya: 50, ak: 95, ef: '' }, J(q[3], d.el),
  ];
}
function buatPetarung(id, lv, hp) {
  const b = DEMIT[id].dasar, f = (v, k) => Math.floor(v * 2 * lv / 100) + k, max = f(b[0], lv + 14);
  return { id, lv, max, hp: hp === undefined ? max : Math.min(max, hp), atk: f(b[1], 5), def: f(b[2], 5), spd: f(b[3], 5), ta: 0, td: 0, st: '', jurus: jurusDari(id, lv) };
}
const tingkat = n => n >= 0 ? (2 + n) / 2 : 2 / (2 - n);
const ampuh = (el, el2) => !el ? 1 : ELEMEN[el].kuat.includes(el2) ? 2 : ELEMEN[el2].kuat.includes(el) || el === el2 ? .5 : 1;

class Duel {
  constructor(a, b, rng) { this.s = [{ tim: a, a: a.findIndex(x => x.hp > 0) }, { tim: b, a: b.findIndex(x => x.hp > 0) }]; this.rng = rng || Math.random; this.ronde = 0; }
  aktif(s) { return this.s[s].tim[this.s[s].a]; }
  hidup(s) { return this.s[s].tim.filter(x => x.hp > 0).length; }
  get perlu() { return [0, 1].filter(s => this.aktif(s).hp <= 0 && this.hidup(s) > 0); }
  get pemenang() { return !this.hidup(0) ? 1 : !this.hidup(1) ? 0 : -1; }
  sah(s, x) { // aksi dari luar dicek dulu
    if (x === 'lewat') return true; const i = +x.slice(1), S = this.s[s]; if (x[0] === 'j') return i >= 0 && i < 4; if (x[0] === 'g') return !!S.tim[i] && S.tim[i].hp > 0 && i !== S.a; return false;
  }
  ganti(s, i) { const S = this.s[s], l = this.aktif(s); l.ta = l.td = 0; S.a = i; const n = this.aktif(s); n.ta = n.td = 0; return { k: 'ganti', s, i }; }
  giliran(x0, x1) {
    const ak = [x0, x1].map((x, s) => this.sah(s, x) ? x : 'lewat'), E = []; this.ronde++;
    for (const s of [0, 1]) if (ak[s][0] === 'g') E.push(this.ganti(s, +ak[s].slice(1)));
    const r = this.rng(), v = [0, 1].map(s => this.aktif(s).spd), urut = v[0] === v[1] ? (r < .5 ? [0, 1] : [1, 0]) : v[0] > v[1] ? [0, 1] : [1, 0];
    for (const s of urut) { if (ak[s][0] !== 'j' || this.aktif(s).hp <= 0 || this.aktif(1 - s).hp <= 0) continue; this.pukul(s, +ak[s].slice(1), E); }
    for (const s of urut) { const p = this.aktif(s); if (p.st === 'angin' && p.hp > 0 && this.aktif(1 - s).hp > 0) { const d = Math.max(1, Math.floor(p.max / 12)); p.hp = Math.max(0, p.hp - d); E.push({ k: 'luka', s, hp: p.hp, d, eff: 1, tx: 'masuk angin, perutnya kembung' }); if (!p.hp) E.push({ k: 'tepar', s }); } }
    return E;
  }
  pukul(s, j, E) {
    const p = this.aktif(s), l = this.aktif(1 - s), J = p.jurus[j];
    if (p.st === 'macet' && this.rng() < .28) { E.push({ k: 'efek', s, tx: 'kejebak macet, nggak bisa gerak!' }); return; }
    E.push({ k: 'jurus', s, n: J.n, el: J.el, daya: J.daya });
    if (this.rng() * 100 >= J.ak) { E.push({ k: 'luput', s }); return; }
    if (!J.daya) {
      const T = { heal: () => { const h = Math.min(p.max - p.hp, Math.floor(p.max * .4)); p.hp += h; E.push({ k: 'pulih', s, hp: p.hp, d: h }); }, 'atk+': () => { p.ta = Math.min(4, p.ta + 1); E.push({ k: 'efek', s, naik: 1, tx: 'makin galak! Serangan naik.' }); }, 'def+': () => { p.td = Math.min(4, p.td + 1); E.push({ k: 'efek', s, naik: 1, tx: 'makin tebel! Pertahanan naik.' }); }, 'def-': () => { l.td = Math.max(-4, l.td - 1); E.push({ k: 'efek', s: 1 - s, tx: 'jadi lengah! Pertahanan turun.' }); },
        angin: () => { if (l.st) E.push({ k: 'efek', s: 1 - s, tx: 'nggak mempan.' }); else { l.st = 'angin'; E.push({ k: 'status', s: 1 - s, st: 'angin', tx: 'kena masuk angin!' }); } }, macet: () => { if (l.st) E.push({ k: 'efek', s: 1 - s, tx: 'nggak mempan.' }); else { l.st = 'macet'; E.push({ k: 'status', s: 1 - s, st: 'macet', tx: 'kejebak macet!' }); } } };
      T[J.ef](); return;
    }
    const eff = ampuh(J.el, DEMIT[l.id].el), stab = J.el === DEMIT[p.id].el ? 1.5 : 1, kr = this.rng() < .0625 ? 1.5 : 1, acak = .85 + this.rng() * .15;
    let d = ((2 * p.lv / 5 + 2) * J.daya * (p.atk * tingkat(p.ta)) / (l.def * tingkat(l.td)) / 50 + 2) * stab * eff * kr * acak; d = Math.max(1, Math.floor(d)); l.hp = Math.max(0, l.hp - d);
    E.push({ k: 'luka', s: 1 - s, hp: l.hp, d, eff, kr: kr > 1, colong: J.ef === 'duit' ? 2 + Math.floor(p.lv / 2) : 0, oleh: s }); if (!l.hp) E.push({ k: 'tepar', s: 1 - s });
  }
  pikir(s, pinter) { // otak lawan komputer
    const p = this.aktif(s), l = this.aktif(1 - s); let m = 0, k = -1;
    p.jurus.forEach((J, i) => { let n; if (J.daya) n = J.daya * J.ak / 100 * ampuh(J.el, DEMIT[l.id].el) * (J.el === DEMIT[p.id].el ? 1.5 : 1); else if (J.ef === 'heal') n = p.hp < p.max * .4 ? 130 : 0; else if (J.ef === 'angin' || J.ef === 'macet') n = l.st ? 0 : 70; else n = this.ronde < 2 ? 62 : 15; n *= 1 - Math.random() * (pinter ? .3 : .85); if (n > k) { k = n; m = i; } });
    if (pinter && ampuh(DEMIT[l.id].el, DEMIT[p.id].el) > 1 && Math.random() < .3) { const i = this.s[s].tim.findIndex((x, i) => x.hp > 0 && i !== this.s[s].a && ampuh(DEMIT[l.id].el, DEMIT[x.id].el) < 1); if (i >= 0) return 'g' + i; }
    return 'j' + m;
  }
  pikirGanti(s) { const l = this.aktif(1 - s), T = this.s[s].tim; let m = -1, k = -1; T.forEach((x, i) => { if (x.hp <= 0) return; const n = ampuh(DEMIT[x.id].el, DEMIT[l.id].el) * 2 - ampuh(DEMIT[l.id].el, DEMIT[x.id].el) + 3; if (n > k) { k = n; m = i; } }); return 'g' + m; }
}
const LAJU = [0, .62, .42, .24, .12];
function peluangTangkep(p, kendi, timing) { return Math.min(1, (3 * p.max - 2 * p.hp) / (3 * p.max) * LAJU[DEMIT[p.id].r] * kendi * (p.st ? 1.5 : 1) * timing); }
const xpButuh = lv => Math.round(10 + lv * 6 + Math.max(0, lv - 8) * 4), xpDapat = (p, juragan) => Math.floor((8 + p.lv * 5) * [0, 1, 1.15, 1.35, 1.8][DEMIT[p.id].r] * (juragan ? 1.5 : 1));
