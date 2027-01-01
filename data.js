// Data game: elemen, jurus, 200 demit, 12 wilayah Jakarta.
// Nambah/ubah setan: cukup edit baris di DEMIT_RAW.
// Format: Nama | bentuk | warna1 warna2 warna3 | mata+mulut | aksesoris | ukuran | elemen | langka(1-4) | cerita
// Siapa berubah jadi siapa diatur di UBAH, di bawah daftar ini.
// mata : b bulat, s ngantuk, m marah, 1 satu, t merem, g nyala, k kaget
// mulut: s senyum, g gigi, l melet, o mangap, t taring, d datar, c cemberut

const ELEMEN = {
  Api: { n: 'Api', c: '#e8481c', kuat: ['Kbg', 'Dut'] },
  Air: { n: 'Air', c: '#1f86c9', kuat: ['Api', 'Kta'] },
  Kbg: { n: 'Kembang', c: '#d63f86', kuat: ['Kbr', 'Air'] },
  Kbr: { n: 'Kubur', c: '#80583a', kuat: ['Ang', 'Api'] },
  Ang: { n: 'Angin', c: '#1e9c8f', kuat: ['Kbg', 'Air'] },
  Dut: { n: 'Duit', c: '#b98500', kuat: ['Kta', 'Kbr'] },
  Kta: { n: 'Kota', c: '#5b6470', kuat: ['Ang', 'Dut'] },
};
const LANGKA = ['', 'Umum', 'Jarang', 'Langka', 'Keramat'];

