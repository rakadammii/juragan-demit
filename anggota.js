// Anggota: dandanan juragan, tutorial, misi harian, absen, papan hari ini, kartu anggota, dan referal.
// Nggak ada server sendiri. Papan dan kabar referal dititip di pos pesan umum (lihat online.js), jadi hadiahnya sengaja cuma barang di dalam game.
const WEB = 'https://rakadammii.github.io/juragan-demit/', DI_CLAUDE = !!window.claude;
const LINK = () => (DI_CLAUDE || /^(localhost|127\.)/.test(location.hostname) ? WEB : location.origin + location.pathname);
const POLA_ID = /^[2-9A-HJKMNP-Z]{6}$/, idBaru = () => [...crypto.getRandomValues(new Uint8Array(6))].map(b => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[b % 31]).join('');
const AJAKAN = (() => { try { const a = (new URLSearchParams(location.search).get('ajak') || '').toUpperCase(); return POLA_ID.test(a) ? a : ''; } catch (e) { return ''; } })();
const hariIni = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), selisihHari = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const hariKosong = () => ({ t: hariIni(), p: 0, b: 0, m: {}, k: [] });
const jmlAjak = () => Object.keys(S.ajak).length;

// ---------- DANDANAN ----------
// kode rupa: sembilan angka dipisah strip, urutannya sama kayak DANDAN
const DANDAN = [
  { k: 'kulit', n: 'Kulit', w: 1, o: ['#e6bd98', '#d2a077', '#b98560', '#96653f', '#6f4629'] },
  { k: 'rambut', n: 'Rambut', o: [['Cepak', 'cepak'], ['Jabrik', 'jabrik'], ['Belah', ''], ['Bob', 'bob'], ['Panjang', 'panjang'], ['Sanggul', 'sanggul'], ['Hijab', 'hijab']] },
  { k: 'warna', n: 'Warna rambut atau hijab', w: 1, o: ['#15100e', '#4a2a1a', '#a85a24', '#d9b25a', '#8f2f3a', '#2f5f9a', '#e7a9b8', '#eee6d6'] },
  { k: 'baju', n: 'Warna baju', w: 1, o: ['#e8833a', '#cf2430', '#1f6fb5', '#2f8f55', '#f2d9a0', '#2b2f38', '#d63f86', '#eef0f2', ['#e0a92e', 'Emas', () => jmlAjak() >= 3, 'Ajak 3 temen']] },
  { k: 'model', n: 'Model baju', o: [['Kaos', {}], ['Lengan panjang', { panjang: 1 }], ['Kantoran', { panjang: 1, ak: ['dasi'] }], ['Rompi parkir', { ak: ['rompi'] }], ['Selempang sarung', { ak: ['sarung'] }], ['Syal', { ak: ['syal'] }]] },
  { k: 'celana', n: 'Warna celana', w: 1, o: ['#3a5f8a', '#22252a', '#7a5230', '#6a6f55', '#8f2f2f', '#d9d2c2'] },
  { k: 'topi', n: 'Topi', o: [['Nggak pakai', ''], ['Topi', 'topi'], ['Helm', 'helm'], ['Peci', 'peci'], ['Blangkon', 'blangkon'], ['Ikat kepala', 'ikat-kepala'], ['Mahkota', 'mahkota', () => jmlAjak() >= 5, 'Ajak 5 temen']] },
  { k: 'muka', n: 'Muka', o: [['Polos', {}], ['Alis tebel', { alisT: 2 }], ['Kacamata', { kacamata: 1 }], ['Kumis', { kumis: 1 }], ['Alis sama kumis', { alisT: 2, kumis: 1 }], ['Masker', { ak: ['masker'] }]] },
  { k: 'bawa', n: 'Bawaan', o: [['Kosong', ''], ['Tas', 'tas'], ['Headset', 'headset'], ['Kopi', 'kopi'], ['HP', 'hp'], ['Kamera', 'kamera'], ['Dupa', 'dupa', () => S.absen.max >= 7, 'Absen 7 hari beruntun']] },
];
const angkaRupa = s => { const a = typeof s === 'string' && /^\d(-\d){8}$/.test(s) ? s.split('-').map(Number) : null; return a && a.every((v, i) => v < DANDAN[i].o.length) ? a : null; };
function gayaDari(x) { // nomor karakter bawaan atau kode rupa; selain itu null
  const a = angkaRupa(x); if (!a) return typeof x === 'number' ? GAYA[x] || null : null; const p = a.map((v, i) => DANDAN[i].o[v]), w = q => Array.isArray(q) ? q[0] : q, md = p[4][1], mk = p[7][1], rb = p[1][1];
  const o = { kulit: w(p[0]), baju: w(p[3]), celana: w(p[5]), ...md, ...mk, ak: [...(md.ak || []), ...(mk.ak || []), ...(p[8][1] ? [p[8][1]] : [])] }; if (rb === 'hijab') o.hijab = w(p[2]); else { if (rb) o.rambut = rb; o.warnaR = w(p[2]); } if (p[6][1]) o.topi = p[6][1]; return o;
}
const RUPA_AWAL = ['2-1-0-0-4-0-0-0-0', '1-6-6-2-1-1-0-0-1', '2-0-0-3-0-1-2-0-0', '1-3-0-4-0-2-0-2-3', '1-1-0-7-0-0-0-2-2', '1-2-0-5-2-1-0-1-4', '3-0-0-2-3-1-1-4-0', '2-2-4-1-0-1-5-1-0'];
const gayaku = () => gayaDari(S.rupa) || GAYA[S.gaya] || GAYA[0];
function fotoOrang(cv, g, px) { const o = kasarin(HP ? 1.5 : 1.2, () => buatOrang(g)); gerakOrang(o, 0, 0); o.position.y = -1.08; FOTO(cv, o, .7, -.3, px || 180); }
function bukaDandan() {
  const a = angkaRupa(S.rupa) || angkaRupa(RUPA_AWAL[S.gaya] || RUPA_AWAL[0]), c = elm('canvas'), kiri = elm('div', 'cermin'), kanan = elm('div'), w = elm('div', 'dandan'); let jam = 0;
  const ganti = () => { if (!c.isConnected) return; S.rupa = a.join('-'); const r = putarD ? putarD.r : -.3; putarD = { c, o: kasarin(HP ? 1.5 : 1.2, () => buatOrang(gayaku())), r, t: 2 }; };
  DANDAN.forEach((D0, i) => { const r = elm('div', D0.w ? 'pilw' : 'pilt'); D0.o.forEach((q, v) => { const L = Array.isArray(q), ok = !L || !q[2] || q[2]() || q[2] === undefined, nm = D0.w ? (L ? q[1] : 'Warna ' + (v + 1)) : q[0], b = elm('button', ok ? '' : 'kunci', D0.w ? '' : q[0]); if (D0.w) { b.style.background = L ? q[0] : q; b.setAttribute('aria-label', D0.n + ', ' + nm); } if (!ok) b.append(elm('small', '', q[3])); b.setAttribute('aria-pressed', a[i] === v); b.onclick = () => { if (!ok) { kabar('Masih dikunci. Syaratnya: ' + q[3].toLowerCase() + '.'); return; } BUNYI.main('klik'); a[i] = v;[...r.children].forEach((x, k) => x.setAttribute('aria-pressed', k === v)); clearTimeout(jam); jam = setTimeout(ganti, 30); }; r.append(b); }); kanan.append(elm('h3', '', D0.n), r); });
  const acak = tmb('Acak', () => { DANDAN.forEach((q, i) => { const P = q.o.map((x, v) => v).filter(v => { const x = q.o[v]; return !Array.isArray(x) || !x[2] || x[2](); }); a[i] = undi(P); [...kanan.querySelectorAll('.pilw,.pilt')[i].children].forEach((x, k) => x.setAttribute('aria-pressed', k === a[i])); }); ganti(); }, 'b'), jadi = tmb('Pakai', () => { tutup(); bukaPos('anggota'); });
  kiri.append(c, (() => { const r = elm('div', 'baris'); r.append(acak, jadi); return r; })()); w.append(kiri, kanan); panel('Dandanin juragan', w); ganti(); tutupCb = () => { S.rupa = a.join('-'); simpan(); pakaiKarakter(); kamu.position.copy(POS); siarkan(); };
}

