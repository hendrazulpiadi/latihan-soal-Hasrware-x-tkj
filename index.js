const express = require('express');
const path = require('path');
const puppeteer = require('puppeteer');
const app = express();
const PORT = 3000;

// ==========================================
// 1. DATA MENTAH (Simulasi dari Database)
// ==========================================
const mockDataUjian = {
  siswa: {
    nama: "Ahmad Rizky",
    nisn: "0051234567",
    kelas: "XI TKJ 1"
  },
  ujian: {
    judul: "Asesmen Sumatif Administrasi Jaringan",
    tanggal: "11 Agustus 2026"
  },
  pemetaan_cp: [
    { soal_id: "Q1", kode_cp: "CP-01", deskripsi: "Menganalisis & merancang jaringan LAN serta VLAN", kunci: "A" },
    { soal_id: "Q2", kode_cp: "CP-01", deskripsi: "Menganalisis & merancang jaringan LAN serta VLAN", kunci: "B" },
    { soal_id: "Q3", kode_cp: "CP-02", deskripsi: "Mengkonfigurasi routing statis dan dinamis", kunci: "C" },
    { soal_id: "Q4", kode_cp: "CP-02", deskripsi: "Mengkonfigurasi routing statis dan dinamis", kunci: "A" }
  ],
  jawaban_siswa: {
    "Q1": "A", // Benar
    "Q2": "B", // Benar (CP-01 = 100%)
    "Q3": "C", // Benar
    "Q4": "D"  // Salah (CP-02 = 50%)
  }
};

// ==========================================
// 2. LOGIKA HITUNG KETERCAPAIAN CP
// ==========================================
function hitungKetercapaian(pemetaan, jawaban, threshold = 70) {
  const cpMap = {};

  pemetaan.forEach(item => {
    if (!cpMap[item.kode_cp]) {
      cpMap[item.kode_cp] = {
        kode: item.kode_cp,
        deskripsi: item.deskripsi,
        total: 0,
        benar: 0
      };
    }
    cpMap[item.kode_cp].total += 1;
    if (jawaban[item.soal_id] === item.kunci) {
      cpMap[item.kode_cp].benar += 1;
    }
  });

  return Object.values(cpMap).map(cp => {
    const persen = Math.round((cp.benar / cp.total) * 100);
    return {
      ...cp,
      persentase: persen,
      status: persen >= threshold ? "Tuntas" : "Pengayaan"
    };
  });
}

// ==========================================
// 3. TEMPLATE HTML + CSS (STRING)
// ==========================================
function renderHTML(data, hasilCP) {
  const barisTabel = hasilCP.map(cp => `
    <tr>
      <td><strong>${cp.kode}</strong></td>
      <td>${cp.deskripsi}</td>
      <td style="text-align: center;">${cp.benar} / ${cp.total} Soal</td>
      <td style="text-align: center;">
        ${cp.persentase}%
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${cp.persentase}%; background-color: ${cp.persentase >= 70 ? '#3182ce' : '#dd6b20'};"></div>
        </div>
      </td>
      <td style="text-align: center;">
        <span class="badge ${cp.persentase >= 70 ? 'badge-success' : 'badge-warning'}">${cp.status}</span>
      </td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <style>
        @page { size: A4 portrait; margin: 15mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #333; margin: 0; font-size: 12px; }
        .header { border-bottom: 2px solid #1a365d; padding-bottom: 8px; margin-bottom: 15px; }
        .header h2 { margin: 0; color: #1a365d; font-size: 16px; text-transform: uppercase; }
        .info-grid { display: table; width: 100%; margin-bottom: 15px; }
        .info-row { display: table-row; }
        .info-cell { display: table-cell; padding: 3px 0; width: 50%; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background-color: #2b6cb0; color: white; text-align: left; padding: 8px; font-size: 11px; }
        td { border-bottom: 1px solid #e2e8f0; padding: 8px; vertical-align: top; }
        .badge { padding: 3px 8px; border-radius: 4px; font-weight: bold; font-size: 10px; display: inline-block; }
        .badge-success { background-color: #c6f6d5; color: #22543d; }
        .badge-warning { background-color: #feebc8; color: #744210; }
        .progress-bar { background-color: #edf2f7; height: 8px; border-radius: 3px; overflow: hidden; margin-top: 4px; }
        .progress-fill { height: 100%; }
        .footer { margin-top: 25px; text-align: right; font-size: 10px; color: #a0aec0; }
      </style>
    </head>
    <body>
      <div class="header">
        <h2>Laporan Ketercapaian CP Ujian</h2>
        <p style="margin:2px 0 0 0; color:#666;">${data.ujian.judul}</p>
      </div>

      <div class="info-grid">
        <div class="info-row">
          <div class="info-cell"><strong>Nama:</strong> ${data.siswa.nama}</div>
          <div class="info-cell"><strong>Kelas:</strong> ${data.siswa.kelas}</div>
        </div>
        <div class="info-row">
          <div class="info-cell"><strong>NISN:</strong> ${data.siswa.nisn}</div>
          <div class="info-cell"><strong>Tanggal:</strong> ${data.ujian.tanggal}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 12%;">Kode</th>
            <th style="width: 48%;">Capaian Pembelajaran (CP)</th>
            <th style="width: 15%; text-align: center;">Skor</th>
            <th style="width: 15%; text-align: center;">Penguasaan</th>
            <th style="width: 10%; text-align: center;">Status</th>
          </tr>
        </thead>
        <tbody>
          ${barisTabel}
        </tbody>
      </table>

      <div class="footer">
        Dicetak otomatis oleh Sistem CBT | Tanggal: ${new Date().toLocaleDateString('id-ID')}
      </div>
    </body>
    </html>
  `;
}

// ==========================================
// 4. GENERATOR PDF (PUPPETEER)
// ==========================================
async function generatePDFBuffer(htmlContent) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
  
  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '15mm', right: '15mm', bottom: '15mm', left: '15mm' }
  });

  await browser.close();
  return pdfBuffer;
}