const DEMIT_RAW = [
// ===== 0. MANGGARAI =====
`Tuyul Receh|tuyul|#9fc46a #c8202f #fff|bs|koin|0.85|Dut|1|Spesialis kembalian. Duit seratusan di laci lu abis? Ya dia.
Tuyul E-Wallet|tuyul|#7db3e0 #16417c #ffd21f|bg|hp,koin|1|Dut|2|Udah nggak nyolong tunai. Sekarang saldo lu yang ilang dua ribu-dua ribu.
Pocong Magang|pocong|#f4efe2 #c9b58d #333|ks|dasi|0.9|Kbr|1|Hari pertama kerja. Masih minta maaf abis nakutin orang.
Pocong Lembur|pocong|#d9d4c8 #8d7b55 #333|sd|dasi,kopi|1.1|Kbr|2|Udah jam dua pagi masih lompat. Target nakutin belum tercapai.
Kunti Magang|kunti|#f7f5ef #2a1c18 #e8a0b8|bs|pita|0.9|Ang|1|Ketawanya masih fals. Lagi les vokal sama kuntilanak senior.
Kunti Karaoke|kunti|#ffd7e6 #3a1a2a #ff5fa2|tl|headset|1.05|Ang|2|Ketawa jam tiga pagi, nadanya dapet, napasnya kuat. Skor 98.
Arwah Ketinggalan Kereta|orang|#8fb7c9 #24506b #f2b705|kc|tas|1|Kta|1|Udah lari dari eskalator, pintunya nutup juga. Sampai sekarang masih lari.
Hantu Kursi Prioritas|benda:kursi|#1f6fb5 #e8e3d5 #d7262b|td||1|Kta|1|Pura-pura tidur tiap ada ibu hamil lewat.
Gerbong Gaib|benda:kereta|#e9ecef #d7262b #f2b705|gg||1.15|Kta|3|Gerbong ketiga belas dari rangkaian dua belas. Kosong, adem, jangan naik.
Demit Gantungan|benda:gantungan|#3fa34d #f4efe2 #222|bl||0.9|Kta|1|Yang megang dia nggak bisa lepas sampai stasiun akhir.
Siluman Kartu Tap|benda:kartu|#e23b3b #fff #ffd21f|mc||0.9|Dut|1|Saldo lu cukup. Dia aja yang lagi nggak mood.
Tikus Rel|tikus|#6b6460 #d9a5a0 #222|bg||0.8|Kbr|1|Segede kucing, kucingnya yang minggir.
Tikus Kepala Stasiun|tikus|#4d4a55 #e5b1ab #1a2a4a|mt|topi,dasi|1.15|Kta|2|Dia yang niup peluit tiap jam dua belas malem.
Mbak Peron Empat|orang|#f2d9d0 #7a1f35 #fff|sd|kacamata|1.05|Ang|2|Kalau ditanya peron, jawabannya selalu: pindah ke peron sebelah, Kak.
Jelangkung Eskalator|jelang|#d8b36a #b04a2a #4c6b2f|bo||0.95|Kta|2|Datang tak dijemput, pulang lewat tangga manual.
Tangan Nyelip|tangan|#cfa78a #7a4d38 #c8202f|1o||0.85|Kta|1|Nahan pintu kereta pakai diri sendiri. Jangan ditiru.
Masinis Terakhir|orang|#b9c7d6 #15243c #ffd21f|gd|topi,lilin|1.25|Kta|4|Nyetir kereta terakhir yang nggak ada di jadwal. Tepat waktu, anehnya.`,
// ===== 1. MENTENG =====
`Noni Kebon|kunti|#f6e7c1 #c98a3a #8fbf6a|bs|topi-lebar|1|Kbg|2|Masih nyiram bunga di rumah yang udah kosong puluhan tahun.
Mbok Jamu Gaib|orang|#e6c3a1 #6a3d1f #2f8f55|ss|konde,jamu|1|Kbg|1|Jamu paitannya bikin setan lain ikut merinding.
Mbok Jamu Premium|orang|#f0cda9 #a3326a #f2b705|bs|konde,jamu,bunga|1.15|Kbg|3|Sekarang jual jamu cold-pressed, tiga puluh lima ribu sebotol.
Beringin Kepo|pohon|#6a4a30 #3f7a3a #a9c46c|ko||1.1|Kbg|1|Tau semua gosip satu komplek. Akarnya sampai dapur lu.
Beringin Ketua Arisan|pohon|#4c3424 #2f5c34 #e0c04a|sg|konde,kalung|1.45|Kbg|3|Semua demit komplek setor ke dia. Belum pernah ada yang dapet.
Kucing Tiga Setengah Nyawa|kucing|#1e1d24 #f2c94c #e0637d|gs||0.85|Ang|1|Dulu sembilan. Sisanya kepake buat nyebrang jalan.
Payung Nggak Balik|payung|#c8202f #f4efe2 #6a4a30|1l||0.95|Air|1|Dipinjem tetangga 2009. Pulangnya jadi begini.
Lemari Jaman Belanda|benda:lemari|#7a4a28 #5a3219 #d9b45a|go||1.2|Kbr|2|Isinya baju kebaya, kapur barus, sama dia.
Cermin Julid|benda:cermin|#d9b45a #bfe3ea #7a4a28|sc||1|Kta|2|Lu cakep hari ini. Kata dia: tumben.
Gundul Kelapa|gundul|#8a5a34 #6b431f #e9d8b4|bg||0.8|Kbr|1|Kelapa jatuh, pas diambil nyengir.
Gundul Kelapa Muda|gundul|#6fae4a #4d8434 #fff|bs|sedotan,kacamata|1.05|Air|2|Seger, tapi yang minum bukan lu.
Satpam Tidur Abadi|orang|#a9bccf #2b3a55 #e9e4d4|to|topi,sarung|1.05|Kbr|1|Jaga malam sejak 1987. Belum pernah ada maling, belum pernah bangun.
Anjing Komplek Gaib|anjing|#b98a5a #6e4a2c #c8202f|ml|kalung|0.9|Kbr|1|Gonggongin tukang paket yang belum dateng.
Setrika Lupa Cabut|benda:setrika|#d9dde2 #e0532e #333|ko||0.85|Api|1|Muncul di pikiran lu pas udah sampai bandara.
Nyai Melati Komplek|kunti|#fff #1c1512 #d63f86|ts|bunga,konde|1.15|Kbg|3|Wanginya sampai duluan, orangnya nyusul dari atas pohon.
Kodok Kolam Koi|kodok|#5f9a4f #d8e0a5 #e8833a|bo||0.85|Air|1|Yang punya kolam ngiranya koi-nya yang bisa ngomong.
Eyang Rumah Kosong|orang|#d8d2c4 #4a3550 #e6c15a|gs|blangkon,tongkat|1.3|Kbr|4|Rumahnya dijual murah dari dulu. Nggak laku soalnya dia ikut survei.`,
// ===== 2. BUNDARAN HI =====
`Kunti Konten|kunti|#ffe9f0 #5a2b6e #2fc1c1|bs|hp,bunga|1|Ang|1|Ring light-nya dari cahaya bulan. Jangan lupa follow.
Kunti Centang Biru|kunti|#e6f3ff #1f5fa8 #ffd21f|sg|hp,kacamata,mahkota|1.15|Ang|3|Endorse kain kafan premium. Komentarnya dimatiin.
Demit Demo|orang|#c9a98a #333 #d7262b|mo|toa,bendera|1|Kta|1|Nuntut jam malam dikembaliin jadi jam malam.
Pocong Car Free Day|pocong|#eef7ff #3fa3d9 #ff6a3d|bs|headset,kacamata|1|Kbr|2|Lompatnya dihitung cardio.
Air Mancur Ngambek|cair|#5cc0e8 #d9f4ff #1f86c9|mc||1|Air|1|Nyala pas ada tamu, mati pas lu mau foto.
Air Mancur Baper|cair|#3f8fd9 #c8e6ff #1b4f8f|ko|mahkota|1.3|Air|2|Sekali nangis, satu bundaran lewat jalur memutar.
Lift Lantai Empat Belas|benda:lift|#aab4bd #6c7680 #ffcf40|gd||1.15|Kta|2|Tombolnya nggak ada, tapi berhenti di situ.
Budak Korporat|tengkorak|#f0ead6 #2b3a55 #d7262b|sd|dasi,lanyard|1|Kta|1|Udah tinggal tulang, masih di-ping "ada waktu sebentar?"
VP Korporat Gaib|tengkorak|#e8dcc0 #171a24 #d9a92b|gg|dasi,kacamata,koper|1.2|Dut|3|Semua meeting-nya bisa jadi email. Semua email-nya jadi meeting.
Kopi Susu Kesurupan|benda:gelas|#c99a6b #f6efe2 #3f8f5f|kg|sedotan|0.85|Air|1|Less sugar, extra arwah.
Manekin Kedip|orang|#ece3da #ece3da #222|kd|topi-lebar|1.05|Kta|2|Tadi tangannya di pinggang. Sekarang di pundak lu.
Patung Pegel|batu|#8fa396 #6c8074 #c9d6cd|sc|bunga|1.15|Kbr|1|Dadah ke semua orang dari 1962, belum ada yang dadah balik.
Skuter Tanpa Sopir|benda:skuter|#35c17a #222 #fff|bl||0.95|Kta|1|Ngebut sendiri, parkir sembarangan, khas.
Merpati Pos Gaib|burung|#aab0ba #6d7683 #e8833a|bd|tas|0.8|Ang|1|Masih nganter surat cinta 1974. Udah pada cucu.
Macan Tutul Mall|macan|#e8b04a #3a2a1a #fff|mt|syal|1.05|Dut|2|Cuma keluar pas midnight sale.
Hantu Lampu Merah|benda:lampu|#33383f #d7262b #35c17a|1d||1.1|Kta|1|Merahnya 180 detik, ijonya perasaan doang.
Ratu Bundaran|naga|#2f9fb8 #bdeef2 #ffd21f|gt|mahkota,kalung|1.35|Air|4|Tidur di dasar kolam bundaran. Mancurnya itu napas dia.`,
// ===== 3. TANAH ABANG =====
`Tuyul Grosir|tuyul|#c79a5a #3a6b9f #fff|sg|karung|0.9|Dut|1|Nyolongnya minimal selusin, dapet harga.
Juragan Tuyul|tuyul|#a3804a #6a1f2f #ffd21f|ms|kumis,peci,kalung|1.25|Dut|3|Punya dua belas anak buah, tiga ruko, satu utang.
Babi Ngepet Paylater|babi|#e8a0a0 #c86f78 #222|bs|lilin,kartu|1|Dut|1|Ngepet sekarang, bayarnya tiga kali cicilan.
Babi Ngepet Crypto|babi|#d9a92b #9f7416 #222|gg|kacamata,lilin|1.2|Dut|3|Kemarin segede sapi. Hari ini segede marmut.
Manekin Diskon|orang|#f0e0d0 #d63f86 #ffd21f|bs|label,kacamata|1|Dut|1|Diskon tujuh puluh persen, badannya doang.
Gamis Jalan Sendiri|kunti|#2f8f6f #1f5f4b #e9d8b4|sd|label|1.1|Ang|2|Cuma ada bajunya. Orangnya lagi nawar di lantai tiga.
Karung Kentut|karung|#c9a86b #8f7440 #6a8f3a|ko||1|Ang|1|Isinya kaos obral. Sama satu dosa.
Calo Gentayangan|orang|#b88b6a #4a4a4a #ff8a1f|ss|topi,tas-pinggang|1|Dut|1|Boleh Kak, dilihat-lihat dulu Kak, duniawinya Kak.
Bos Calo Gentayangan|orang|#a87c5c #c8202f #ffd21f|mg|kacamata,kalung,kumis|1.2|Dut|2|Punya tiket ke alam sebelah, dua kali lipat harga resmi.
Gunting Ngegas|benda:gunting|#d9dde2 #d7262b #333|mg||0.95|Kta|1|Cekris dulu, ukur belakangan.
Mesin Jahit Begadang|benda:jahit|#2a2a30 #d9a92b #7a4a28|sd||1|Kta|2|Dreddet dreddet jam dua malam. Pesanan seragam belum kelar.
Ular Antrean|ular|#4f9a6a #d6c95a #c8202f|sl||1.1|Dut|2|Panjangnya dari kasir sampai parkiran.
Hantu Kaki Lima|gurita|#c9653b #f0c49a #333|bs|topi|1.05|Dut|1|Kakinya beneran lima. Kabur paling cepet kalau ada penertiban.
Dompet Tipis|benda:dompet|#6b4326 #caa26a #2f8f55|kc||0.85|Dut|1|Dibuka keluar angin. Kadang keluar dia.
Kebaya Brokat|orang|#e8c7a8 #8f2f6a #ffd9ec|ts|konde,selendang|1.1|Kbg|2|Dijahit buat kondangan yang nggak pernah kejadian.
Kelelawar Gudang|kelelawar|#4a3f55 #7f6a8f #e0637d|bt||0.85|Ang|1|Gelantungan di rak paling atas, harga paling bawah.
Ratu Obral|orang|#f3d3b8 #d7262b #ffd21f|gg|mahkota,toa,label|1.3|Dut|4|Satu teriakan "sepuluh ribu tiga" dan semua makhluk nengok.`,
// ===== 4. MONAS =====
`Banaspati Korek|api|#ff8a1f #ffd94a #c8202f|bs||0.8|Api|1|Kecil, panas, suka nyempil di saku jaket.
Banaspati Kompor|api|#ff5a1f #ffc21f #7a1f14|mg|panci|1.05|Api|2|Kalau marah, gas melon ikut habis.
Banaspati Emas|api|#ffb81f #fff3a0 #e8481c|gt|mahkota|1.3|Api|3|Katanya percikan dari lidah api di puncak sana. Katanya dia sendiri.
Ondel-Ondel Nyasar|ondel|#d7262b #f2b705 #2f8f55|ko||1.1|Kta|1|Kepisah dari rombongan sejak lebaran kemarin.
Ondel-Ondel Juragan|ondel|#1f6fb5 #ff5fa2 #ffd21f|mg|kacamata,kumis|1.4|Kta|3|Muterin Monas tiga kali, yang ngikutin kesurupan joget.
Jelangkung Pemandu|jelang|#d9c08a #1f6fb5 #d7262b|bs|topi,toa|1|Ang|1|Datang tak dijemput, pulang minta tip.
Layangan Putus|benda:layangan|#ffd21f #d7262b #1f6fb5|kc||0.95|Ang|1|Diputusin. Bukan benangnya doang.
Layangan Naga|naga|#d7262b #ffd21f #2f8f55|ml||1.15|Ang|3|Naik sendiri tanpa angin. Yang megang benang ikut naik.
Kerak Telor Gosong|benda:wajan|#3a3a3e #e8b04a #c8202f|sg||0.95|Api|1|Dibalik ke arang, lupa diangkat, jadi sakti.
Kuda Delman Mogok|kuda|#a86f42 #3a2416 #d7262b|sc|kalung|1.1|Kbr|1|Udah mati dari dulu, tetep minta istirahat.
Kuda Lumping Kesurupan|kuda|#f4efe2 #222 #ff5fa2|gg|mahkota,bunga|1.15|Api|2|Makan beling buat sarapan. Garing katanya.
Tukang Foto Amatir|orang|#c9a07a #3f5f3a #333|1s|topi,kamera|1|Kta|1|Semua fotonya ada lu-nya, di belakang, blur.
Rusa Ilang|rusa|#b5793f #f0e0c0 #6a4a30|bd||0.95|Kbg|1|Kabur dari taman, nggak ada yang ngaku kehilangan.
Balon Gas Melayang|benda:balon|#ff5fa2 #ffd21f #1f86c9|bs||0.9|Ang|1|Lepas dari tangan anak kecil 1998. Masih naik.
Semut Tugu|serangga|#8f2f1f #5a1a10 #222|mt||0.8|Kbr|1|Antre panjang buat naik ke puncak. Belum nyampe-nyampe.
Patung Kuda Mabok|kuda|#7d9488 #55695f #c9d6cd|td|helm|1.2|Kbr|2|Perunggu asli. Jalannya miring dikit.
Lidah Api Keramat|burung-api|#ffb81f #e8481c #fff3a0|gt|mahkota|1.4|Api|4|Tiap tengah malam, emas di puncak tugu ngulet terus terbang.`,
// ===== 5. GLODOK =====
`Lampion Nyengir|benda:lampion|#d7262b #ffd21f #8f1414|gs||0.9|Api|1|Digantung buat hoki. Hokinya dimakan sendiri.
Lampion Naga|naga|#d7262b #ffb81f #ffe9a0|gg|sayap|1.2|Api|3|Dua ratus lampion nyambung jadi satu, terus laper.
Mpek Lompat|vampir|#a9c9b0 #1f3f7a #d7262b|td|topi-pejabat|1.05|Kbr|1|Saudara jauhnya pocong. Lompatnya sama, kainnya beda.
Mpek Lompat Senior|vampir|#8fb59a #6a1414 #ffd21f|mt|topi-pejabat,kumis|1.25|Kbr|3|Tempelin kertas di jidatnya, dia malah baca isinya.
Kabel Kusut|gurita|#2a2a30 #d7262b #ffd21f|ko||1|Kta|1|Ditaruh rapi di laci. Besoknya begini.
Colokan Setan|benda:colokan|#f4efe2 #333 #ffd21f|kg||0.9|Kta|1|Lu colok dia, lu yang nyala.
TV Semut|benda:tv|#4a3a2e #bfc7cc #d7262b|gd|antena|1|Kta|2|Gambarnya semut semua. Semutnya ngeliatin lu.
Smart TV Kesurupan|benda:tv|#16181d #2fc1c1 #ff5fa2|ml|headset|1.25|Kta|3|Muter film horor sendiri, pemerannya lu, tayangnya besok.
Radio Ronggeng|benda:radio|#b04a2a #e9d8b4 #333|tl|antena|0.95|Ang|1|Cuma dapet satu siaran, dan penyiarnya udah almarhum.
Kucing Hoki Kutukan|kucing|#fff #d7262b #ffd21f|ss|koin,kalung|0.95|Dut|2|Dadah-dadah terus. Yang dipanggil bukan pembeli.
Obat Kuat Lemes|benda:botol|#7a3f1f #ffd21f #d7262b|sd||0.85|Kbg|1|Kadaluarsa 1993. Khasiatnya mulai sekarang.
Kura-Kura Dupa|kura|#6a8f4a #8f6a3a #d9a92b|ts|dupa|1|Kbr|1|Jalannya pelan, tau-tau udah di belakang lu.
Nenek Ramal Kode|orang|#d9b89a #6a2f5f #ffd21f|ss|konde,kartu|1|Dut|2|Ramalannya selalu bener. Telatnya dua hari.
Bakpao Melotot|benda:bakpao|#fbf4e6 #e8c9a0 #d7262b|kg||0.85|Kbg|1|Anget, empuk, ngeliatin balik.
Kaset Mbulet|benda:kaset|#2b2f38 #f2b705 #e9e4d4|bl||0.9|Kta|1|Diputer mundur keluar pesan. Isinya daftar belanja.
Barongsai Lepas|barong|#d7262b #ffd21f #fff|bg|sayap|1.2|Api|2|Di dalemnya harusnya dua orang. Dicek, kosong.
Naga Petak Sembilan|naga|#2f8f55 #ffd21f #d7262b|gg|tanduk,kalung|1.45|Api|4|Tidur melingkar di bawah toko elektronik. Mendengkurnya 220 volt.`,
// ===== 6. KOTA TUA =====
`Noni Onthel|kunti|#fff3d6 #d9a04a #4fa3a5|bs|topi-lebar,bunga|1.05|Kbg|1|Sewa sepeda setengah jam, balikinnya seabad kemudian.
Noni Besar|kunti|#e9d3e6 #a86a2a #7a3f6a|sc|topi-lebar,kalung|1.25|Kbg|3|Masih komplain soal pelayanan hotel tahun 1890.
Kompeni Bangkrut|orang|#f0d0b5 #1f4f8f #ffd21f|sc|topi-segitiga,kumis|1.05|Dut|1|Dulu bawa rempah. Sekarang minjem goceng.
Jenderal Kompeni|orang|#e6c0a5 #8f1f1f #ffd21f|mg|topi-segitiga,kumis,pedang|1.25|Dut|3|Nyuruh-nyuruh terus, yang nurut cuma merpati.
Meriam Batuk|benda:meriam|#4a5058 #7a5a34 #e8481c|ko||1.1|Api|2|Uhuk. Maaf. Uhuk. DUAR.
Merpati Alun-Alun|burung|#cfd3da #8f6fa8 #e8833a|kd||0.8|Ang|1|Lu kasih jagung satu, dia panggil satu RT.
Merpati Kapten|burung|#3f4a5f #c9a92b #e8833a|mg|topi-segitiga|1.15|Ang|2|Komandan langit alun-alun. Serangannya putih, dari atas.
Patung Hidup Beneran|batu|#c9a92b #8f7416 #fff3a0|bs|topi,koper|1.1|Kta|2|Yang lain cat badan. Yang ini nggak bisa dicuci.
Tahanan Bawah Tanah|tengkorak|#d9d0b5 #6a6a6a #333|kc|rantai|1|Air|1|Selnya udah jadi museum. Dia ngira pengunjung itu besukan.
Lonceng Lupa Jam|benda:lonceng|#b98a2a #7a5416 #333|so||1|Kbr|1|Bunyi tiga belas kali. Yang terakhir bisikan.
Buku Tamu Museum|benda:buku|#7a2a1f #f4e9cf #d9a92b|gd||0.95|Kbr|1|Nama lu udah ketulis. Tanggalnya besok.
Lukisan Ngelirik|benda:lukisan|#b98a2a #3f5f4a #e6c0a5|ss||1.1|Kbr|2|Ngelirik ke kiri kalau lu di kiri. Ngelirik ke kanan kalau dompet lu di kanan.
Kunci Karatan|benda:kunci|#a8683a #7a4620 #d9a92b|1c||0.9|Kbr|1|Cocok di semua pintu kecuali yang lu butuhin.
Kapal Karam Kecil|benda:kapal|#7a4f2a #f0e6cf #1f4f8f|kc|bendera|1.1|Air|2|Tenggelam di Sunda Kelapa, muncul di got sebelah.
Cerutu Melayang|asap|#b9b2aa #7a4f2a #ff6a3d|ts|topi-segitiga|1|Api|1|Cuma asap sama gengsi.
Kucing Museum|kucing|#d98a3a #fff #7a4f2a|td|kacamata|0.9|Kbr|1|Kurator sebenernya. Yang manusia cuma asistennya.
Gubernur Jenderal Gentong|botol-raja|#a85a34 #ffd21f #1f4f8f|mg|topi-segitiga,pedang|1.35|Kbr|4|Dulu mau nangkep setan pakai gentong. Salah mantra.`,
// ===== 7. ANCOL =====
`Si Manis Jembatan|kunti|#9fe0d8 #1c1512 #ff6a8d|bs|selendang,bunga|1.1|Air|3|Baik, sopan, cuma nebengnya selalu sampai jembatan doang.
Lele Jumbo Gaib|ikan|#5a5f5a #c9cdb5 #333|kg|kumis|1|Air|1|Dikasih makan pelet sama rahasia warga.
Lele Siluman Warung|ikan|#3f4a55 #e0b04a #d7262b|mt|kumis,panci|1.25|Air|2|Udah dua kali masuk penggorengan, dua kali keluar lagi.
Kepiting Saos Dendam|kepiting|#e0532e #ffb08a #222|mg||0.95|Air|1|Capitnya inget semua orang yang pernah mesen saos padang.
Kepiting Bos Restoran|kepiting|#8f2f5f #ffd21f #222|sg|topi-koki,kumis|1.25|Air|3|Sekarang dia yang milih lu dari akuarium.
Buaya Darat Ancol|buaya|#5f8f4a #d6dfa5 #c8202f|ss|kacamata|1.05|Air|1|Chat-nya "kamu udah makan?" ke empat puluh orang.
Buaya Buntung|buaya|#4a6a55 #c9cfa0 #fff|mt|topi,rantai|1.35|Air|3|Buntungnya gara-gara nantangin speedboat.
Ubur-Ubur Kresek|uburubur|#e6eef2 #ff8fb0 #1f86c9|kd||0.9|Air|1|Nggak ada yang tau dia ubur-ubur atau kantong plastik. Dia juga nggak.
Pelampung Bocor|benda:pelampung|#ff8a1f #fff #d7262b|ko||0.95|Air|1|Psssssst.
Bianglala Jam Dua|benda:bianglala|#ff5fa2 #ffd21f #2fc1c1|bs||1.25|Ang|2|Muter sendiri pas wahana udah tutup. Antreannya tetep ada.
Putri Duyung Magang|duyung|#f0c4a0 #2fa89f #d7462b|bs|bunga|1|Air|2|Shift sore di akuarium, shift malam nenggelemin sandal.
Putri Duyung Diva|duyung|#e6b08a #8f3fa8 #ffd21f|tl|mahkota,kalung|1.2|Air|3|Kontraknya: air hangat, mutiara, sama sesajen diet.
Gurita Parkir|gurita|#8f5fc9 #e0c9ff #333|sg|rompi,peluit|1.1|Air|1|Terus, terus, kiri dikit, OP. Dua ribu. Kali delapan tangan.
Badut Pantai Sepi|orang|#fff #ff8a1f #1f86c9|kg|hidung-badut,balon|1.1|Ang|2|Lucu kok. Sumpah. Kenapa pada lari.
Pasir Nyelip|karung|#e6cf9a #c9a86b #7a5a34|bs||0.85|Kbr|1|Udah mandi tiga kali, masih ada.
Kelapa Bakar Dendam|gundul|#3a2a20 #1c1512 #ff6a3d|mg|api-kepala|1|Api|1|Dibakar dua jam buat seribu like.
Nyi Ombak Utara|naga|#1f9f8f #d6fff2 #ffd21f|gs|mahkota,selendang|1.45|Air|4|Sepupunya yang di selatan lebih terkenal. Jangan dibahas.`,
// ===== 8. GBK SENAYAN =====
`Pocong Liga|pocong|#fff #d7262b #222|mg|syal|1.05|Kbr|1|Heading paling bahaya se-Asia Tenggara. Soalnya nggak bisa nendang.
Pocong Kapten|pocong|#d7262b #fff #ffd21f|gg|syal,mahkota|1.25|Kbr|3|Ban kaptennya kain pengikat cadangan.
Suporter Tribun Kosong|orang|#c99a6b #d7262b #fff|to|toa,syal|1.05|Api|1|Pertandingan udah selesai 1986. Nyanyinya belum.
Wasit Masuk Angin|orang|#b9d6a9 #222 #ffd21f|ko|kartu,peluit|1.05|Ang|1|Semua keputusannya kartu kuning. Termasuk ke angin.
Bola Menggelinding|benda:bola|#fff #222 #d7262b|bg||0.8|Ang|1|Ditendang keluar stadion, pulang bawa temen.
Bola Api Santet|api|#ff6a1f #fff #222|mt|helm|1.1|Api|2|Tendangan bebas tanpa penendang. Kipernya trauma.
Genderuwo Gym|wowo|#5a3a24 #c99a6b #d7262b|bg|ikat-kepala|1.15|Kbr|1|Ngangkat barbel sambil ngangkat diri sendiri di story.
Genderuwo Binaraga|wowo|#3a2a3f #b98a6a #ffd21f|ms|kacamata,kalung|1.4|Kbr|3|Bulunya dikuncir tiap latihan pundak.
Toa Stadion|benda:toa|#d9dde2 #d7262b #333|ko||1|Ang|1|Kepada pemilik motor bebek, ditunggu di alam sebelah.
Tribun Goyang|batu|#c9624a #8f3f2f #fff|sg|syal|1.2|Kbr|2|Goyangnya bukan karena penonton.
Jogger Abadi|orang|#d6a98a #2fc1c1 #ff5fa2|kl|headset,ikat-kepala|1|Ang|1|Bilang satu puteran lagi sejak 2011.
Burung Hantu Senayan|burung|#8a6a4a #e9d8b4 #ffb81f|gd|kacamata|1|Ang|2|Udah hantu, burung pula. Dobel.
Botol Tumbler Terbang|benda:tumbler|#2fc1c1 #16181d #fff|mg||0.9|Air|1|Ketinggalan di matras yoga, balik nyari pemilik.
Peluit Panjang|benda:peluit|#ffd21f #222 #d7262b|so||0.85|Ang|1|Priiiiiiit-nya dari babak kedua 1979.
Trofi Kutukan|benda:trofi|#ffc83a #b98500 #d7262b|gg|syal|1.1|Dut|2|Siapa yang megang, tahun depannya degradasi.
Maung Senayan|macan|#ff9a2f #2a1a10 #fff|mg|tanduk,sayap|1.45|Api|4|Auman tujuh puluh tujuh ribu orang, dari satu mulut.`,
// ===== 9. CASABLANCA =====
`Kunti Klakson Tiga Kali|kunti|#f2e6e6 #1a1010 #c8202f|ms|lampu|1.1|Ang|1|Lu nggak klakson? Oke. Dia ikut sampai rumah.
Kunti Merah Terowongan|kunti|#c8202f #140c0c #ffd21f|gt|sayap|1.3|Ang|3|Levelnya udah bukan nakutin. Levelnya ngurus STNK lu.
Motor Mati Lampu|benda:motor|#2f3a4a #d7262b #ffd21f|1d||1.05|Kta|2|Jalan sendiri, sein kiri, belok kanan.
Motor Knalpot Neraka|benda:motor|#171a1f #ff5a1f #d9dde2|mg|tanduk,api-kepala|1.25|Api|3|Brebetnya kedengeran sampai dua alam.
Ojol Gaib|orang|#b9c9b0 #2f8f55 #222|bs|helm,tas-kotak|1.05|Kta|1|Sesuai aplikasi ya, Kak. Titiknya kok di kuburan.
Ojol Bintang Lima|orang|#a9c0d6 #1f5f3a #ffd21f|sg|helm,tas-kotak,sayap|1.2|Kta|2|Nembus macet beneran. Nembus.
Paku Jalanan|benda:paku|#9aa3ad #6a727c #d7262b|mt||0.85|Kta|1|Lahirnya selalu lima puluh meter sebelum tukang tambal ban.
Macet Abadi|benda:mobil|#c9cfd6 #d7262b #222|sc||1.15|Kta|2|Satu mobil, tapi rasanya empat kilo.
Kuyang Shift Malam|kuyang|#e6c0a5 #1c1512 #d9556a|gt||1|Ang|1|Badannya ditinggal di kantor biar absennya tetep masuk.
Kuyang Work From Anywhere|kuyang|#d9a98a #5a2b6e #2fc1c1|bl|headset,kacamata|1.15|Ang|3|Kepalanya di Kuningan, badannya di Bali.
Karbon Monster|asap|#4a4f55 #2a2d33 #ff8a1f|ms|masker|1.15|Kta|1|Kualitas udara hari ini: dia.
Genangan Misterius|cair|#6a6450 #a89f7a #3a382c|1o||1|Air|1|Keliatannya semata kaki. Motor ketiga yang percaya.
Lubang Nganga|benda:lubang|#3f4248 #1a1b1f #ffd21f|gg||1|Kbr|1|Ditambal Senin, bangkit Selasa.
Helm Bau Apek|benda:helm|#3a3f8f #c9cfd6 #6a8f3a|sl||0.85|Ang|1|Helm cadangan. Dipakai sekali, baunya ikut selamanya.
Sinyal Ilang|benda:hp|#22252c #2fc1c1 #d7262b|kc|antena|1|Kta|2|Ilang tiap masuk terowongan. Dia yang makan.
Raja Terowongan|wowo|#1f1a2a #6a5a8f #ff5a1f|gg|tanduk,mahkota,rantai|1.5|Kbr|4|Yang bikin gema di terowongan. Kadang jawabannya beda sama teriakan lu.`,
// ===== 10. BLOK M =====
`Anak Nongkrong 1985|orang|#c99a7a #3a5fa8 #ff8a1f|sl|kacamata,radio|1.05|Kta|1|Masih nunggu gebetan di depan plaza. Plazanya udah ganti tiga kali.
Lupus Kesiangan|orang|#d6ab88 #ff5fa2 #2fc1c1|bs|tas,permen|1|Kta|2|Permen karetnya dari zaman kaset, masih ada rasanya.
Bus Kota Ngebut|benda:bus|#ff8a1f #e9ecef #222|ml||1.2|Kta|2|Berhentinya dua detik. Turun kaki kiri dulu, Bang.
Kondektur Receh|orang|#b5835f #7a8f9f #ffd21f|mo|topi,koin|1.05|Dut|1|Ongkosnya, Kak. Yang belakang, Kak. Yang almarhum, Kak.
Kondektur Lintas Alam|orang|#9fb5a5 #5f2f6a #ffd21f|gg|topi,koin,sayap|1.2|Dut|3|Transit di Blok M, lanjut alam baka, tarif sama.
Gultik Kuah Setan|benda:mangkok|#f4efe2 #b5541f #2f8f55|kl||0.9|Api|1|Dagingnya dikit, dendamnya banyak.
Sate Taichan Nangis|benda:sate|#f6e6d0 #d7262b #c99a5a|kc||1|Api|2|Sambelnya bikin dia sendiri nangis.
Komik Bekas Kutukan|benda:buku|#ffd21f #fff #d7262b|bl|label|0.95|Kta|1|Halaman terakhirnya sobek. Selalu halaman terakhir.
Speaker Koplo|benda:speaker|#222 #d9dde2 #ff5fa2|mo||1.15|Ang|2|Tak dung tak dung, arwah tetangga ikut goyang.
Sound Horeg Gaib|benda:speaker|#3a1a5f #2fc1c1 #ffd21f|gg|lampu,sayap|1.5|Ang|3|Kaca tetangga pecah, hujan batal, kuburan bangun.
Monyet Terminal|monyet|#8a5a34 #e0b48a #d7262b|bg|topi|0.95|Dut|1|Topengnya dicopot, mukanya lebih serem.
Lutung Preman|monyet|#2a2a30 #b98a6a #ffd21f|ms|kalung,rompi|1.2|Dut|2|Uang keamanan. Keamanan dari siapa? Dari dia.
Kecoa Terbang|serangga|#7a3f1f #4a2410 #e9c08a|kd|sayap|0.85|Ang|1|Semua berani, sampai dia buka sayap.
Arcade Koin Terakhir|benda:arcade|#1f6fb5 #ffd21f #ff5fa2|gs||1.15|Dut|2|Capitannya lemes cuma pas giliran lu.
Ban Bocor Halus|benda:ban|#22252a #7a828c #ffd21f|sc||0.95|Ang|1|Ban bocor halus. Paginya kempes, sorenya sok kuat.
Ratu Lintas Melawai|macan|#171a1f #ff5fa2 #ffd21f|gs|mahkota,selendang,kacamata|1.4|Kta|4|Yang punya malam di sini dia. Lampu jalan nyala kalau dia lewat.`,
// ===== 11. JERUK PURUT =====
`Kepala Ketinggalan|buntung|#e6dfcf #3a3f4a #c8202f|ko|lentera|1.1|Kbr|2|Kepalanya ditenteng biar nggak ketinggalan di angkot lagi.
Kepala Dobel|buntung|#d9cdb5 #5a1f2f #ffd21f|gg|lentera,mahkota|1.3|Kbr|3|Nemu kepala lama, males ngembaliin yang baru.
Pocong Sultan|pocong|#ffe9a8 #c9961f #7a1f2f|sg|mahkota,kacamata,kalung|1.25|Dut|3|Kafannya sutra, tali pocongnya emas 24 karat.
Nisan Typo|benda:nisan|#a9b0b5 #6f787e #4a7a3a|mc||1|Kbr|1|Namanya salah tulis. Dia nggak bisa tenang sampai direvisi.
Kamboja Gugur|pohon|#8f7a66 #fff3f0 #ffd94a|ts|bunga|1.05|Kbg|1|Cantik kalau siang. Kalau malam, cantiknya ngikutin.
Kamboja Sesepuh|pohon|#5f5048 #ff9fc0 #fff|gs|bunga,selendang|1.4|Kbg|3|Umurnya lebih tua dari pemakamannya.
Jerangkong Joget|tengkorak|#fff8e6 #ff5fa2 #222|bg|headset,bunga|1.05|Kbr|1|Tulangnya bunyi sendiri, jadi nggak butuh musik.
Jerangkong DJ|tengkorak|#e6f7f5 #2fc1c1 #ff5fa2|gl|headset,kacamata,rantai|1.2|Ang|3|Drop-nya bikin dua baris makam kebangun.
Cacing Kremi Raksasa|ular|#e0a0a0 #f2cfc4 #8f5a5a|to||1|Kbr|1|Nama ilmiahnya ada. Nama panggilannya Kremi.
Gagak Notaris|burung|#1c1d24 #3f4250 #ffd21f|sd|kacamata,dasi|1|Kbr|2|Ngurus warisan. Yang dapet selalu dia.
Kembang Tujuh Rupa|benda:bunga|#d63f86 #ffd21f #fff|bs||0.95|Kbg|1|Kurang satu rupa. Dia nyari rupa lu.
Kembang Tujuh Puluh Rupa|benda:bunga|#8f3fc9 #ff6a3d #b8ffb0|sg|mahkota|1.25|Kbg|2|Update versi terbaru. Ukurannya dua giga.
Dukun Gagal|orang|#c99a7a #2a2a30 #d7262b|kg|blangkon,dupa,kumis|1.1|Api|2|Mau manggil setan, kepanggil dirinya sendiri.
Kabut Jam Tiga|asap|#dfe8ea #9fb5bd #1f86c9|td||1.15|Air|1|Dateng pelan, duduk di dada, buka obrolan berat.
Nyamuk Kuburan|serangga|#4a4f5a #9aa3ad #d7262b|kd|sayap,sedotan|0.85|Ang|1|Nguingnya pas di kuping, pas lu udah nyaman.
Mbah Buyut Demit|barong|#f4efe2 #c8202f #ffd21f|gg|mahkota,tanduk,bunga|1.5|Kbr|4|Semua demit Jakarta manggil dia Mbah. Dia lupa nama lu, tapi inget salah lu.`,
];

