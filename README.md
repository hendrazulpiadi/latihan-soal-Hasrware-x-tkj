# Ujian & Latihan Perangkat Keras dan Perakitan Komputer (TJKT/TKJ)

Aplikasi ujian interaktif untuk mata pelajaran **Perangkat Keras & Perakitan Komputer**
berbasis **Dasar-Dasar Teknik Jaringan Komputer dan Telekomunikasi (TJKT)**.
Seluruh fitur (termasuk **laporan PDF**) berjalan **sepenuhnya di sisi browser**,
sehingga siap di-hosting statis seperti **GitHub Pages** tanpa perlu server.

| Bagian | File | Fungsi |
|--------|------|--------|
| Aplikasi Ujian | `index.html` | Ujian/latihan 10 soal acak (dari 36 soal bank), timer 15 menit, skor, dan pembahasan |
| Rapor CP (client-side) | `index.html` | PDF Laporan Ketercapaian CP digenerate langsung di browser memakai html2pdf.js |
| Server Opsional | `index.js` | Express (local development saja) — tidak wajib untuk dijalankan |

## Fitur

- **Bank soal 36 soal** bertema hardware, perakitan, dan troubleshooting komputer.
- **10 soal acak** setiap sesi, skor maksimal 100 (10 poin/soal).
- **Timer 15 menit** dengan pengumpulan otomatis saat waktu habis.
- Palet navigasi cepat + navigasi soal sebelumnya/selanjutnya.
- Halaman hasil: skor, statistik benar/salah/kosong, predikat, dan **pembahasan teknis** per soal.
- **Unduh Rapor CP (PDF)** — laporan dihasilkan **di browser** dari hasil ujian nyata siswa,
  dikelompokkan per Capaian Pembelajaran (CP) dengan status **Tuntas/Pengayaan**.

## Cara Menjalankan

### Opsi A — Hosting statis (disarankan, mis. GitHub Pages)

`index.html` adalah file statis murni. Cukup unggah ke hosting statis (GitHub Pages, Netlify, Vercel, dsb.)
dan buka URL-nya. Tidak butuh Node.js.

### Opsi B — Server lokal (pengembangan)

```bash
npm install     # install express + puppeteer (sekali saja)
npm start       # atau: node index.js
```

Buka **http://localhost:3000** di browser.

## Alur Pembuatan Rapor (Client-Side)

```
Siswa mengerjakan ujian (index.html)
        │
        ▼
Klik "Unduh Rapor CP (PDF)"
        │  hitungKetercapaianClient() → buildReportHTML()
        ▼
html2pdf.js (html2canvas + jsPDF) merender rapor menjadi PDF
        │  Dihitung & diunduh langsung di browser — tanpa server
        ▼
File Rapor_<nama_siswa>.pdf terunduh
```

Pemetaan kategori soal ke kode CP (lihat `categoryToCP()` di `index.html`):

| Kategori Soal | Kode CP |
|---------------|---------|
| Hardware Komputer | CP-01 |
| Tahapan Perakitan | CP-02 |
| Troubleshooting Perakitan | CP-03 |

- Ambang kelulusan CP default **70%** → status **Tuntas** / **Pengayaan**.

## Struktur Proyek

```
.
├── index.html      # Aplikasi ujian + rapor PDF client-side (Tailwind + html2pdf.js via CDN)
├── index.js        # Server Express opsional (local development)
├── package.json
└── README.md
```

## Catatan Teknis

- Dependensi eksternal: **Tailwind CSS CDN** dan **html2pdf.js CDN** → butuh koneksi internet.
- PDF rapor: A4 portrait, hasil render elemen HTML dengan format mirip rapor resmi.
- Nama file PDF mengikuti nama siswa, contoh: `Rapor_Budi_Santoso.pdf`.
- Dibangun untuk SMKS Al-Azhar Batam; sesuaikan nama sekolah di formulir data diri sesuai kebutuhan.
- `index.js` (Express + Puppeteer) disertakan untuk pengembangan lokal dan demo PDF versi server
  (`GET /rapor-pdf`, `POST /api/rapor-pdf`) — **opsional** dan tidak diperlukan untuk GitHub Pages.