// ==========================================
// 5. ENDPOINT API (EXPRESS)
// ==========================================
app.get('/rapor-pdf', async (req, res) => {
  try {
    // 1. Hitung ketercapaian CP
    const hasilCP = hitungKetercapaian(mockDataUjian.pemetaan_cp, mockDataUjian.jawaban_siswa);
    
    // 2. Build HTML
    const html = renderHTML(mockDataUjian, hasilCP);
    
    // 3. Render ke PDF
    const pdfBuffer = await generatePDFBuffer(html);

    // 4. Kirim respon PDF ke browser/client
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename=Rapor_CP_Siswa.pdf');
    res.send(pdfBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).send("Gagal membuat berkas PDF.");
  }
});

// ==========================================
// 6. ENDPOINT INTEGRASI: RAPOR DARI HASIL UJIAN ASLI
// ==========================================
app.post('/api/rapor-pdf', express.json(), async (req, res) => {
  try {
    const { siswa, ujian, pemetaan_cp, jawaban_siswa } = req.body;

    if (!siswa || !pemetaan_cp || !jawaban_siswa) {
      return res.status(400).send('Data rapor tidak lengkap (siswa, pemetaan_cp, jawaban_siswa wajib diisi).');
    }
    if (!Array.isArray(pemetaan_cp) || pemetaan_cp.length === 0) {
      return res.status(400).send('pemetaan_cp tidak boleh kosong.');
    }

    const dataRapor = {
      siswa: {
        nama: siswa.nama || 'Tanpa Nama',
        nisn: siswa.nis || siswa.nisn || '-',
        kelas: siswa.kelas || '-'
      },
      ujian: {
        judul: (ujian && ujian.judul) || 'Laporan Ujian',
        tanggal: (ujian && ujian.tanggal) || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      }
    };

    const hasilCP = hitungKetercapaian(pemetaan_cp, jawaban_siswa);
    const html = renderHTML(dataRapor, hasilCP);
    const pdfBuffer = await generatePDFBuffer(html);

    const namaBerkas = 'Rapor_' + dataRapor.siswa.nama.replace(/[^a-zA-Z0-9]+/g, '_') + '.pdf';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=${namaBerkas}`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error(error);
    res.status(500).send('Gagal membuat berkas PDF.');
  }
});

// ==========================================
// 7. LAYANI APLIKASI UJIAN (index.html)
// ==========================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Aplikasi ujian : http://localhost:${PORT}`);
  console.log(`Contoh rapor (mock) : http://localhost:${PORT}/rapor-pdf`);
});