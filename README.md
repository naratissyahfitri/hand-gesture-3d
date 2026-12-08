# proyek-bentuk-tangan

Bentuk 3D melayang di atas tangan dan dikendalikan dengan gerakan. Berjalan di browser (MediaPipe + Three.js).


## Menjalankan

Butuh Node.js versi 18 atau lebih baru, dan internet saat instalasi.

```bash
npm install
npm run dev
```

Buka alamat yang muncul, lalu izinkan akses kamera. Tambahkan `/?demo` di akhir alamat untuk mencoba tanpa kamera.

## Kontrol

Tangan pertama menentukan bentuk lewat jumlah jari:

| Jari | Bentuk |
|---|---|
| 0 | bola geodesik |
| 1 | heliks DNA |
| 2 | hati |
| 3 | simpul torus |
| 4 | tesseract 4D |
| 5 | kristal bintang |

Tangan kedua: cubit atau kepal untuk mengecilkan, buka untuk membesarkan, jentik telunjuk untuk memutar, putar pergelangan untuk memiringkan.

## Efek dan tombol

Cincin orbit, panel status, percikan di ujung jari, dan ledakan saat ganti bentuk.

| Tombol | Fungsi |
|---|---|
| H | tampilkan/sembunyikan panel |
| M | nyalakan/matikan suara |
| S | simpan foto |
| F | layar penuh |

## Mengubah bentuk

Edit `src/shapes.js`.