// ---------- POIN, MISI HARIAN, ABSEN ----------
const GELAR = [[0, 'Anak Bawang'], [300, 'Juragan Gang'], [1000, 'Juragan RT'], [2500, 'Juragan Kampung'], [6000, 'Juragan Kelurahan'], [12000, 'Juragan Kecamatan'], [25000, 'Juragan Jakarta']];
const gelarku = () => GELAR.filter(g => S.poin >= g[0]).pop(), gelarNanti = () => GELAR.find(g => S.poin < g[0]);
const NILAI = { tangkep: 20, menang: 10, tanding: 25, stempel: 150, ubah: 60, pvp: 40, misi: 50, ajak: 100, sajen: 3 };
const MISI = [
  { k: 'tangkep', n: 3, t: () => 'Tangkep 3 setan' }, { k: 'menang', n: 5, t: () => 'Menang 5 duel' }, { k: 'sajen', n: 3, t: () => 'Pungut 3 sesajen' }, { k: 'tanding', n: 1, t: () => 'Kalahin 1 penantang atau juragan' },
  { k: 'wilayah', n: 3, t: () => 'Mampir ke 3 wilayah' }, { k: 'level', n: 3, t: () => 'Naikin 3 level setan' }, { k: 'kombo', n: 4, t: () => 'Menang 4 kali beruntun tanpa kalah' }, { k: 'pvp', n: 1, t: () => 'Main PVP online sekali' }, { k: 'elemen', n: 1, t: e => `Tangkep 1 setan elemen ${ELEMEN[e].n}` },
];
function misiHari(t) { const r = rngDari('misi' + t), P = [...MISI], L = []; const EL = [...new Set(DEMIT.filter(d => d.r === 1 && d.area < 2).map(d => d.el))], el = EL[Math.floor(r() * EL.length)]; while (L.length < 3) { const m = P.splice(Math.floor(r() * P.length), 1)[0]; L.push({ ...m, el, teks: m.t(el) }); } return L; }
function gantiHari() { const t = hariIni(); if (S.hari.t === t) return; if (S.hari.p && ON.room && ON.room.titip) ON.room.titip(`papan/${S.hari.t}/${S.id}`, null); S.hari = hariKosong(); if (wilTadi >= 0) { S.hari.m.w = [wilTadi]; S.hari.m.wilayah = 1; } PAPAN.clear(); if (ON.room && ON.room.langgan) langganPapan(); }
function catat(k, x) { // dipanggil dari game.js tiap ada kejadian
  if (!S.nama) return; gantiHari(); const H = S.hari, m = H.m; x = x || {};
  if (k === 'kalah') { if (H.b > 2) kabar(`Kombo ${H.b} kali putus!`); H.b = 0; simpan(); return; }
  if (k === 'wilayah') { const a = Array.isArray(m.w) ? m.w : m.w = []; if (!a.includes(x.i)) a.push(x.i); m.wilayah = a.length; titik(); return; }
  m[k] = (m[k] || 0) + 1; if (k === 'tangkep' && x.el) m['el_' + x.el] = 1; if (k === 'tangkep' || k === 'menang' || k === 'tanding') { H.b++; m.kombo = Math.max(m.kombo || 0, H.b); if (H.b === 3 || H.b % 5 === 0) setTimeout(() => kabar(`Kombo ${H.b}! Poin dikali ${kali().toFixed(1).replace('.', ',')}`), 300); }
  if (NILAI[k]) tambahPoin(Math.round((NILAI[k] + (x.baru ? 30 : 0)) * kali())); if (k === 'tangkep') laporAjakan(); titik();
}
const kali = () => 1 + Math.min(10, Math.max(0, S.hari.b - 1)) * .1; let jamPapan = 0;
function tambahPoin(n) { const g = gelarku()[1]; S.poin += n; S.hari.p += n; if (gelarku()[1] !== g) setTimeout(() => { BUNYI.main('dapet'); kabar(`Gelar baru: ${gelarku()[1]}!`); }, 900); simpan(); clearTimeout(jamPapan); jamPapan = setTimeout(setorPapan, 2500); }
const isiMisi = q => Math.min(q.n, q.k === 'elemen' ? S.hari.m['el_' + q.el] || 0 : S.hari.m[q.k] || 0), siapKlaim = () => misiHari(S.hari.t).filter((q, i) => isiMisi(q) >= q.n && !S.hari.k.includes(i)).length;
function titik() { const b = document.querySelector('#menu [data-p=pos]'); if (b) b.classList.toggle('ada', siapKlaim() > 0); }
const HADIAH = [['Rp100rb', () => { S.uang += 100; }], ['3 Kembang', () => { S.tas.kembang += 3; }], ['3 Kendi', () => { S.tas.kendi += 3; }], ['Rp250rb', () => { S.uang += 250; }], ['1 Kopi', () => { S.tas.kopi++; }], ['2 Kendi Kuningan', () => { S.tas.kuning += 2; }], ['1 Kendi Keramat', () => { S.tas.keramat++; }]];
function kotakAbsen() { const r = elm('div', 'absen'), n = ((S.absen.n - 1) % 7 + 7) % 7; HADIAH.forEach((h, i) => { const d = elm('div', S.absen.n && i <= n ? 'ya' : ''); d.append(elm('b', '', 'Hari ' + (i + 1)), elm('small', '', h[0])); r.append(d); }); return r; }
function cekAbsen() {
  const t = hariIni(); if (S.tut < 9 || S.absen.t === t) return false; const j = S.absen.t ? selisihHari(S.absen.t, t) : 0; S.absen.n = j === 1 ? S.absen.n + 1 : 1; S.absen.t = t; S.absen.max = Math.max(S.absen.max, S.absen.n); const h = HADIAH[(S.absen.n - 1) % 7]; h[1](); simpan(); BUNYI.main('dapet');
  panel('Absen ronda', elm('h3', '', S.absen.n > 1 ? `${S.absen.n} hari beruntun!` : 'Selamat ronda!'), elm('p', '', `Hadiah hari ini: ${h[0]}. Besok mampir lagi, hadiahnya makin gede. Bolong sehari, hitungannya balik ke hari pertama.`), elm('p'), kotakAbsen(), elm('h3', '', 'Misi hari ini'), ...misiHari(S.hari.t).map(q => elm('p', '', q.teks)), elm('p'), tmb('Gas ronda', tutup)); return true;
}