// Jurus: [nama, daya, akurasi, efek]. efek: heal, atk+, def+, def-, atk-, angin(luka tiap giliran), macet(bisa gagal gerak), duit
const JURUS_EL = {
  Api: [['Ciprat Minyak Panas', 45, 100], ['Sambel Setan', 68, 92], ['Kompor Meleduk', 95, 80], ['Manas-manasin', 0, 100, 'atk+']],
  Air: [['Ciprat Got', 45, 100], ['Galon Tumpah', 68, 92], ['Banjir Kiriman', 95, 80], ['Kompres Anget', 0, 100, 'heal']],
  Kbg: [['Lempar Melati', 45, 100], ['Serbuk Gatel', 68, 92], ['Hujan Tujuh Rupa', 95, 80], ['Aroma Terapi', 0, 100, 'heal']],
  Kbr: [['Lempar Tanah Merah', 45, 100], ['Timbun Gorong-gorong', 68, 92], ['Gempa Lokal', 95, 80], ['Pura-pura Mati', 0, 100, 'def+']],
  Ang: [['Tiup Kuduk', 45, 100], ['Puting Beliung Kipas', 68, 92], ['Badai AC Sentral', 95, 80], ['Kasih Masuk Angin', 0, 95, 'angin']],
  Dut: [['Lempar Receh', 45, 100], ['Tagihan Dadakan', 68, 92], ['Inflasi Brutal', 95, 80], ['Nyogok Wasit', 0, 100, 'def-']],
  Kta: [['Klakson Telolet', 45, 100], ['Serempet Spion', 68, 92], ['Macet Total', 95, 80], ['Tutup Jalan Hajatan', 0, 95, 'macet']],
};
const JURUS_KHAS = {
  kunti: 'Ketawa Jam Tiga Pagi', pocong: 'Lompat Karung', tuyul: 'Colong Receh', wowo: 'Ketek Maut', kuyang: 'Kepala Copot',
  api: 'Cium Panas', babi: 'Seruduk Lilin', jelang: 'Datang Tak Dijemput', tengkorak: 'Tulang Rusuk Bumerang', ikan: 'Tampar Kumis',
  buaya: 'Gombal Maut', ular: 'Belit Cicilan', burung: 'Bom Putih', 'burung-api': 'Sayap Emas', kucing: 'Cakar Sofa', pohon: 'Sabet Akar',
  payung: 'Buka Payung Dalem Rumah', gundul: 'Glundung Mesem', asap: 'Batuk Berjamaah', orang: 'Tatapan Kosong', monyet: 'Rebut Kacamata',
  kepiting: 'Capit Dendam', tikus: 'Gigit Kabel', kuda: 'Jaranan Kesurupan', ondel: 'Goyang Ondel', tangan: 'Jewer Gaib',
  kelelawar: 'Gelantungan Kaget', barong: 'Caplok Barong', benda: 'Bergerak Sendiri', gurita: 'Gampar Delapan Kali', naga: 'Sembur Naga',
  macan: 'Cakar Nekat', kodok: 'Lidah Pel', cair: 'Ciprat Muka', batu: 'Ketiban Patung', karung: 'Timpuk Karung', vampir: 'Lompat Kaku',
  kura: 'Sundul Batok', uburubur: 'Setrum Kresek', duyung: 'Nada Tinggi', anjing: 'Gigit Betis', serangga: 'Nguing Di Kuping', rusa: 'Sruduk Manja',
  buntung: 'Lempar Kepala', 'botol-raja': 'Titah Gentong',
};
const JURUS_UMUM = ['Tampol', 'Senggol', 'Ngagetin', 'Nyelonong', 'Sleding', 'Jitak'];

