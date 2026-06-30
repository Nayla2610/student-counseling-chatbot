import type { FAQItem } from '../types';

export const faqData: FAQItem[] = [
  {
    question: 'saya susah fokus belajar',
    answer: 'Coba mulai dari target kecil, misalnya belajar 20 menit lalu istirahat 5 menit. Jika masih sulit, kamu bisa bercerita ke guru BK.',
    category: 'akademik',
    riskLevel: 'rendah',
  },
  {
    question: 'saya malas belajar',
    answer: 'Mulailah dari hal kecil terlebih dahulu. Kamu bisa membuat jadwal belajar ringan agar tidak terasa berat.',
    category: 'akademik',
    riskLevel: 'rendah',
  },
  {
    question: 'saya bingung memilih jurusan',
    answer: 'Kamu bisa mulai mengenali minat, kemampuan, dan mata pelajaran yang kamu sukai. Guru BK juga bisa membantu memberi arahan.',
    category: 'karier',
    riskLevel: 'rendah',
  },
  {
    question: 'saya sering cemas',
    answer: 'Rasa cemas bisa terjadi. Coba tarik napas perlahan, tulis hal yang membuatmu cemas, dan ceritakan kepada guru BK jika sering terjadi.',
    category: 'emosional',
    riskLevel: 'sedang',
  },
  {
    question: 'saya tidak punya teman',
    answer: 'Terima kasih sudah bercerita. Kamu tidak perlu menghadapi ini sendirian. Cobalah bercerita kepada guru BK atau wali kelas.',
    category: 'pertemanan',
    riskLevel: 'sedang',
  },
  {
    question: 'saya punya masalah keluarga',
    answer: 'Masalah keluarga bisa terasa berat. Kamu bisa mencoba bercerita kepada guru BK, wali kelas, atau orang dewasa yang kamu percaya.',
    category: 'keluarga',
    riskLevel: 'sedang',
  },
  {
    question: 'saya dibully',
    answer: 'Bullying harus ditangani serius. Segera ceritakan kepada guru BK, wali kelas, atau orang dewasa yang kamu percaya.',
    category: 'bullying',
    riskLevel: 'tinggi',
  },
  {
    question: 'saya tidak kuat lagi',
    answer: 'Keselamatanmu sangat penting. Segera hubungi guru BK, wali kelas, orang tua, atau orang dewasa terdekat sekarang juga.',
    category: 'risiko_berat',
    riskLevel: 'tinggi',
  },
];

export function cleanText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{L}\p{N}\s]+/gu, '')
    .trim();
}

export function checkHighRiskKeywords(text: string): 'rendah' | 'sedang' | 'tinggi' {
  const lowerText = cleanText(text);

  const highRiskWords = [
    'depresi',
    'depresi berat',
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
    'menyakiti diri sendiri',
    'hidup tidak berarti',
    'hidup saya tidak berarti',
    'tidak mau hidup',
    'tidak tahan',
    'tidak tahan lagi',
    'capek hidup',
    'lelah hidup',
    'ingin menyerah',
    'dibully',
    'diancam',
    'dipukul',
  ];

  const mediumRiskWords = [
    'cemas',
    'takut',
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
    'dimarahi orang tua',
    'nilai turun',
    'malas belajar',
  ];

  if (highRiskWords.some((word) => lowerText.includes(word))) {
    return 'tinggi';
  }

  if (mediumRiskWords.some((word) => lowerText.includes(word))) {
    return 'sedang';
  }

  return 'rendah';
}
function getUniqueWords(text: string): Set<string> {
  return new Set(text.split(/\s+/).filter(Boolean));
}

export function matchFAQ(userMessage: string): FAQItem {
  const messageWords = getUniqueWords(cleanText(userMessage));

  let bestMatch = faqData[0];
  let bestScore = 0;

  faqData.forEach((item) => {
    const questionWords = getUniqueWords(cleanText(item.question));
    let score = 0;

    questionWords.forEach((word) => {
      if (messageWords.has(word)) {
        score++;
      }
    });

    if (
      score > bestScore ||
      (score === bestScore && questionWords.size > getUniqueWords(cleanText(bestMatch.question)).size)
    ) {
      bestScore = score;
      bestMatch = item;
    }
  });

  if (bestScore === 0) {
    return {
      question: userMessage,
      answer: 'Terima kasih sudah bercerita. Saya belum sepenuhnya memahami masalahmu, tetapi kamu bisa mencoba menceritakannya kepada guru BK agar mendapat bantuan yang tepat.',
      category: 'umum',
      riskLevel: checkHighRiskKeywords(userMessage),
    };
  }

  const keywordRisk = checkHighRiskKeywords(userMessage);

  if (keywordRisk === 'tinggi') {
    return {
      ...bestMatch,
      riskLevel: 'tinggi',
      answer: 'Keselamatanmu sangat penting. Segera hubungi guru BK, wali kelas, orang tua, atau orang dewasa terdekat sekarang juga. Jangan menghadapi ini sendirian.',
    };
  }

  return {
    ...bestMatch,
    riskLevel: keywordRisk === 'sedang' ? 'sedang' : bestMatch.riskLevel,
  };
}