// ---------- PAPAN HARI INI ----------
const PAPAN = new Map(); let lepasPapan = null;
function setorPapan() { if (!ON.room || !ON.room.titip || !S.nama || !S.hari.p) return; ON.room.titip(`papan/${S.hari.t}/${S.id}`, { n: S.nama, g: S.rupa || S.gaya, p: S.hari.p, l: S.poin }); }
function langganPapan() { if (lepasPapan) lepasPapan(); const t = hariIni(); lepasPapan = ON.room.langgan(`papan/${t}/+`, (id, d) => { if (!POLA_ID.test(id) || id === S.id) return; if (!d) PAPAN.delete(id); else { const p = Math.floor(+d.p); if (!(p > 0 && p < 1e5) || (!PAPAN.has(id) && PAPAN.size > 400)) return; PAPAN.set(id, { n: bersihNama(d.n), p, l: Math.max(0, Math.floor(+d.l) || 0), g: gayaDari(d.g) }); } segarkanPos('papan'); }); }
function urutPapan() { return [...[...PAPAN].map(([id, q]) => ({ id, ...q })), ...(S.hari.p ? [{ id: S.id, n: S.nama, p: S.hari.p, l: S.poin, aku: 1 }] : [])].sort((a, b) => b.p - a.p || (a.id < b.id ? -1 : 1)); }

