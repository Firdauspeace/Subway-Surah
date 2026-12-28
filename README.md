# Santai Al-Fatihah

Game larian 3D tiga lorong di Lebuhraya Persekutuan Shah Alam, sambil belajar tajwid dan Surah Al-Fatihah. Dibina dengan [three.js](https://threejs.org).

## Main

- **Telefon:** leret kiri atau kanan untuk tukar lorong, atas untuk lompat, bawah untuk guling.
- **Komputer:** kekunci anak panah. `P` untuk jeda.
- **Gerbang Tajwid:** baca soalan, kemudian masuk lorong yang ada jawapan betul.

Ada 50 level. Setiap level bermula perlahan dan makin laju, dan level seterusnya lebih laju daripada level sebelumnya. Level 1 ada tunjuk ajar. Selain itu ada larian bebas, misi harian, tiga kuasa, dan panduan tajwid berwarna.

## Jalankan sendiri

Game ini fail statik sahaja, tiada proses bina. Buka melalui pelayan web, contohnya:

```bash
python3 -m http.server 8000
```

Kemudian buka `http://localhost:8000`. Internet diperlukan untuk memuatkan three.js dan fon.

## Fail

| Fail | Isi |
| --- | --- |
| `js/data.js` | Ayat, hukum tajwid, soalan, misi dan tetapan 50 level |
| `js/world.js` | Langit, cahaya, jalan, bangunan, kenderaan |
| `js/chars.js` | Adam dan Hawa: model dan animasi |
| `js/main.js` | Logik permainan dan skrin |
| `js/audio.js` | Muzik, kesan bunyi dan bacaan |

## Kredit

- Bacaan Al-Fatihah: Aaqib Azeez, murattal riwayat Hafs, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chapter_1,_Al-Fatiha_(Murattal)_-_Recitation_of_the_Holy_Qur%27an.mp3), CC0 1.0. Dipotong mengikut ayat.
- Muzik latar dan kesan bunyi digubah khas untuk game ini.

Teks ayat, soalan dan hukum tajwid perlu disemak oleh guru tajwid sebelum digunakan untuk mengajar.