const DEMIT = [];
DEMIT_RAW.forEach((blok, area) => blok.trim().split('\n').forEach(b => {
  const [n, bentuk, w, mm, ak, uk, el, r, d] = b.split('|');
  const [arch, varian] = bentuk.split(':');
  DEMIT.push({ id: DEMIT.length, n, arch, varian: varian || '', w: w.split(' '), mata: mm[0], mulut: mm[1], ak: ak ? ak.split(',') : [], uk: +uk, el, r: +r, evo: 0, jadi: -1, asal: [], d, area });
}));

// Berubah bentuk: nama|level|nama, atau nama|level|nama|level|nama buat yang berubah dua kali
const UBAH = `Tuyul Receh|10|Tuyul E-Wallet|24|Juragan Tuyul
Pocong Magang|10|Pocong Lembur|25|Pocong Sultan
Kunti Magang|10|Kunti Karaoke|26|Kunti Merah Terowongan
Banaspati Korek|11|Banaspati Kompor|27|Banaspati Emas
Skuter Tanpa Sopir|19|Motor Mati Lampu|29|Motor Knalpot Neraka
Cacing Kremi Raksasa|28|Ular Antrean|43|Layangan Naga
Kembang Tujuh Rupa|29|Kembang Tujuh Puluh Rupa|41|Kamboja Sesepuh
Toa Stadion|33|Speaker Koplo|43|Sound Horeg Gaib
Kabel Kusut|45|TV Semut|50|Smart TV Kesurupan
Ubur-Ubur Kresek|52|Putri Duyung Magang|57|Putri Duyung Diva
Tikus Rel|9|Tikus Kepala Stasiun
Arwah Ketinggalan Kereta|11|Mbak Peron Empat
Gundul Kelapa|13|Gundul Kelapa Muda
Mbok Jamu Gaib|14|Mbok Jamu Premium
Beringin Kepo|15|Beringin Ketua Arisan
Kucing Tiga Setengah Nyawa|16|Kucing Hoki Kutukan
Noni Kebon|22|Nyai Melati Komplek
Ojol Gaib|18|Ojol Bintang Lima
Kuyang Shift Malam|22|Kuyang Work From Anywhere
Kunti Klakson Tiga Kali|24|Kunti Merah Terowongan
Air Mancur Ngambek|20|Air Mancur Baper
Merpati Pos Gaib|20|Merpati Kapten
Patung Pegel|21|Patung Hidup Beneran
Kunti Konten|24|Kunti Centang Biru
Budak Korporat|24|VP Korporat Gaib
Pocong Car Free Day|32|Pocong Kapten
Jelangkung Pemandu|24|Jelangkung Eskalator
Kuda Delman Mogok|25|Kuda Lumping Kesurupan
Layangan Putus|27|Layangan Naga
Ondel-Ondel Nyasar|28|Ondel-Ondel Juragan
Jerangkong Joget|32|Jerangkong DJ
Kamboja Gugur|33|Kamboja Sesepuh
Kepala Ketinggalan|34|Kepala Dobel
Bola Menggelinding|33|Bola Api Santet
Pocong Liga|36|Pocong Kapten
Genderuwo Gym|37|Genderuwo Binaraga
Gultik Kuah Setan|38|Sate Taichan Nangis
Monyet Terminal|38|Lutung Preman
Anak Nongkrong 1985|38|Lupus Kesiangan
Kondektur Receh|40|Kondektur Lintas Alam
Tuyul Grosir|42|Juragan Tuyul
Calo Gentayangan|42|Bos Calo Gentayangan
Manekin Diskon|42|Manekin Kedip
Babi Ngepet Paylater|43|Babi Ngepet Crypto
Lampion Nyengir|46|Lampion Naga
Mpek Lompat|47|Mpek Lompat Senior
Merpati Alun-Alun|49|Merpati Kapten
Noni Onthel|50|Noni Besar
Kompeni Bangkrut|50|Jenderal Kompeni
Lele Jumbo Gaib|53|Lele Siluman Warung
Kepiting Saos Dendam|54|Kepiting Bos Restoran
Buaya Darat Ancol|54|Buaya Buntung`;
UBAH.split('\n').forEach(b => { const p = b.split('|'), id = n => DEMIT.findIndex(d => d.n === n); for (let i = 0; i + 2 < p.length; i += 2) { const a = id(p[i]), c = id(p[i + 2]); DEMIT[a].evo = +p[i + 1]; DEMIT[a].jadi = c; DEMIT[c].asal.push(a); } });