// ---------- REFERAL ----------
// Yang diajak dapet bonus pas daftar. Yang ngajak dapet hadiah begitu temennya nangkep setan pertama.
const HADIAH_AJAK = [[1, 'Kendi Keramat', () => { S.tas.keramat++; }], [3, 'Baju emas', () => { }], [5, 'Mahkota juragan', () => { }], [10, '5 Kendi Keramat', () => { S.tas.keramat += 5; }]];
function laporAjakan() { if (!S.dari || Object.keys(S.punya).length < 2 || S.kabari > 7 || !ON.room || !ON.room.titip) return; S.kabari++; ON.room.titip(`ajak/${S.dari}/${S.id}`, { n: S.nama }); simpan(); }
function terimaAjakan(id, d) { if (!POLA_ID.test(id) || id === S.id || !d || S.ajak[id] || jmlAjak() >= 50 || !S.nama) return; S.ajak[id] = bersihNama(d.n); S.uang += 200; S.tas.kuning += 2; const n = jmlAjak(), h = HADIAH_AJAK.find(q => q[0] === n); if (h) h[2](); catat('ajak'); BUNYI.main('dapet'); kabar(`${S.ajak[id]} gabung lewat link lu! Dapet Rp200rb sama 2 Kendi Kuningan.`); if (h) setTimeout(() => kabar(`Ajakan ke-${n}: ${h[1]} kebuka!`), 1500); ON.room.titip(`ajak/${S.id}/${id}`, null); simpan(); segarkanPos('ajak'); }
const linkAjak = () => LINK() + '?ajak=' + S.id, teksAjak = () => `Gua ${S.nama}, ${gelarku()[1]} di Juragan Demit. Udah pelihara ${Object.keys(S.punya).length} setan Jakarta. Lu berani? Daftar dari sini, langsung dapet bonus kendi: ${linkAjak()}`;
function keWA() { const w = window.open('https://wa.me/?text=' + encodeURIComponent(teksAjak()), '_blank'); if (w) w.opener = null; else salin(teksAjak()); }

