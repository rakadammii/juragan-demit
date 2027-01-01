// Adegan: cerita (prolog, 12 kenangan, tamat) dan setan berubah bentuk.
// Mau ganti ceritanya? Cukup edit teks di CERITA.

const CERITA = {
  prolog: { l: 'Prolog', j: 'Malam Kendi Pecah', b: [
    'Dulu semua setan Jakarta tinggal di satu kendi raksasa, dikubur di bawah tugu.',
    'Dua belas juragan megang stempelnya. Satu penjaga nemenin kendinya tiap malam.',
    'Tahun 1985, penjaganya nggak dateng lagi. Nggak ada yang gantiin.',
    'Malam ini, pas jam pulang kantor, kendinya nyerah. Retak. Nggak ada yang denger, semua lagi pakai earphone.',
    'Dua ratus setan keluar bareng. Ada yang naik KRL, ada yang langsung nyari kontrakan.',
    'Dan lu? Lu cuma mau pulang.',
  ] },
  // satu kenangan per wilayah, urutannya sama kayak WILAYAH
  kenangan: [
    ['Penumpang Tanpa Tiket', 'Pas stempelnya lu pegang, peron mendadak sepi. Kalender di dinding nunjuk tahun 1985.', 'Ada orang jalan sendirian ke arah kota sambil meluk kendi segede gentong. Mukanya nggak keliatan.', 'Terus rame lagi. Bang Jali ngeliatin lu. "Lu kenapa? Tadi juga lu ngomong sendiri di depan stasiun."'],
    ['Dua Belas Juragan', 'Di ruang tamu Tante Mirna ada foto tua. Dua belas juragan berdiri jejer, tahun 1985.', 'Di tengahnya ada satu orang lagi, si penjaga kendi. Mukanya kegosok, tinggal bajunya yang item.', '"Itu dari dulu begitu," kata Tante Mirna. "Tiap dibersihin malah makin ilang."'],
    ['Lantai Empat Belas', 'Liftnya kebuka di lantai yang nggak ada. Isinya satu meja sama satu buku absen.', 'Absen jaga kendi. Tiap malam satu nama yang sama, penuh terus, sampai satu Kamis malam di tahun 1985.', 'Abis itu kosong empat puluh tahun. Nama di absennya luntur kena air, tinggal huruf depannya: J.'],
    ['Pesanan Nggak Diambil', 'Mak Onah buka buku bon tahun 1985. Kain putih, tiga lembar, lunas.', 'Yang pesen si penjaga kendi. Buat dirinya sendiri, seminggu sebelum kejadian.', '"Dia udah tau," kata Mak Onah pelan. Baru kali ini dia nggak nawarin diskon.'],
    ['Di Bawah Tugu', 'Pak Gundono ngajak lu turun lewat pintu yang nggak ada di brosur. Di bawah situ ada Kendi Induk.', 'Retaknya dari dalem. Bukan dipukul, bukan dicongkel. Kayak orang yang kelamaan sendirian.', '"Kendi ini kuat kalau ada yang nemenin," kata Pak Gundono. "Kata bapak saya sih gitu."'],
    ['Siaran Semut', 'Semua TV di toko Ci Lani nyala bareng. Bukan semut. Ruang bawah tugu, tahun 1985.', 'Kendinya retak. Satu orang meluk kendi itu sampai pagi, biar dua ratus setan nggak keluar.', 'Pagi-pagi kendinya utuh lagi. Yang meluk udah nggak bangun.'],
    ['Foto Barusan', 'Mas Bram nyodorin kameranya. "Kemarin saya motret kamu di Manggarai, lagi asik ngobrol."', 'Di fotonya ada stasiun, ada gerobak, ada lu lagi ketawa.', 'Di sebelah lu nggak ada siapa-siapa.'],
    ['Surat dari Botol', 'Ombak nganter botol ke kaki Bang Togar. Suratnya kering, tulisannya rapi.', '"Buat juragan berikutnya. Dua belas stempel bisa nutup kendinya. Tapi yang bikin dia betah itu ditemenin, bukan dikunci."', '"Maaf ya, nggak bilang dari awal." Nggak ada tanda tangannya. Lu juga udah nggak perlu nanya.'],
    ['Kursi yang Selalu Kosong', 'Dari puluhan ribu kursi stadion, ada satu yang nggak pernah kejual. Di atasnya ada blangkon.', '"Punya penjaga kendi. Katanya mau nonton final, tapi malam itu kendinya retak duluan," kata Coach Dedi.', 'Blangkonnya lu pegang. Kok kayak pernah liat.'],
    ['Klakson Keempat', 'Rio matiin mesin di tengah terowongan. "Coba lu teriak. Tanya siapa yang mecahin kendi."', 'Lu teriak. Gemanya balik, tapi kalimatnya beda: "Nggak ada yang mecahin."', 'Rio langsung nyalain motor lagi. "Biasanya dia cuma bilang permisi."'],
    ['Kaset Sisi B', 'Kak Vino muter kaset tanpa label. Kresek-kresek, terus kedengeran suara orang tua.', '"Kalau saya nggak balik, cari yang mau berhenti dan ngobrol. Orang begitu udah jarang."', 'Di belakang suaranya ada pengumuman kereta. Stasiun Manggarai.'],
    ['Kopi Tiap Jumat', 'Mbah Karso nunjuk satu nisan di pojok. Namanya ketutup lumut, tapi kopi di depannya masih anget.', '"Tiap Jumat saya bikinin. Sorenya selalu abis."', 'Lu gosok lumutnya dikit. Baru keliatan dua huruf, J sama A, hujan turun. Lu udahan.'],
  ],
  tamat: { l: 'Tamat', j: 'Penjaga Baru', b: [
    'Malam itu Kendi Induk utuh lagi. Pintunya nggak dikunci, dan nggak ada yang kabur.',
    'Tuyul berhenti nyolong kembalian. Pocong akhirnya boleh pulang jam lima. Kuntilanak lulus les vokal.',
    'Di buku absen lantai empat belas, baris yang kosong empat puluh tahun akhirnya keisi: {nama}.',
    'Kalau lu lewat Manggarai dan ada kakek blangkon nyapa, jawab aja. Dia udah nunggu lama.',
  ] },
};
// omongan Mbah Jambrong yang muncul sekali, makin banyak stempel makin aneh: [stempel minimal, teks]
const KATA_MBAH = [
  [1, 'Jali bilang kamu ngomong sendiri? Biarin. Orang yang kelamaan nunggu kereta emang suka ngarang.'],
  [3, 'Foto dua belas juragan? Ooh. Waktu itu disuruh senyum, padahal panas banget. Eh, kata orang sih. Mbah cuma denger ceritanya.'],
  [6, 'Kopi di Jeruk Purut itu kemanisan dikit. Kata orang, lho.'],
  [9, 'Kamu sekarang kalau ngobrol suka ngeliatin kaki Mbah. Kenapa, sendalnya jelek?'],
  [12, 'Tinggal Pak RW. Apa pun yang dia bilang nanti, dengerin sampai abis. Terus balik ke sini, ya.'],
];