// Statistik dasar: tergantung bentuk, kelangkaan, sama "nasib" (hash nama)
const CONDONG = { // hp, atk, def, spd
  kunti: [0, 4, -4, 8], pocong: [8, 2, 6, -8], tuyul: [-6, 2, -4, 14], wowo: [14, 10, 4, -14], kuyang: [-6, 10, -6, 10], api: [-4, 14, -6, 4],
  babi: [8, 6, 2, 0], tengkorak: [-6, 8, 2, 4], buaya: [8, 10, 6, -8], ular: [2, 6, 0, 6], burung: [-6, 4, -4, 16], pohon: [14, 0, 10, -14],
  batu: [8, 2, 16, -16], kura: [10, -2, 18, -18], naga: [8, 10, 4, 6], macan: [4, 12, 0, 10], benda: [4, 2, 8, -4], asap: [6, 4, -2, 2],
  kepiting: [0, 6, 12, -6], kelelawar: [-4, 4, -4, 14], tikus: [-4, 4, -2, 12], kucing: [-4, 6, -4, 14], ondel: [12, 4, 8, -10], barong: [10, 10, 6, 0],
};
DEMIT.forEach(d => {
  let h = 7; for (const ch of d.n) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const c = CONDONG[d.arch] || [2, 2, 2, 2], b = [0, 50, 62, 74, 88][d.r];
  d.dasar = c.map((v, i) => Math.round(b + v + ((h >>> (i * 5)) % 9) - 4));
});