// ---------- KARTU ANGGOTA ----------
function gambarKartu(c) { // 1080 x 1350, pas buat feed Instagram
  c.width = 1080; c.height = 1350; const g = c.getContext('2d'), T = (s, x, y, f, w, a, m) => { g.font = f; g.fillStyle = w; g.textAlign = a || 'left'; g.fillText(s, x, y, m); }, TO = n => `400 ${n}px "Titan One",sans-serif`, NU = n => `900 ${n}px Nunito,sans-serif`, kotak = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  g.fillStyle = '#cf2430'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#fffaf0'; g.fillRect(0, 46, 1080, 1258); T('KARTU ANGGOTA', 60, 130, NU(34), '#b9532c'); let x = 58; [...'JURAGAN DEMIT'].forEach((h, i) => { g.font = TO(84); g.fillStyle = PECEL[Math.floor(i / 2) % 5]; g.textAlign = 'left'; g.fillText(h, x, 218); x += g.measureText(h).width + 2; });
  kotak(60, 262, 440, 560, 36, '#f2c9a0'); const f = elm('canvas'), o = buatOrang(gayaku()); o.userData.wajah = { senyum: 1, alis: .4 }; for (let i = 0; i < 20; i++) gerakOrang(o, i * .05, 0); o.position.y = -.17; FOTO(f, o, 1.52, -.3, 440); g.save(); g.beginPath(); g.rect(60, 262, 440, 560); g.clip(); g.drawImage(f, 0, 262, 560, 560); g.restore();
  let u = 88; g.font = TO(u); while (u > 44 && g.measureText(S.nama).width > 480) g.font = TO(u -= 4); T(S.nama, 540, 350, TO(u), '#2a1712'); T(gelarku()[1], 540, 410, NU(40), '#cf2430'); T('Nomor anggota', 540, 492, NU(28), '#8a6a50'); T('JD-' + S.id, 540, 544, TO(50), '#2a1712');
  [[S.poin.toLocaleString('id-ID'), 'poin'], [Object.keys(S.punya).length + '/200', 'setan'], [S.stempel.filter(q => q).length + '/12', 'stempel'], [S.pvp[0], 'menang PVP']].forEach(([a, b], i) => { const X = 540 + (i % 2) * 250, Y = 585 + Math.floor(i / 2) * 122; kotak(X, Y, 232, 106, 22, '#eadfcb'); T(String(a), X + 20, Y + 54, TO(42), '#2a1712', 'left', 192); T(b, X + 20, Y + 88, NU(26), '#7a5a42'); });
  T('Andalannya', 60, 890, NU(34), '#2a1712'); [0, 1, 2].forEach(i => { const X = 60 + i * 325, t = S.tim[i]; kotak(X, 912, 310, 256, 28, t ? terang(ELEMEN[DEMIT[t.i].el].c, .62) : '#eadfcb'); if (!t) { T('Kosong', X + 155, 1050, NU(30), '#8a6a50', 'center'); return; } const q = elm('canvas'); fotoDemit(q, t.i, false, 440); g.drawImage(q, X + 55, 914, 200, 200); T(DEMIT[t.i].n, X + 155, 1122, NU(27), '#2a1712', 'center', 290); T('Lv ' + t.lv, X + 155, 1154, NU(25), '#5a4438', 'center'); });
  T('Daftar gratis di', 540, 1224, NU(30), '#5a4438', 'center'); T(LINK().replace(/^https?:\/\/|\/$/g, ''), 540, 1274, NU(42), '#cf2430', 'center', 980); return c;
}
function pamerin() { const c = gambarKartu(elm('canvas')); c.toBlob(async b => { const F = new File([b], 'kartu-juragan.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [F] })) { try { await navigator.share({ files: [F], text: teksAjak() }); } catch (e) { } return; } const a = elm('a'); a.href = URL.createObjectURL(b); a.download = 'kartu-juragan.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); salin(teksAjak()); kabar('Kartunya kesimpen, teks ajakannya kesalin.'); }, 'image/png'); }