// ---------- CERITA ----------
let lanjutC = null;
function cerita(o) { // satu kalimat per ketukan, bisa dilewatin
  return new Promise(r => {
    if (ON.lawan && !ON.dg) batalT(); mode = 'cerita'; document.body.classList.add('sibuk', 'adegan'); BUNYI.main('seram'); $('cl').textContent = o.l; $('cj').textContent = o.j; $('cerita').hidden = false; let n = -1, t = 0;
    const B = o.b.map(x => x.replace('{nama}', S.nama)), beres = () => { lanjutC = null; $('cerita').hidden = true; document.body.classList.remove('sibuk', 'adegan'); if (mode === 'cerita') mode = 'jalan'; r(); };
    lanjutC = () => { if (n >= 0 && performance.now() - t < 220) return; t = performance.now(); if (++n >= B.length) { beres(); return; } const p = $('ct'); p.textContent = B[n]; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; $('cd').replaceChildren(...B.map((_, i) => elm('i', i <= n ? 'on' : ''))); $('ck').textContent = n < B.length - 1 ? 'Ketuk buat lanjut' : 'Ketuk buat main'; }; $('cx').onclick = e => { e.stopPropagation(); BUNYI.main('klik'); beres(); }; lanjutC();
  });
}
document.getElementById('cerita').onclick = () => { if (lanjutC) lanjutC(); };
addEventListener('keydown', e => { if (!e.repeat && [' ', 'Enter', 'e', 'E'].includes(e.key) && !/^BUTTON$/.test(e.target.tagName)) { if (lanjutC) { e.preventDefault(); lanjutC(); } else if (!$('ubah').hidden && !$('uok').hidden) { e.preventDefault(); $('uok').click(); } } });
const kenangan = i => ({ l: 'Kenangan dari ' + WILAYAH[i].n, j: CERITA.kenangan[i][0], b: CERITA.kenangan[i].slice(1) });
function bukaCerita() {
  const L = elm('div', 'daftar'), n = S.stempel.filter(x => x).length, baris = (o, ada, kunci) => { const r = elm('div', 'bar'), d = elm('div'); r.style.gridTemplateColumns = 'minmax(0,1fr) auto'; r.style.paddingLeft = '14px'; d.append(elm('b', '', ada ? o.j : '???'), elm('p', '', ada ? o.l : kunci)); r.append(d, tmb('Baca', async () => { tutup(); await cerita(o); bukaCerita(); }, '', !ada)); L.append(r); };
  baris(CERITA.prolog, 1); URUT.forEach(i => baris(kenangan(i), S.stempel[i], `Kalahin ${WILAYAH[i].juragan} di ${WILAYAH[i].n}`)); baris(CERITA.tamat, S.cer.tamat, 'Kumpulin semua stempel, hadapi Pak RW, terus balik ke Mbah Jambrong');
  panel('Buku Cerita', elm('p', 'hint', `Kenangan yang udah kekumpul: ${n} dari 12. Tiap stempel nyimpen satu.`), L);
}

