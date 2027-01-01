# Juragan Demit

Game 3D di browser: keliling Jakarta, lawan dan tangkep 200 setan lokal pakai kendi, naikin levelnya sampai berubah bentuk, bongkar cerita Kendi Induk, terus duel PVP 1 lawan 1.

- HP: lingkaran kiri buat jalan, usap layar buat muter kamera
- Laptop: WASD atau panah, E buat ngobrol, M buat naik ojek

Setan berubah jadi apa diatur di `UBAH` (data.js), ceritanya di `CERITA` (adegan.js). Tutorial, misi harian, kartu anggota, dan referal ada di anggota.js.

Dibikin pakai three.js. Semua model, tekstur, dan suara dibuat langsung dari kode. PVP online lewat server pesan umum (MQTT), yang dikirim cuma nama panggilan, kode anggota, dandanan, tim, poin hari ini, dan pilihan jurus.
