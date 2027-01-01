// Ruang online tanpa akun: dua pos pesan MQTT umum dipakai barengan, jadi kalau satu mati yang lain jalan.
// Yang dikirim cuma nama panggilan, kode anggota, gaya, tim, poin hari ini, dan pilihan jurus. Semua yang masuk dianggap nggak dipercaya dan disaring di game.js.
function bikinRuang(opsi) {
  const POS_PESAN = (opsi && opsi.pos) || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], DASAR = 'juragan-demit/v3/', TOPIK = DASAR + ((opsi && opsi.ruang) || 'lobi'), enc = new TextEncoder(), dec = new TextDecoder();
  const aku = [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 11), isi = {}, orang = new Map(), dengar = [], sambungan = []; let no = Date.now(), nyala = false, rencana = 0;
  const panjang = n => { const o = []; do { let b = n & 127; n >>= 7; if (n) b |= 128; o.push(b); } while (n); return o; }, teks = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; }, paket = (k, b) => new Uint8Array([k, ...panjang(b.length), ...b]);
  const daftar = () => [{ peer: aku, sameTab: true, isMe: true, kind: 'viewer', presence: { ...isi } }, ...[...orang.values()].map(o => ({ peer: o.p, sameTab: false, isMe: false, kind: 'viewer', presence: o.d }))];
  const kabarin = () => { const P = daftar(); dengar.forEach(f => f({ peers: P })); };
  const hidup = () => { const n = sambungan.some(w => w.siap); if (n !== nyala) { nyala = n; konek.forEach(f => f(n)); } }, konek = [];
  const kirim = o => { const b = [...teks(TOPIK), ...enc.encode(JSON.stringify(o))], p = paket(0x30, b); sambungan.forEach(w => { if (w.siap && w.ws.readyState === 1) w.ws.send(p); }); };
  const TITIP = new Map(), LANG = new Map(); let noL = 1;
  const kirimTitip = (w, t) => { const o = TITIP.get(t); w.ws.send(paket(0x31, [...teks(DASAR + t), ...(o ? enc.encode(JSON.stringify(o)) : [])])); }, kirimLang = (w, t, n) => w.ws.send(paket(0x82, [n >> 8, n & 255, ...teks(DASAR + t), 0])), bisa = w => w.siap && w.ws.readyState === 1;
  const masukan = (t, s) => { for (const [p, q] of LANG) { const d = p.slice(0, -1); if (!t.startsWith(DASAR + d)) continue; const id = t.slice((DASAR + d).length); if (!id || id.length > 20 || s.length > 600) return; let o = null; if (s) { try { o = JSON.parse(s); } catch (e) { return; } if (!o || typeof o !== 'object') return; } q.f(id, o); } };
  const siar = h => kirim({ p: aku, q: ++no, d: isi, ...(h ? { h: 1 } : {}) });
  function terima(s) {
    let o; if (s.length > 4000) return; try { o = JSON.parse(s); } catch (e) { return; } if (!o || typeof o.p !== 'string' || !/^[0-9a-z]{6,14}$/.test(o.p) || o.p === aku) return; const a = orang.get(o.p);
    if (o.x) { if (o.x === 2) { if (orang.delete(o.p)) kabarin(); } else if (a && !a.d.ke) a.t = Math.min(a.t, Date.now() - 20000); return; } // 1: sambungannya putus (mungkin cuma pindah aplikasi), 2: beneran nutup game
    if (!Number.isFinite(o.q) || !o.d || typeof o.d !== 'object' || (a && o.q <= a.q)) return; if (!a && orang.size >= 60) return;
    const d = {}; for (const k of ['n', 'g', 't', 's', 'ke', 'tk', 'dg', 'lg', 'ny', 'tl']) { const v = o.d[k]; if (typeof v === 'number' || (typeof v === 'string' && v.length < 2500)) d[k] = v; }
    const sama = a && JSON.stringify(a.d) === JSON.stringify(d); orang.set(o.p, { p: o.p, q: o.q, d, t: Date.now() }); if (o.h && !rencana) rencana = setTimeout(() => { rencana = 0; siar(); }, 150 + Math.random() * 500); if (!sama) kabarin();
  }
  function buka(u, w) {
    let ws; w.dgr = Date.now(); try { ws = new WebSocket(u, 'mqtt'); } catch (e) { w.jeda = setTimeout(() => buka(u, w), 4000); return; } w.ws = ws; w.siap = false; ws.binaryType = 'arraybuffer'; let sisa = new Uint8Array(0);
    ws.onopen = () => { const id = 'jd' + aku + Math.floor(Math.random() * 99), b = [...teks('MQTT'), 4, 0x06, 0, 40, ...teks(id), ...teks(TOPIK), ...teks(JSON.stringify({ p: aku, x: 1 }))]; ws.send(paket(0x10, b)); };
    ws.onmessage = e => { w.dgr = Date.now();
      const n = new Uint8Array(e.data), g = new Uint8Array(sisa.length + n.length); g.set(sisa); g.set(n, sisa.length); let i = 0;
      while (i < g.length) { let j = i + 1, L = 0, m = 1, b; do { if (j >= g.length) { sisa = g.slice(i); return; } b = g[j++]; L += (b & 127) * m; m *= 128; } while (b & 128 && m < 3e8); if (j + L > g.length) { sisa = g.slice(i); return; } const k = g[i] >> 4;
        if (k === 2) { if (g[j + 1] === 0) { ws.send(paket(0x82, [0, 1, ...teks(TOPIK), 0])); } else ws.close(); } else if (k === 9) { if (g[j] === 0 && g[j + 1] === 1) { w.siap = true; w.ulang = 0; hidup(); siar(1); for (const [t, q] of LANG) kirimLang(w, t, q.n); for (const t of TITIP.keys()) kirimTitip(w, t); } }
        else if (k === 3) { const t = (g[j] << 8) | g[j + 1], tp = dec.decode(g.subarray(j + 2, j + 2 + t)), is = dec.decode(g.subarray(j + 2 + t, j + L)); if (tp === TOPIK) terima(is); else masukan(tp, is); } i = j + L; } sisa = new Uint8Array(0);
    };
    ws.onclose = () => { w.siap = false; hidup(); w.ulang = Math.min(12, (w.ulang || 1) * 2); w.jeda = setTimeout(() => buka(u, w), w.ulang * 1000); }; ws.onerror = () => { };
  }
  POS_PESAN.forEach(u => { const w = { siap: false, u }; sambungan.push(w); buka(u, w); });
  setInterval(() => { if (nyala) siar(); const t = Date.now(); let b = false; for (const [k, o] of orang) if (t - o.t > (o.d.ke && !o.d.dg ? 120000 : 30000)) { orang.delete(k); b = true; } if (b) kabarin(); }, 5000);
  setInterval(() => sambungan.forEach(w => w.siap && w.ws.readyState === 1 && w.ws.send(new Uint8Array([0xc0, 0]))), 20000);
  // HP yang abis pindah aplikasi sering megang sambungan mati: kalau sepi kelamaan, sambung ulang. Pesan sendiri selalu mantul tiap 5 detik.
  const ulangi = w => { const s = w.ws; if (s) { s.onclose = s.onmessage = s.onopen = null; try { if (s.readyState === 1) s.send(new Uint8Array([0xe0, 0])); s.close(); } catch (e) { } } clearTimeout(w.jeda); w.siap = false; buka(w.u, w); }, periksa = batas => { if (document.hidden) return; const t = Date.now(); let b = false; for (const w of sambungan) { const s = w.ws ? w.ws.readyState : 3; if (w.siap ? t - w.dgr > batas : s < 2 ? t - w.dgr > 9000 : batas < 9000) { ulangi(w); b = true; } } if (b) hidup(); };
  setInterval(() => periksa(15000), 3000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { periksa(7000); siar(1); } });
  addEventListener('pagehide', () => kirim({ p: aku, x: 2 })); addEventListener('pageshow', e => { if (e.persisted) siar(1); });
  return { onPeers(f) { dengar.push(f); f({ peers: daftar() }); }, onConnection(f) { konek.push(f); f(nyala); }, peers: daftar, titip(t, o) { TITIP.set(t, o); sambungan.forEach(w => bisa(w) && kirimTitip(w, t)); }, langgan(t, f) { const q = { f, n: ++noL }; LANG.set(t, q); sambungan.forEach(w => bisa(w) && kirimLang(w, t, q.n)); return () => { LANG.delete(t); sambungan.forEach(w => bisa(w) && w.ws.send(paket(0xa2, [0, 1, ...teks(DASAR + t)]))); }; }, presence(o) { for (const k in o) { if (o[k] === null || o[k] === undefined) delete isi[k]; else isi[k] = o[k]; } siar(); return Promise.resolve(); } };
}