// ---------- POS RONDA ----------
let tabPos = 'misi'; const TAB = { misi: 'Misi', papan: 'Papan hari ini', anggota: 'Kartu anggota', ajak: 'Ajak temen' };
function segarkanPos(t) { if (!$('panel').hidden && $('pj').textContent === 'Pos Ronda' && tabPos === t) bukaPos(t, 1); }
function bukaPos(t, diem) {
  gantiHari(); tabPos = t || tabPos; const sr = elm('div', 'saring tabpos'), isi = [], baris = (j, k, kn) => { const r = elm('div', 'bar polos'), d = elm('div'); d.append(elm('b', '', j)); (Array.isArray(k) ? k : [k]).forEach(q => d.append(typeof q === 'string' ? elm('p', '', q) : q)); r.append(d, kn || elm('span')); return r; }, gs = $('pb').scrollTop;
  for (const k in TAB) { const b = elm('button', k === tabPos ? 'on' : '', TAB[k]); b.onclick = () => { BUNYI.main('klik'); bukaPos(k); }; sr.append(b); }
  if (tabPos === 'misi') {
    const L = elm('div', 'daftar'), M = misiHari(S.hari.t); M.forEach((q, i) => { const a = isiMisi(q), ud = S.hari.k.includes(i), h = elm('div', 'hp'), j = elm('i'); j.style.width = a / q.n * 100 + '%'; h.append(j); L.append(baris(q.teks, [h, ud ? 'Beres, hadiah udah diambil' : `${a} dari ${q.n}. Hadiah Rp120rb sama 1 kendi`], tmb(ud ? 'Beres' : 'Ambil', () => { S.hari.k.push(i); S.uang += 120; S.tas.kendi++; catat('misi'); if (S.hari.k.length === 3) { S.tas.kuning += 2; kabar('Tiga misi beres! Bonus 2 Kendi Kuningan.'); } BUNYI.main('koin'); titik(); bukaPos('misi', 1); }, 'm', ud || a < q.n))); });
    const n = gelarNanti(), g = elm('div', 'hp'), gi = elm('i'), b = gelarku()[0]; gi.style.width = (n ? (S.poin - b) / (n[0] - b) * 100 : 100) + '%'; g.append(gi); isi.push(elm('h3', '', 'Misi hari ini'), elm('p', 'hint', 'Ganti tiap jam 12 malem WIB. Beresin tiga-tiganya, dapet bonus 2 Kendi Kuningan.'), L, elm('h3', '', `Gelar lu: ${gelarku()[1]}`), g, elm('p', 'hint', n ? `${S.poin.toLocaleString('id-ID')} poin. Kurang ${(n[0] - S.poin).toLocaleString('id-ID')} lagi jadi ${n[1]}.` : `${S.poin.toLocaleString('id-ID')} poin. Udah mentok, lu yang paling atas.`), elm('h3', '', `Absen ronda: ${S.absen.n} hari beruntun`), kotakAbsen());
  } else if (tabPos === 'papan') {
    const P = urutPapan(), L = elm('ol', 'papan'), aku = P.findIndex(q => q.aku); P.slice(0, 20).forEach((q, i) => { const r = elm('li', q.aku ? 'aku' : ''); r.append(elm('b', '', i + 1), elm('span', '', q.n + (q.aku ? ' (lu)' : '')), elm('small', '', (GELAR.filter(g => q.l >= g[0]).pop() || GELAR[0])[1]), elm('b', '', q.p.toLocaleString('id-ID'))); L.append(r); });
    isi.push(elm('h3', '', 'Juragan paling rajin hari ini'), elm('p', 'hint', 'Semua mulai dari nol lagi tiap jam 12 malem WIB, jadi siapa aja bisa juara. Menang beruntun bikin poin makin dikali, kalah sekali balik ke awal.')); if (DI_CLAUDE) isi.push(elm('p', '', 'Papan bareng-bareng cuma ada di versi web: ' + WEB)); isi.push(P.length ? L : elm('p', '', 'Masih kosong. Menang satu duel aja, lu langsung nomor satu.')); if (aku >= 20) isi.push(elm('p', '', `Lu di urutan ${aku + 1} dengan ${S.hari.p} poin.`)); isi.push(elm('p', 'hint', `Poin lu hari ini ${S.hari.p}. Yang keliatan orang lain cuma nama panggilan, kode anggota, gelar, sama poin.`), tmb('Pamerin ke WhatsApp', keWA, 'm'));
  } else if (tabPos === 'anggota') {
    const c = elm('canvas', 'kartuku'), r = elm('div', 'baris kiri'); r.append(tmb('Dandanin juragan', bukaDandan), tmb('Pamerin kartu', pamerin, 'm')); isi.push(r, elm('p'), c, elm('h3', '', 'Pindah HP'), elm('p', 'hint', 'Keanggotaan lu kesimpen di browser ini. Bikin kode simpanan di Opsi, terus di HP baru pencet "Masuk pakai kode" di halaman depan. Kodenya jangan dikasih orang.')); setTimeout(() => { if (c.isConnected) gambarKartu(c); }, 30);
  } else {
    const i = elm('input'); i.id = 'linkajak'; i.readOnly = true; i.value = linkAjak(); const r = elm('div', 'baris kiri'), n = jmlAjak(); r.append(tmb('Kirim ke WhatsApp', keWA), tmb('Salin link', () => { i.select(); salin(i.value); }, 'b')); const L = elm('div', 'daftar'); HADIAH_AJAK.forEach(h => L.append(baris(`${h[0]} temen: ${h[1]}`, n >= h[0] ? 'Udah kebuka' : `Kurang ${h[0] - n} lagi`))); isi.push(elm('h3', '', 'Link ajakan lu'), i, elm('p'), r, elm('h3', '', 'Hadiahnya'), elm('p', '', 'Temen yang daftar lewat link lu langsung dapet 3 kendi, 1 Kendi Kuningan, sama Rp150rb. Begitu dia nangkep setan pertamanya, lu dapet Rp200rb sama 2 Kendi Kuningan.'), elm('p'), L, elm('h3', '', `Yang udah gabung (${n})`), elm('p', '', n ? Object.values(S.ajak).join(', ') : DI_CLAUDE ? 'Hitungan ajakan jalan di versi web.' : 'Belum ada. Kirim link-nya ke grup, biasanya ada aja yang iseng.'), ...(S.dari ? [elm('p', 'hint', `Lu sendiri diajak sama juragan JD-${S.dari}.`)] : []));
  }
  panel('Pos Ronda', sr, ...isi); if (diem) $('pb').scrollTop = gs;
}