const WILAYAH = [
  { n: 'Manggarai', lv: [2, 4], x: 112, z: 75, box: [92, 44, 168, 108], arena: [112, 76, Math.PI / 2], warung: [101, 60, 0], halte: [119, 101], bos: [119, 89], warna: '#b9aa94',
    juragan: 'Bang Jali', gelar: 'Juragan Peron', gaya: { baju: '#1f6fb5', celana: '#2b2f38', topi: 'topi', kumis: 1 },
    buka: 'Woi, hati-hati celah peron. Mau lewat? Kalahin demit gua dulu.', kalah: 'Waduh, ketinggalan kereta gua. Nih stempelnya, lu sah.' },
  { n: 'Menteng', lv: [5, 8], x: 72, z: 14, box: [46, -15, 100, 43], arena: [72, 21, Math.PI], warung: [55, 31, 0], halte: [88, 39], bos: [85, 20], warna: '#7fa35e',
    juragan: 'Tante Mirna', gelar: 'Juragan Komplek', gaya: { baju: '#d63f86', celana: '#f4efe2', rambut: 'sanggul', kacamata: 1 },
    buka: 'Kamu warga sini bukan? Lapor RT dulu. Atau lapor ke demit Tante.', kalah: 'Ya ampun. Jangan cerita-cerita di grup komplek ya.' },
  { n: 'Bundaran HI', lv: [13, 16], x: 0, z: 30, box: [-25, -15, 25, 76], arena: [0, 54, Math.PI], warung: [19, 61, 0], halte: [-15, 66], bos: [13, 48], warna: '#a9a59c',
    juragan: 'Kak Salsa', gelar: 'Seleb Uji Nyali', gaya: { baju: '#ffd21f', celana: '#222', rambut: 'panjang', kulit: '#e8bb95' },
    buka: 'Hai guys, hari ini aku mau duel sama orang random di bundaran.', kalah: 'Guys, ini nggak akan aku upload.' },
  { n: 'Tanah Abang', lv: [35, 38], x: -98, z: -42, box: [-119, -68, -70, -28], arena: [-97, -33, Math.PI], warung: [-76, -36, -Math.PI / 2], halte: [-109, -13], bos: [-85, -33], warna: '#b5a387',
    juragan: 'Mak Onah', gelar: 'Juragan Grosir', gaya: { baju: '#2f8f55', celana: '#1f5f3a', hijab: '#f2b705' },
    buka: 'Beli satu boleh, beli selusin lebih murah. Kalah satu? Nggak ada retur!', kalah: 'Yaudah, harga temen. Ambil stempelnya.' },
  { n: 'Monas', lv: [17, 20], x: 0, z: -60, box: [-44, -104, 44, -16], arena: [0, -38, Math.PI], warung: [21, -37, 0], halte: [-20, -32], bos: [11, -44], warna: '#6f9a4f',
    juragan: 'Pak Gundono', gelar: 'Satpam Tugu', gaya: { baju: '#2b3a55', celana: '#1a2438', topi: 'topi', kumis: 1 },
    buka: 'Dilarang injak rumput. Dilarang nangkep demit. Kecuali menang.', kalah: 'Silakan. Tapi rumputnya tetep jangan diinjak.' },
  { n: 'Glodok', lv: [39, 42], x: -32, z: -135, box: [-62, -158, -7, -112], arena: [-11, -135, -Math.PI / 2], warung: [-14, -119, 0], halte: [11, -122], bos: [-15, -145], warna: '#a98f80',
    juragan: 'Ci Lani', gelar: 'Juragan Elektronik', gaya: { baju: '#d7262b', celana: '#333', rambut: 'bob', kacamata: 1 },
    buka: 'Garansi toko tujuh hari. Kalau kalah duel, nggak ada garansi.', kalah: 'Barang bagus lu. Nih stempel, ori.' },
  { n: 'Kota Tua', lv: [43, 46], x: -30, z: -202, box: [-62, -232, -7, -176], arena: [-30, -198, Math.PI], warung: [-53, -192, 0], halte: [-10, -181], bos: [-18, -203], warna: '#b9a58f',
    juragan: 'Mas Bram', gelar: 'Cosplayer Kompeni', gaya: { baju: '#1f4f8f', celana: '#f4efe2', topi: 'segitiga' },
    buka: 'Foto bareng sepuluh ribu. Duel gratis, tapi sakit.', kalah: 'Aduh, kumis palsu saya copot.' },
  { n: 'Ancol', lv: [46, 50], x: 70, z: -252, box: [30, -290, 124, -241], arena: [64, -254, Math.PI], warung: [44, -248, 0], halte: [84, -226], bos: [78, -250], warna: '#c2a873',
    juragan: 'Bang Togar', gelar: 'Penjaga Pantai', gaya: { baju: '#ff8a1f', celana: '#d7262b', rambut: 'cepak', kacamata: 1 },
    buka: 'Jangan berenang lewat batas! Batasnya? Aku!', kalah: 'Hanyut aku, Bah. Ambil stempel ini.' },
  { n: 'GBK Senayan', lv: [26, 30], x: -75, z: 128, box: [-112, 94, -40, 176], arena: [-75, 103, 0], warung: [-98, 100, 0], halte: [-48, 99], bos: [-62, 102], warna: '#a9a08f',
    juragan: 'Coach Dedi', gelar: 'Pelatih Demit', gaya: { baju: '#d7262b', celana: '#fff', topi: 'topi' },
    buka: 'Formasi 4-4-2. Empat pocong, empat tuyul, dua cadangan. Kick off!', kalah: 'Priiit. Full time. Mainnya bagus.' },
  { n: 'Casablanca', lv: [9, 12], x: 60, z: 140, box: [26, 118, 100, 160], arena: [45, 140, Math.PI / 2], warung: [37, 126, 0], halte: [30, 153], bos: [49, 150], warna: '#8f9094',
    juragan: 'Rio', gelar: 'Anak Motor Tengah Malam', gaya: { baju: '#222', celana: '#3a5fa8', rambut: 'jabrik' },
    buka: 'Udah klakson tiga kali belum? Belum? Waduh. Duel dulu deh.', kalah: 'Mogok gua. Mogok mental.' },
  { n: 'Blok M', lv: [31, 34], x: -35, z: 222, box: [-72, 204, -6, 262], arena: [-35, 219, 0], warung: [-61, 226, 0], halte: [-13, 205], bos: [-22, 222], warna: '#a39a90',
    juragan: 'Kak Vino', gelar: 'Raja Nongkrong', gaya: { baju: '#8f3fc9', celana: '#222', rambut: 'jabrik', kacamata: 1 },
    buka: 'Santai, duduk dulu, ngopi dulu. Abis itu gua bantai.', kalah: 'Gila sih. Bayarin kopi gua ya sekalian.' },
  { n: 'Jeruk Purut', lv: [21, 25], x: 72, z: 248, box: [42, 222, 104, 284], arena: [72, 249, 0], warung: [49, 228, 0], halte: [90, 205], bos: [81, 245], warna: '#5f7a48',
    juragan: 'Mbah Karso', gelar: 'Juru Kunci', gaya: { baju: '#3a2a20', celana: '#222', topi: 'blangkon', kumis: 1, rambutW: '#ddd' },
    buka: 'Sing penting wani, Le, Nduk. Wani duel?', kalah: 'Hehehe. Kamu sudah pantas ketemu Pak RW.' },
];
const PAK_RW = { juragan: 'Pak RW', gelar: 'Penguasa Alam Gaib', gaya: { baju: '#c9961f', celana: '#3a2a20', topi: 'peci', kumis: 1, kacamata: 1, kulit: '#8fb59a' },
  buka: 'Dua belas stempel lengkap? Bagus. Tinggal tanda tangan saya. Syaratnya: menang.', kalah: 'Sah. Mulai malam ini, kamu Juragan Demit se-Jakarta. Iuran tetap jalan ya.' };

