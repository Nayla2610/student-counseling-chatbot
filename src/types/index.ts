export type RiskLevel = 'rendah' | 'sedang' | 'tinggi';

export type MonitoringStatus =
  | 'Normal'
  | 'Perlu Dipantau'
  | 'Prioritas Tinggi'
  | 'Sudah Ditindaklanjuti'
  | 'Selesai'
  | 'Perlu Penanganan Segera'
  | 'Berakhir (Timeout)';

export interface FAQItem {
  question: string;
  answer: string;
  category: string;
  riskLevel: RiskLevel;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  riskLevel?: RiskLevel;
  createdAt: string;
}

export interface CounselingSession {
  id: string;
  studentName: string;
  studentClass: string;
  messages: ChatMessage[];
  category: string;
  riskLevel: RiskLevel;
  status: MonitoringStatus;
  createdAt: string;
  updatedAt: string;
}