// ---------- TUTORIAL ----------
// Nggak pakai urutan kaku: tiap saat dilihat pemainnya lagi di mana, baru dikasih petunjuk yang pas.
let nantiAbsen = 0, tutJalan = 0, tutKamera = 0, tutXZ = null, tutYaw = null, tutTim = 0, tutT = 0, tutKunci = '', sorotan = null;
const HPAN = () => matchMedia('(pointer:coarse)').matches || innerWidth < 768, tombolDuel = f => [...document.querySelectorAll('#pilih button')].find(b => !b.disabled && f(b.textContent));
function tutorKini() {
  const hp = HPAN(); if (S.tut >= 9 || !S.nama) return null;
  if (mode === 'duel' && D && D.o.jenis === 'liar') {
    if (!$('tarik').hidden) return [6, 'Pencet Tarik pas jarumnya di ijo', 'Makin ke tengah, makin gampang setannya masuk kendi.', $('tarikb')]; const l = D.d.aktif(1 - D.aku), j = tombolDuel(t => t === 'Jurus'), k = tombolDuel(t => t.startsWith('KendiSisa'));
    if (j) return l.hp < l.max * .7 && k ? [6, 'Udah lemes, lempar kendinya!', 'Setan yang tenaganya tinggal dikit lebih gampang ketarik.', k] : [5, 'Lemesin dulu setannya', 'Pencet Jurus. Jangan langsung lempar kendi, dia masih kuat.', j]; const KT = tombolDuel(t => t.startsWith('Kendi Tanah')); if (KT) return [6, 'Pilih kendinya', 'Kendi yang lebih bagus simpen dulu buat setan langka.', KT]; const L = [...document.querySelectorAll('#pilih button')], J = L.find(b => /ampuh/.test(b.textContent)) || L.find(b => /daya \d/.test(b.textContent) && !/kurang/.test(b.textContent)) || L.find(b => /daya/.test(b.textContent)); return J ? [5, 'Pilih jurusnya', 'Tiap setan punya elemen. Yang ada tulisan "ampuh" paling sakit.', J] : null;
  }
  if (mode !== 'jalan') return null;
  if (!S.tim.length) { if (tutJalan < 3.5) return [1, 'Jalan dulu', hp ? 'Geser lingkaran di kiri bawah.' : 'Pencet W A S D atau tombol panah.', hp ? $('joy') : null]; if (tutKamera < .5) return [2, 'Liat sekeliling', hp ? 'Usap layar ke kiri atau kanan.' : 'Tahan klik terus geser mouse.', null]; return aksiKini && aksiKini.n === 'Ngobrol' ? [3, 'Ajak ngobrol', hp ? 'Pencet tombol Ngobrol.' : 'Pencet tombol Ngobrol atau huruf E.', $('aksi')] : [3, 'Samperin Mbah Jambrong', 'Ikutin panah merah. Di peta kecil, dia titik merahnya.', $('misi')]; }
  if (Object.keys(S.punya).length < 2) return [4, 'Cari setan liar', 'Yang ada nama sama levelnya itu setan. Tabrak aja buat mulai duel.', $('petamini')];
  return tutTim ? null : [7, 'Dapet satu!', 'Buka Tim buat liat peliharaan lu.', document.querySelector('#menu [data-p=tim]')];
}
function tutorTik(dt) {
  if (nantiAbsen && mode === 'jalan') { nantiAbsen = 0; cekAbsen(); }
  if (S.tut >= 9) { if (tutKunci) { tutKunci = ''; $('tutor').hidden = true; if (sorotan) { sorotan.classList.remove('sorot'); sorotan = null; } } return; }
  if (mode === 'jalan' && !S.tim.length) { if (tutXZ) tutJalan += Math.min(1, Math.hypot(POS.x - tutXZ[0], POS.z - tutXZ[1])); tutXZ = [POS.x, POS.z]; if (tutYaw !== null && waktu - seretT < .1) tutKamera += Math.min(.5, Math.abs(yaw - tutYaw)); tutYaw = yaw; }
  if (mode === 'panel' && $('pj').textContent === 'Tim' && Object.keys(S.punya).length > 1) tutTim = 1; if ((tutT -= dt) > 0) return; tutT = .12; if (mode === 'jalan' && tutTim && Object.keys(S.punya).length > 1) { lulusTutor(); return; }
  if (mode === 'jalan' && S.tim.length && Object.keys(S.punya).length < 2) setanLatihan(); const q = tutorKini(), k = q ? q.slice(0, 3).join() : ''; if (k !== tutKunci) { tutKunci = k; $('tutor').hidden = !q; if (q) { $('tul').textContent = `Tutorial ${q[0]} dari 7`; $('tuj').textContent = q[1]; $('tuk').textContent = q[2]; } } const s = q ? q[3] : null; if (s !== sorotan) { if (sorotan) sorotan.classList.remove('sorot'); sorotan = s; if (s) s.classList.add('sorot'); }
}
function setanLatihan() { // satu setan jinak yang selalu ada di deket situ, khusus latihan nangkep
  if (LIAR.some(q => q.latih && Math.hypot(q.x - POS.x, q.z - POS.z) < 30)) return; [...LIAR].forEach(buang); const id = DEMIT.findIndex(d => d.n === 'Tikus Rel'); for (let i = 0; i < 24; i++) { const a = yaw + PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5, x = POS.x + Math.sin(a) * 10, z = POS.z + Math.cos(a) * 10; if (penuh(x, z, 1.3)) continue; const m = kasarin(1.6, () => buatDemit(id)); m.position.set(x, 0, z); m.scale.setScalar(.01); ADG.add(m); LIAR.push({ m, id, lv: 2, x, z, tx: x, tz: z, t: 3, ry: a + PI, u: 0, sifat: 'santai', latih: 1 }); percik(V3(x, .6, z), ['#ffffff', '#ffd21f'], 14, { g: 0, v: 1.5 }); return; }
}
async function lulusTutor() { S.tut = 9; S.tas.kendi += 2; S.tas.kopi++; simpan(); laporAjakan(); BUNYI.main('dapet'); tutorTik(1); if (await dialog('Lulus! Lu resmi jadi anggota', `Nomor anggota lu JD-${S.id}. Oleh-olehnya 2 kendi sama 1 kopi. Tiap hari ada misi, absen, sama papan juragan di tombol Misi. Kalau tim lu tepar, ngopi di warung, gratis.`, [['Liat kartu anggota', 1], ['Lanjut main', 0, 1]])) bukaPos('anggota'); nantiAbsen = 1; }
function lewatTutor() { S.tut = 9; simpan(); tutorTik(1); kabar('Tutorial dilewatin. Kalau bingung, buka Opsi terus Cara main.'); nantiAbsen = 1; }
function caraMain() { const L = elm('div', 'cara'); [['Jalan', 'HP: geser lingkaran kiri, usap layar buat muter kamera. Laptop: WASD atau panah, geser mouse buat kamera, E buat ngobrol, M buat ojek.'], ['Cari arah', 'Panah merah di atas sama titik merah di peta kecil selalu nunjuk tujuan berikutnya.'], ['Lemesin', 'Tabrak setan liar, pilih Jurus. Yang ada tulisan "ampuh" paling sakit.'], ['Sedot', 'Kalau tenaganya tinggal dikit, lempar kendi. Pencet Tarik pas jarumnya di ijo.'], ['Rawat', 'Tim tepar? Ngopi di warung, gratis. Setan yang sering duel naik level dan bisa berubah bentuk.'], ['Cari stempel', 'Kalahin juragan di tiap wilayah. Makin jauh dari Manggarai, setannya makin kuat.'], ['Balik tiap hari', 'Di tombol Misi ada tiga misi harian, absen, sama papan juragan hari ini.'], ['Ajak temen', 'Kirim link ajakan lu. Dia dapet bonus, lu juga.']].forEach(([a, b]) => { const d = elm('div'); d.append(elm('b', '', a), elm('p', '', b)); L.append(d); }); panel('Cara main', L); }