const OMONGAN = [
  ['Permisi, ini antre apa ya?', 'Pintu sebelah sini, Pak!', 'Tadi ada yang bisikin jadwal kereta.', 'Peron berapa sih?', 'Itu orang ngobrol sama siapa, sih?'],
  ['Rumah itu kosong, tapi lampunya nyala.', 'Jangan berisik, lagi tidur siang.', 'Pohon itu kayaknya nguping.'],
  ['Fotoin dong, yang keliatan patungnya.', 'Muter bundaran udah tiga kali.', 'Ada yang lihat lift lantai 14?'],
  ['Boleh Kak, dilihat dulu Kak!', 'Tiga seratus, tiga seratus!', 'Kembalian gua mana?'],
  ['Naik ke atas antrenya dua jam.', 'Kerak telor, Kak?', 'Apinya kok kayak kedip ya.'],
  ['Kabelnya asli, Bos.', 'TV-nya nyala sendiri tuh.', 'Cari apa? Ada semua.'],
  ['Sewa sepedanya, Kak?', 'Museumnya tutup, tapi ada yang dadah.', 'Cekrek. Loh, siapa di belakang?'],
  ['Airnya anget, tapi kok ada tangan.', 'Jangan berdiri di jembatan sendirian.', 'Tikar, Kak, tikar!'],
  ['Satu putaran lagi!', 'Skornya berapa?', 'Stadion kosong kok rame ya.'],
  ['Udah klakson belum?', 'Di dalem sinyal ilang.', 'Ini macet apa parkir?'],
  ['Gultik, Kak, gultik!', 'Busnya udah lewat dari 1990.', 'Nongkrong dulu sini.'],
  ['Jangan nunjuk-nunjuk.', 'Kalau dipanggil, jangan nengok.', 'Itu siapa yang nenteng... nggak jadi.'],
];
const MANTRA = [
  'Masuk kendi, masuk kendi! Di luar panas, di dalem ada AC!',
  'Hompimpa alaium gambreng, setan iseng masuk gentong!',
  'Yang tenang ya, Bos. Wifi-nya kenceng di dalem.',
  'Sim salabim, KTP-nya mana? Nggak ada? Masuk!',
  'Satu, dua, tiga, tarik! Kiri dikit, kiri dikit, OP!',
  'Kontrakan baru nih, bebas banjir, dekat stasiun!',
];
const PENANTANG = [
  ['Dukun Online', 'Testimoni gua bintang lima semua. Cobain.'], ['Anak Indigo Baru', 'Gua bisa lihat kekalahan lu.'], ['Bocah Warnet', 'By one sini, by one!'],
  ['Pawang Hujan', 'Cerah kalau gua menang.'], ['Mahasiswa Skripsi', 'Judul gua: pengaruh demit terhadap kelulusan.'], ['Ronda Pos 3', 'Siapa di situ? Demit ya? Duel!'],
  ['Kolektor Batu Akik', 'Lihat cincin gua. Silau kan? Sama demit gua juga.'], ['Abang Parkir', 'Tadi nggak ada orang, sekarang ada gua. Duel, dua ribu.'],
];
const BARANG = {
  kendi: { n: 'Kendi Tanah Liat', h: 50, k: 1, d: 'Kendi standar. Setannya ketarik kalau lagi lemes.', w: ['#c4683c', '#8f4526'] },
  kuning: { n: 'Kendi Kuningan', h: 160, k: 1.7, d: 'Lebih sakti, bisa dipakai ngaca.', w: ['#e0a92e', '#9a6c12'] },
  keramat: { n: 'Kendi Keramat', h: 480, k: 3, d: 'Dapet dari sumur tua. Setan langka pun ketarik.', w: ['#2f8f7a', '#f0d27a'] },
  kembang: { n: 'Kembang Tujuh Rupa', h: 40, heal: 60, d: 'Nambah 60 tenaga satu demit.' },
  kopi: { n: 'Kopi Item Sesajen', h: 110, heal: 999, d: 'Tenaga satu demit langsung penuh.' },
  menyan: { n: 'Kemenyan Melek', h: 150, bangun: 1, d: 'Bangunin demit yang udah tepar.' },
};
// Urutan jalan cerita: dari yang paling deket Manggarai sampai yang paling jauh. Makin jauh, makin tinggi levelnya.
const URUT = [0, 1, 9, 2, 4, 11, 8, 10, 3, 5, 6, 7], KE = WILAYAH.map((_, i) => URUT.indexOf(i)), AWAL = [101, 77];
function levelDi(i, x, z) { // level dasar setan di satu titik: pinggir yang deket rumah lebih cetek
  const w = WILAYAH[i], b = w.box, dx = Math.max(b[0] - AWAL[0], 0, AWAL[0] - b[2]), dz = Math.max(b[1] - AWAL[1], 0, AWAL[1] - b[3]), a = Math.hypot(dx, dz), c = Math.max(...[[0, 1], [0, 3], [2, 1], [2, 3]].map(q => Math.hypot(b[q[0]] - AWAL[0], b[q[1]] - AWAL[1])));
  return w.lv[0] + Math.min(1, Math.max(0, (Math.hypot(x - AWAL[0], z - AWAL[1]) - a) / (c - a || 1))) * (w.lv[1] - w.lv[0]);
}
const lvBos = i => WILAYAH[i].lv[1] + (KE[i] ? 1 : 0);
