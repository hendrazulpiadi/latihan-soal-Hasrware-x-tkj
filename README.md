# Ujian & Latihan Perangkat Keras dan Perakitan Komputer (TJKT/TKJ)

Aplikasi ujian interaktif untuk mata pelajaran **Perangkat Keras & Perakitan Komputer**
berbasis **Dasar-Dasar Teknik Jaringan Komputer dan Telekomunikasi (TJKT)**.
Terdiri dari dua bagian yang saling terhubung:

| Bagian | File | Fungsi |
|--------|------|--------|
| Aplikasi Ujian | `index.html` | Ujian/latihan 10 soal acak (dari 36 soal bank), timer 15 menit, skor, dan pembahasan |
| Server Rapor | `index.js` | Express + Puppeteer yang membuat PDF **Laporan Ketercapaian Capaian Pembelajaran (CP)** |

## Fitur

- **Bank soal 36 soal** bertema hardware, perakitan, dan troubleshooting komputer.
- **10 soal acak** setiap sesi, skor maksimal 100 (10 poin/soal).
- **Timer 15 menit** dengan pengumpulan otomatis saat waktu habis.
- Palet navigasi cepat + navigasi soal sebelumnya/selanjutnya.
- Halaman hasil: skor, statistik benar/salah/kosong, predikat, dan **pembahasan teknis** per soal.
- **Unduh Rapor CP (PDF)** — hasil ujian nyata siswa dikirim ke server dan dihasilkan menjadi PDF
  yang mengelompokkan ketercapaian per Capaian Pembelajaran (CP) dengan status **Tuntas/Pengayaan**.

## Cara Menjalankan

### Prasyarat

- Node.js 18+ (diuji pada v24)
- Internet (untuk CDN Tailwind di `index.html`)

### Langkah

```bash
npm install     # install express + puppeteer (sekali saja)
npm start       # atau: node index.js
```

Buka **http://localhost:3000** di browser.

> Jika aplikasi dibuka langsung sebagai `file://` (tanpa server), fitur
> **Unduh Rapor CP (PDF)** tidak akan berfungsi karena membutuhkan koneksi ke server.

## Alur Integrasi

```
Siswa mengerjakan ujian (index.html)
        │
        ▼
Klik "Unduh Rapor CP (PDF)"
        │  POST /api/rapor-pdf  { siswa, ujian, pemetaan_cp, jawaban_siswa }
        ▼
Server menghitung ketercapaian CP (index.js)
        │  hitungKetercapaian()  →  renderHTML()  →  generatePDFBuffer() (Puppeteer)
        ▼
PDF Laporan Ketercapaian CP dikirim kembali & diunduh
```

Pemetaan kategori soal ke kode CP (lihat `categoryToCP()` di `index.html`):

| Kategori Soal | Kode CP |
|---------------|---------|
| Hardware Komputer | CP-01 |
| Tahapan Perakitan | CP-02 |
| Troubleshooting Perakitan | CP-03 |

## API Server

### `GET /`

Menyajikan aplikasi ujian (`index.html`).

### `GET /rapor-pdf`

Contoh demo (data *mock* hardcoded) untuk menguji pembuatan PDF tanpa mengerjakan ujian.

### `POST /api/rapor-pdf`

Menerima JSON hasil ujian nyata dan mengembalikan PDF rapor.

Contoh body:

```json
{
  "siswa": { "nama": "Budi Santoso", "kelas": "X TKJ 1", "nis": "1234567890" },
  "ujian": { "judul": "Ujian & Latihan Perakitan Komputer", "tanggal": "11 Agustus 2026" },
  "pemetaan_cp": [
    { "soal_id": "Q1", "kode_cp": "CP-01", "deskripsi": "Menganalisis perangkat keras komputer", "kunci": 1 }
  ],
  "jawaban_siswa": { "Q1": 1 }
}
```

Keterangan:
- `kunci` dan nilai pada `jawaban_siswa` adalah **indeks opsi jawaban** (0–4), bukan huruf.
- Ambang kelulusan CP default **70%** (dapat diubah lewat parameter `threshold` pada `hitungKetercapaian()`).

## Struktur Proyek

```
.
├── index.html      # Aplikasi ujian (frontend, vanilla JS + Tailwind CDN)
├── index.js        # Server Express + generator PDF (Puppeteer)
├── package.json
└── README.md
```

## Catatan Teknis

- PDF dibuat dengan Puppeteer (Chromium diunduh otomatis saat `npm install`).
- Format PDF: A4 portrait, background tercetak.
- Nama file PDF mengikuti nama siswa, contoh: `Rapor_Budi_Santoso.pdf`.
- Dibangun untuk SMKS Al-Azhar Batam; sesuaikan nama sekolah di formulir data diri sesuai kebutuhan.