// ---------- DAFTAR & MASUK ----------
function muatKode(s) { try { const o = bersihin(JSON.parse(decodeURIComponent(escape(atob(s.trim()))))); if (!o) throw 0; S = o; simpan(); location.reload(); } catch (e) { kabar('Kodenya nggak kebaca. Cek lagi.'); } }
function bukaMasuk() { const t = elm('textarea'); t.id = 'kodemasuk'; t.placeholder = 'Tempel kode simpanan di sini'; panel('Masuk pakai kode', elm('p', 'hint', 'Di HP lama buka Opsi, pencet Bikin kode, terus kirim ke diri lu sendiri. Kode ini isinya seluruh permainan lu, jadi jangan dikasih orang.'), t, elm('p'), tmb('Masuk', () => muatKode(t.value))); }
function sambutan() { const e = $('sambut'); if (!e) return; const n = ON.room && ON.st === 'nyala' ? ON.room.peers().filter(p => !p.sameTab && p.presence.n).length : 0, t = AJAKAN && !adaSimpan ? `Lu diajak juragan JD-${AJAKAN}. Daftar sekarang, dapet 4 kendi sama Rp150rb!` : n ? `${n} juragan lagi main sekarang` : ''; e.hidden = !t; e.textContent = t; }
function daftarAnggota() { // dipanggil sekali tiap masuk permainan
  const baru = !S.id; if (baru) { S.id = idBaru(); S.gabung = hariIni(); } if (baru && AJAKAN && !adaSimpan && AJAKAN !== S.id) { S.dari = AJAKAN; S.tas.kendi += 3; S.tas.kuning++; S.uang += 150; setTimeout(() => kabar(`Bonus dari juragan JD-${AJAKAN}: 4 kendi sama Rp150rb!`), 1500); } if (location.search && AJAKAN) try { history.replaceState(null, '', location.pathname); } catch (e) { } gantiHari(); simpan(); titik(); if (ON.room) pasangAnggota();
}
let udahPasang = 0; function pasangAnggota() { if (udahPasang || !S.id || !ON.room || !ON.room.langgan) return; udahPasang = 1; ON.room.langgan(`ajak/${S.id}/+`, terimaAjakan); langganPapan(); setorPapan(); laporAjakan(); }