// ---------- BERUBAH BENTUK ----------
const bisaUbah = t => DEMIT[t.i].jadi >= 0 && t.lv >= DEMIT[t.i].evo;
function garisBentuk(id) { const G = [id]; while (DEMIT[G[0]].asal.length) G.unshift(DEMIT[G[0]].asal[0]); while (DEMIT[G[G.length - 1]].jadi >= 0) G.push(DEMIT[G[G.length - 1]].jadi); return G; }
let UBH = null; const TENANG = matchMedia('(prefers-reduced-motion:reduce)').matches;
function siluet(m, c) { if (c) { const s = new THREE.MeshBasicMaterial({ color: kol(c).clone().lerp(new THREE.Color(1, 1, 1), .4).multiplyScalar(4.5), fog: false }); m.traverse(q => { if (q.isMesh) { q._asli = q.material; q.material = s; } }); m.userData.sil = s; } else { m.traverse(q => { if (q.isMesh && q._asli) { q.material = q._asli; q._asli = null; } }); if (m.userData.sil) m.userData.sil.dispose(); } }
async function berubah(t, langsung) {
  const a = t.i, d = DEMIT[a], b = d.jadi, e = DEMIT[b]; if (!bisaUbah(t)) return;
  if (!langsung && !await dialog('Eh, kok gemeteran?', `${d.n} udah Lv ${t.lv}, badannya goyang-goyang sendiri. Kayaknya mau berubah bentuk. Biarin?`, [['Biarin!', 1], ['Tahan dulu', 0, 1]])) { kabar(`${d.n} ditahan dulu. Kapan aja bisa dari menu Tim.`); return; } if (t.i !== a) return;
  if (ON.lawan && !ON.dg) batalT(); const A = buatPetarung(a, t.lv), B = buatPetarung(b, t.lv), G = garisBentuk(a), c = ELEMEN[e.el].c, W = WILAYAH[wilayahDi(POS.x, POS.z)].arena; document.body.classList.add('sibuk', 'adegan'); mode = 'ubah';
  await tirai(async () => {
    const m = buatDemit(a), n = buatDemit(b), p = V3(W[0], 0, W[1]); UBH = { m, n, p, ar: W[2] + PI, t: 0, h: Math.max(m.userData.tinggi, n.userData.tinggi, 1), h0: m.userData.tinggi, k: 0, fl: 0, fase: 0, gelap: 1 }; for (const q of [m, n]) { q.position.copy(p); q.rotation.y = UBH.ar; ADG.add(q); } n.visible = false; UBH.km = new THREE.Box3().setFromObject(m); UBH.kn = new THREE.Box3().setFromObject(n); for (const q of [UBH.km, UBH.kn]) q.translate(V3(-p.x, 0, -p.z));
    LIAR.forEach(q => q.m.visible = false); WARGA.forEach(q => q.m && (q.m.visible = false)); SAJEN.forEach(q => q.m && (q.m.visible = false)); kamu.visible = motor.visible = false; $('un').textContent = d.n + ' berubah bentuk!'; $('ut').textContent = undi(['Tetangga pada nutup jendela.', 'Lampu jalan kedip-kedip.', 'Ada bau menyan, padahal nggak ada yang bakar.', 'Kucing se-RT mendadak diem.']); $('us').replaceChildren(); $('uok').hidden = true; $('ubah').hidden = false;
  });
  await tunggu(1.1); BUNYI.main('ubah'); siluet(UBH.m, ELEMEN[d.el].c); siluet(UBH.n, c); UBH.fase = 1; UBH.warna = [terang(c, .45), '#ffe9a0', '#ffffff'];
  await tw(3.4, k => { UBH.k = k; UBH.gelap = 1 - .6 * Math.min(1, k * 3); });
  $('kilat').classList.add('on'); await tunggu(.16); siluet(UBH.m); siluet(UBH.n); UBH.fase = 2; UBH.m.visible = false; UBH.n.visible = true; UBH.gelap = 1; BUNYI.main('dapet'); $('kilat').classList.remove('on'); percik(V3(UBH.p.x, UBH.h * .5, UBH.p.z), [c, '#ffd21f', '#ffffff'], 60, { v: 5.5, g: 3, d: 1.2 }); { const n = UBH.n, ar = UBH.ar; tw(.9, k => { n.scale.setScalar(1 + Math.sin(k * PI) * .2); n.rotation.y = ar - Math.pow(1 - k, 3) * 6.3; }); } UBH.n.userData.ngamuk = 1;
  t.i = b; t.hp = Math.max(t.hp > 0 ? 1 : 0, Math.round(B.max * Math.min(1, t.hp / A.max))); S.lihat[b] = S.punya[b] = 1; catat('ubah'); simpan();
  $('un').textContent = `Jadi ${e.n}!`; $('ut').textContent = e.d; $('us').replaceChildren(elm('span', 'el', `Bentuk ${G.indexOf(b) + 1} dari ${G.length}`), ...[['Tenaga', 'max'], ['Serangan', 'atk'], ['Pertahanan', 'def'], ['Kecepatan', 'spd']].map(([n, k]) => elm('span', B[k] > A[k] ? 'naik' : '', `${n} ${A[k]} → ${B[k]}`))); $('us').firstChild.style.background = c;
  await tunggu(.7); $('uok').hidden = false; await new Promise(r => $('uok').onclick = () => { BUNYI.main('klik'); $('uok').hidden = true; r(); });
  await tirai(async () => { ADG.remove(UBH.m, UBH.n); UBH = null; $('ubah').hidden = true; LIAR.forEach(q => q.m.visible = true); munculWarga(); kamu.visible = true; document.body.classList.remove('sibuk', 'adegan'); mode = 'jalan'; kebal = 3; KAM.position.set(POS.x + Math.sin(yaw) * 7, 4, POS.z + Math.cos(yaw) * 7); });
  if (e.jadi >= 0) kabar(`${e.n} masih bisa berubah sekali lagi di Lv ${e.evo}!`);
}
function adeganUbah(dt) { // kamera muter pelan, dua siluet gantian makin cepet
  UBH.t += dt; const { m, n, p, h } = UBH, akhir = UBH.fase === 2, k = k => 1 - Math.exp(-k * dt), B = akhir ? UBH.kn : UBH.km, tg = Math.tan(KAM.fov * PI / 360), r0 = Math.max((B.max.y - Math.min(0, B.min.y)) / ((akhir ? .5 : .56) * 2 * tg), Math.min(B.max.x - B.min.x, 5) / (.86 * 2 * tg * KAM.aspect)) + .6, y0 = (B.max.y + Math.max(0, B.min.y)) / 2; if (!UBH.r) { UBH.r = r0; UBH.y = y0; UBH.g = .09; } UBH.r += (r0 - UBH.r) * k(5); UBH.y += (y0 - UBH.y) * k(5); UBH.g += ((akhir ? .16 : .09) - UBH.g) * k(5);
  const a = UBH.ar + Math.sin(UBH.t * .55) * .3, r = UBH.r * (UBH.fase === 1 ? 1.12 - .12 * UBH.k : 1), y = UBH.y - UBH.g * 2 * r * tg; KAM.position.set(p.x + Math.sin(a) * r, Math.max(.4, y + .35), p.z + Math.cos(a) * r); KAM.lookAt(p.x, y, p.z);
  gerakDemit(m, waktu, false); gerakDemit(n, waktu, false); if (UBH.fase !== 1) { if (!UBH.fase) { m.position.x = p.x + Math.sin(waktu * 38) * .02 * Math.min(1, UBH.t); } return; }
  UBH.fl += dt * (1.6 + UBH.k * (TENANG ? 0 : 6)); const g = Math.floor(UBH.fl) % 2; m.visible = !g; n.visible = !!g; const s = 1 + Math.sin(UBH.t * 9) * .05 * UBH.k; m.scale.set(s, 2 - s, s); n.scale.set(s, 2 - s, s); m.rotation.y = n.rotation.y = UBH.ar + UBH.k * UBH.k * 9;
  for (let i = 0; i < 2; i++) { const q = UBH.t * 5 + i * PI, j = .5 + h * .42 * (1 - UBH.k * .5); percik(V3(p.x + Math.sin(q) * j, .1 + (UBH.t * .9 % 1) * h, p.z + Math.cos(q) * j), UBH.warna, 1, { v: .5, g: -3, s: .09, r: .1, d: .9 }); }
}
