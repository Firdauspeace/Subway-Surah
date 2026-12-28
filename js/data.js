// Kandungan: ayat, hukum tajwid, soalan, huruf dan misi.
// Rakaman audio/ayat1.mp3 hingga ayat7.mp3 (Aaqib Azeez, CC0).
export const ADA_BACAAN = true;
export const HUKUM = {
  syam: { nama: 'Lam syamsiyah', warna: '#a84a00', erti: 'Lam pada “al” tidak dibaca. Terus masuk ke huruf selepasnya, dan huruf itu bersabdu.' },
  qama: { nama: 'Lam qamariyah', warna: '#0f56b3', erti: 'Lam pada “al” dibaca jelas dengan sukun.' },
  mad: { nama: 'Mad', warna: '#b0156b', erti: 'Bacaan dipanjangkan.' },
  izhar: { nama: 'Izhar', warna: '#0a7440', erti: 'Dibaca jelas tanpa dengung.' },
  lam: { nama: 'Lam Allah', warna: '#5b3fa8', erti: 'Lam pada lafaz Allah dibaca nipis selepas baris bawah.' },
};
const aridh = 'Mad ‘aridh lissukun ketika berhenti: 2, 4 atau 6 harakat.';
// [teks, hukum, nota]
export const AYAT = [
  { w: [['بِسْمِ'], ['ٱللَّهِ', 'lam', 'Selepas baris bawah, lam pada lafaz Allah dibaca nipis (tarqiq).'], ['ٱلرَّحْمَٰنِ', 'syam', 'Lam bertemu ra. Lam tidak dibaca, ra bersabdu.'], ['ٱلرَّحِيمِ', 'mad', aridh]], ms: 'Dengan nama Allah, Yang Maha Pemurah, lagi Maha Mengasihani.' },
  { w: [['ٱلْحَمْدُ', 'qama', 'Lam bertemu ha. Lam dibaca jelas: al-hamdu.'], ['لِلَّهِ', 'lam', 'Selepas baris bawah, lam dibaca nipis (tarqiq).'], ['رَبِّ'], ['ٱلْعَٰلَمِينَ', 'mad', aridh]], ms: 'Segala puji bagi Allah, Tuhan sekalian alam.' },
  { w: [['ٱلرَّحْمَٰنِ', 'syam', 'Lam bertemu ra. Lam tidak dibaca, ra bersabdu.'], ['ٱلرَّحِيمِ', 'mad', aridh]], ms: 'Yang Maha Pemurah, lagi Maha Mengasihani.' },
  { w: [['مَٰلِكِ', 'mad', 'Mad asli pada mim: 2 harakat.'], ['يَوْمِ'], ['ٱلدِّينِ', 'mad', aridh]], ms: 'Yang Menguasai hari Pembalasan.' },
  { w: [['إِيَّاكَ', 'mad', 'Mad asli pada ya: 2 harakat. Sabdu pada ya mesti jelas.'], ['نَعْبُدُ'], ['وَإِيَّاكَ', 'mad', 'Mad asli pada ya: 2 harakat. Sabdu pada ya mesti jelas.'], ['نَسْتَعِينُ', 'mad', aridh]], ms: 'Engkaulah sahaja yang kami sembah, dan kepada Engkaulah sahaja kami memohon pertolongan.' },
  { w: [['ٱهْدِنَا'], ['ٱلصِّرَٰطَ', 'syam', 'Lam bertemu sod. Lam tidak dibaca, sod bersabdu.'], ['ٱلْمُسْتَقِيمَ', 'mad', aridh]], ms: 'Tunjukilah kami jalan yang lurus.' },
  { w: [['صِرَٰطَ', 'mad', 'Mad asli pada ra: 2 harakat.'], ['ٱلَّذِينَ', 'syam', 'Lam “al” masuk ke dalam lam selepasnya.'], ['أَنْعَمْتَ', 'izhar', 'Izhar halqi: nun sukun bertemu ‘ain, dibaca jelas.'], ['عَلَيْهِمْ', 'izhar', 'Izhar syafawi: mim sukun bertemu ghain, dibaca jelas.'], ['غَيْرِ'], ['ٱلْمَغْضُوبِ', 'qama', 'Lam bertemu mim. Lam dibaca jelas.'], ['عَلَيْهِمْ', 'izhar', 'Izhar syafawi: mim sukun bertemu wau, dibaca jelas.'], ['وَلَا'], ['ٱلضَّآلِّينَ', 'mad', 'Mad lazim 6 harakat: huruf mad bertemu huruf bersabdu dalam satu kalimah.']], ms: 'Iaitu jalan orang-orang yang Engkau telah kurniakan nikmat kepada mereka, bukan (jalan) orang-orang yang Engkau telah murkai, dan bukan pula (jalan) orang-orang yang sesat.' },
];
const S = 'Lam syamsiyah', Q = 'Lam qamariyah';
// ayat (0-6), kalimah, soalan, [betul, salah, salah], penerangan
export const SOALAN = [
  [0, 'ٱلرَّحْمَٰنِ', 'Lam bertemu ra. Apa hukumnya?', [S, Q, 'Izhar halqi'], 'Lam tidak dibaca, ra bersabdu.'],
  [0, 'ٱلرَّحِيمِ', 'Berhenti di hujung ayat. Apa hukumnya?', ['Mad ‘aridh', 'Mad lazim', 'Qalqalah'], 'Boleh dibaca 2, 4 atau 6 harakat.'],
  [0, 'بِسْمِ ٱللَّهِ', 'Lam pada lafaz Allah di sini dibaca?', ['Nipis', 'Tebal', 'Dengung'], 'Selepas baris bawah, lam dibaca nipis.'],
  [1, 'ٱلْحَمْدُ', 'Lam bertemu ha. Apa hukumnya?', [Q, S, 'Idgham'], 'Lam dibaca jelas: al-hamdu.'],
  [1, 'ٱلْعَٰلَمِينَ', 'Lam pada “al” bertemu ‘ain. Apa hukumnya?', [Q, S, 'Iqlab'], 'Lam dibaca jelas sebelum ‘ain.'],
  [1, 'لِلَّهِ', 'Lam pada lafaz Allah di sini dibaca?', ['Nipis', 'Tebal', 'Dengung'], 'Selepas baris bawah, lam dibaca nipis.'],
  [2, 'ٱلرَّحِيمِ', 'Berhenti di sini. Berapa harakat?', ['2, 4 atau 6', '1 sahaja', '8'], 'Mad ‘aridh lissukun: 2, 4 atau 6 harakat.'],
  [2, 'ٱلرَّحْمَٰنِ', 'Lam pada “al” dibaca atau tidak?', ['Tidak dibaca', 'Dibaca jelas', 'Dengung'], 'Lam syamsiyah: terus ke huruf ra.'],
  [3, 'مَٰلِكِ', 'Mim dibaca panjang. Berapa harakat?', ['2 harakat', '4 harakat', '6 harakat'], 'Mad asli dibaca 2 harakat.'],
  [3, 'ٱلدِّينِ', 'Lam bertemu dal. Apa hukumnya?', [S, Q, 'Ikhfa’'], 'Lam tidak dibaca, dal bersabdu.'],
  [4, 'إِيَّاكَ', 'Alif selepas ya. Apa hukumnya?', ['Mad asli', 'Mad lazim', 'Izhar'], 'Mad asli dibaca 2 harakat.'],
  [4, 'نَسْتَعِينُ', 'Berhenti di hujung ayat. Apa hukumnya?', ['Mad ‘aridh', 'Mad lazim', 'Idgham'], 'Boleh dibaca 2, 4 atau 6 harakat.'],
  [5, 'ٱلصِّرَٰطَ', 'Lam bertemu sod. Apa hukumnya?', [S, Q, 'Qalqalah'], 'Lam tidak dibaca, sod bersabdu.'],
  [5, 'ٱلْمُسْتَقِيمَ', 'Lam bertemu mim. Apa hukumnya?', [Q, S, 'Iqlab'], 'Lam dibaca jelas sebelum mim.'],
  [6, 'أَنْعَمْتَ', 'Nun sukun bertemu ‘ain. Apa hukumnya?', ['Izhar halqi', 'Ikhfa’', 'Idgham'], '‘Ain ialah huruf halqi, jadi nun dibaca jelas.'],
  [6, 'عَلَيْهِمْ غَيْرِ', 'Mim sukun bertemu ghain. Apa hukumnya?', ['Izhar syafawi', 'Ikhfa’ syafawi', 'Idgham mimi'], 'Mim dibaca jelas tanpa dengung.'],
  [6, 'ٱلضَّآلِّينَ', 'Huruf mad bertemu sabdu. Berapa harakat?', ['6 harakat', '2 harakat', '4 harakat'], 'Mad lazim dibaca 6 harakat.'],
  [6, 'ٱلْمَغْضُوبِ', 'Lam bertemu mim. Apa hukumnya?', [Q, S, 'Izhar halqi'], 'Lam dibaca jelas sebelum mim.'],
];
export const HALQI = [['ء', 'Hamzah'], ['ه', 'Ha simpul'], ['ع', '‘Ain'], ['ح', 'Ha pedas'], ['غ', 'Ghain'], ['خ', 'Kha']];
export const LAIN = [['ب', 'Ba'], ['ت', 'Ta'], ['ج', 'Jim'], ['د', 'Dal'], ['ر', 'Ra'], ['س', 'Sin'], ['ص', 'Sod'], ['ط', 'To'], ['ف', 'Fa'], ['ق', 'Qaf'], ['ك', 'Kaf'], ['ل', 'Lam'], ['م', 'Mim'], ['ن', 'Nun'], ['و', 'Wau'], ['ي', 'Ya']];
export const MISI = [
  { id: 'huruf', t: 'Kutip 5 huruf halqi', d: 'ء ه ع ح غ خ', n: 5, p: 300 },
  { id: 'turut', t: 'Jawab 3 Gerbang Tajwid berturut-turut', d: 'Salah satu, kira semula', n: 3, p: 500 },
  { id: 'bas', t: 'Elak 10 bas', d: 'Dalam satu larian', n: 10, p: 200 },
  { id: 'jarak', t: 'Lari sejauh 2 km', d: 'Dalam satu larian', n: 2000, p: 800 },
  { id: 'khatam', t: 'Lengkapkan 7 ayat Al-Fatihah', d: 'Dalam satu Larian bebas', n: 7, p: 1000 },
];

