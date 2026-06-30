import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const MODEL_NAME = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

console.log('API Groq terbaca:', process.env.GROQ_API_KEY ? 'YA' : 'TIDAK');
console.log('Model Groq:', MODEL_NAME);

function detectRisk(message) {
  const text = message.toLowerCase();

  const highRiskKeywords = [
    'depresi',
    'putus asa',
    'tidak kuat',
    'tidak kuat lagi',
    'ingin menghilang',
    'pengen menghilang',
    'ingin mati',
    'pengen mati',
    'bunuh diri',
    'menyakiti diri',
    'melukai diri',
    'hidup tidak berarti',
    'tidak mau hidup',
    'tidak tahan',
    'tidak tahan lagi',
    'capek hidup',
    'lelah hidup',
    'ingin menyerah',
    'dibully',
    'diancam',
    'dipukul',
    'takut dipukuli',
    'dipukuli',
    'kekerasan',
  ];

  const mediumRiskKeywords = [
    'cemas',
    'panik',
    'stres',
    'stress',
    'tertekan',
    'menangis',
    'sedih',
    'sendirian',
    'kesepian',
    'tidak punya teman',
    'takut sekolah',
    'masalah keluarga',
    'nilai turun',
    'malas belajar',
  ];

  if (highRiskKeywords.some((word) => text.includes(word))) {
    return 'tinggi';
  }

  if (mediumRiskKeywords.some((word) => text.includes(word))) {
    return 'sedang';
  }

  return 'rendah';
}

function getStatusFromRisk(riskLevel) {
  if (riskLevel === 'tinggi') {
    return 'Perlu Penanganan Segera';
  }

  if (riskLevel === 'sedang') {
    return 'Perlu Dipantau';
  }

  return 'Normal';
}

function detectCategory(message, riskLevel) {
  const text = message.toLowerCase();

  if (riskLevel === 'tinggi') {
    return 'risiko_berat';
  }

  if (
    text.includes('belajar') ||
    text.includes('nilai') ||
    text.includes('tugas') ||
    text.includes('ujian')
  ) {
    return 'akademik';
  }

  if (
    text.includes('teman') ||
    text.includes('bully') ||
    text.includes('dibully') ||
    text.includes('pertemanan')
  ) {
    return 'pertemanan';
  }

  if (
    text.includes('keluarga') ||
    text.includes('orang tua') ||
    text.includes('ayah') ||
    text.includes('ibu')
  ) {
    return 'keluarga';
  }

  if (
    text.includes('jurusan') ||
    text.includes('karier') ||
    text.includes('cita-cita') ||
    text.includes('masa depan')
  ) {
    return 'karier';
  }

  if (
    text.includes('cemas') ||
    text.includes('sedih') ||
    text.includes('stres') ||
    text.includes('stress') ||
    text.includes('takut') ||
    text.includes('tertekan')
  ) {
    return 'emosional';
  }

  return 'umum';
}

app.get('/', (req, res) => {
  res.send('Server Groq Chatbot BK berjalan. Gunakan endpoint POST /api/chat');
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, studentName, studentClass } = req.body;

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        reply: 'GROQ_API_KEY belum terbaca. Cek file .env di folder server.',
        riskLevel: 'rendah',
        status: 'Normal',
        category: 'umum',
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        reply: 'Pesan tidak boleh kosong.',
        riskLevel: 'rendah',
        status: 'Normal',
        category: 'umum',
      });
    }

    const riskLevel = detectRisk(message);
    const status = getStatusFromRisk(riskLevel);
    const category = detectCategory(message, riskLevel);

    const systemPrompt = `
Kamu adalah chatbot Bimbingan Konseling untuk siswa sekolah.

Aturan penting:
- Jawab dalam bahasa Indonesia.
- Gunakan bahasa yang hangat, lembut, empatik, dan mudah dipahami siswa.
- Panggil siswa dengan nama jika tersedia.
- Jangan mendiagnosis kondisi psikologis siswa.
- Jangan mengaku sebagai psikolog.
- Jangan menggantikan peran Guru BK.
- Jangan menyalahkan siswa.
- Jangan memakai bahasa yang terlalu formal atau kaku.
- Berikan dukungan awal dan arahan sederhana.
- Jawaban maksimal 3 paragraf pendek.

Jika siswa mengalami kekerasan, takut dipukul, diancam, dibully berat, depresi, putus asa, ingin menghilang, ingin mati, atau tidak kuat lagi:
- Tanggapi dengan serius dan hangat.
- Tekankan bahwa keselamatan siswa penting.
- Arahkan siswa untuk segera menghubungi Guru BK, wali kelas, orang tua, atau orang dewasa terdekat.
- Jangan memberi instruksi yang berbahaya.

Chatbot ini hanya membantu memberi arahan awal, bukan pengganti Guru BK, psikolog, atau tenaga profesional.
`;

    const userPrompt = `
Data siswa:
Nama: ${studentName || 'Siswa'}
Kelas: ${studentClass || '-'}
Tingkat risiko dari sistem: ${riskLevel}
Kategori masalah: ${category}

Pesan siswa:
"${message}"

Berikan jawaban yang hangat, menenangkan, dan cocok untuk siswa tersebut.
`;

    const completion = await groq.chat.completions.create({
      model: MODEL_NAME,
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      temperature: 0.7,
      max_completion_tokens: 350,
    });

    const reply =
      completion.choices?.[0]?.message?.content ||
      'Terima kasih sudah bercerita. Kamu tidak perlu menghadapi ini sendirian. Jika situasimu terasa berat, segera hubungi Guru BK atau orang dewasa yang kamu percaya.';

    res.json({
      reply,
      riskLevel,
      status,
      category,
    });
  } catch (error) {
    console.error('GROQ ERROR DETAIL:', error?.message || error);

    res.status(500).json({
      reply:
        'Groq error: ' +
        (error?.message || 'Tidak diketahui. Cek terminal backend untuk detail error.'),
      riskLevel: 'rendah',
      status: 'Normal',
      category: 'umum',
    });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});