// 50 level dalam 7 bab dan satu level akhir. Setiap level bermula perlahan, kemudian makin laju,
// dan setiap level lebih laju daripada level sebelumnya.
// masa: 0 petang, 1 senja, 2 malam, 3 subuh, 4 siang. sesak: kepadatan. lalu: halangan yang mesti dilompat atau diguling.
export const BAB = ['Belajar lari', 'Mula pantas', 'Jalan sesak', 'Laju lagi', 'Pelari handal', 'Waktu puncak', 'Juara Federal', 'Khatam Al-Fatihah'];
export const LEVEL = Array.from({ length: 50 }, (_, i) => {
  const n = i + 1, f = i / 49, bab = Math.floor(i / 7), ada = (l) => l.filter(([, m]) => n >= m).map(([k]) => k);
  return {
    n: BAB[bab], bab, ayat: n === 50 ? -1 : i % 7, masa: [4, 0, 1, 2, 3][i % 5],
    v: 8.5 + 11.5 * f, naik: 2.5 + 5.5 * f, sesak: .3 + .48 * f, p: n === 1 ? 0 : .15 + .4 * f,
    tepi: ada([['kereta', 1], ['kon', 1], ['kereta', 1], ['palang', 2], ['teksi', 3], ['van', 4], ['bas', 5], ['motor', 6], ['bas', 15]]),
    lalu: ada([['kon', 2], ['palang', 2], ['tinggi', 3], ['tinggi', 4], ['motor', 6], ['jambatan', 8]]),
    gerbang: n === 50 ? 7 : [2, 3, 3, 4, 4, 5, 5][bab], syiling: Math.round(18 + n * 1.4), nyawa: [3, 3, 2, 2, 1, 1, 1, 1][bab],
  };
});
