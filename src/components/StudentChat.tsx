import { useEffect, useState } from 'react';
import { Send, Bot, User, AlertTriangle, ArrowLeft } from 'lucide-react';
import type {
  ChatMessage,
  CounselingSession,
  RiskLevel,
  MonitoringStatus,
} from '../types';

interface StudentChatProps {
  onBack: () => void;
}

interface AIResponse {
  reply: string;
  riskLevel: RiskLevel;
  status: 'Normal' | 'Perlu Dipantau' | 'Perlu Penanganan Segera';
  category: string;
}

const INACTIVITY_TIMEOUT = 15 * 60 * 1000;

const riskValue = {
  rendah: 1,
  sedang: 2,
  tinggi: 3,
};

function getHigherRisk(oldRisk: RiskLevel, newRisk: RiskLevel): RiskLevel {
  return riskValue[newRisk] > riskValue[oldRisk] ? newRisk : oldRisk;
}

function getStatusFromRisk(riskLevel: RiskLevel): MonitoringStatus {
  if (riskLevel === 'tinggi') return 'Perlu Penanganan Segera';
  if (riskLevel === 'sedang') return 'Perlu Dipantau';
  return 'Normal';
}

export default function StudentChat({ onBack }: StudentChatProps) {
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [sessionId, setSessionId] = useState(() => Date.now().toString());
  const [sessionCreatedAt, setSessionCreatedAt] = useState(() =>
    new Date().toLocaleString('id-ID')
  );

  const [currentRiskLevel, setCurrentRiskLevel] =
    useState<RiskLevel>('rendah');
  const [currentCategory, setCurrentCategory] = useState('umum');
  const [sessionEnded, setSessionEnded] = useState(false);
  const [lastActivityTime, setLastActivityTime] = useState(Date.now());

  const formatTime = () => new Date().toLocaleString('id-ID');

  const saveSessionToMonitoring = (
    updatedMessages: ChatMessage[],
    category: string,
    riskLevel: RiskLevel,
    status?: MonitoringStatus
  ) => {
    const now = formatTime();
    const cleanName = studentName.trim() || 'Siswa Tanpa Nama';
    const cleanClass = studentClass.trim() || '-';

    const oldData = localStorage.getItem('counseling_sessions');
    const sessions: CounselingSession[] = oldData ? JSON.parse(oldData) : [];

    const existingIndex = sessions.findIndex(
      (session) => session.id === sessionId
    );

    const oldRisk =
      existingIndex !== -1 ? sessions[existingIndex].riskLevel : currentRiskLevel;

    const highestRisk = getHigherRisk(oldRisk, riskLevel);

    const finalStatus =
      status ||
      (existingIndex !== -1 &&
      (sessions[existingIndex].status === 'Prioritas Tinggi' ||
        sessions[existingIndex].status === 'Sudah Ditindaklanjuti' ||
        sessions[existingIndex].status === 'Selesai')
        ? sessions[existingIndex].status
        : getStatusFromRisk(highestRisk));

    const sessionRecord: CounselingSession = {
      id: sessionId,
      studentName: cleanName,
      studentClass: cleanClass,
      messages: updatedMessages,
      category,
      riskLevel: highestRisk,
      status: finalStatus,
      createdAt:
        existingIndex !== -1 ? sessions[existingIndex].createdAt : sessionCreatedAt,
      updatedAt: now,
    };

    if (existingIndex !== -1) {
      sessions[existingIndex] = sessionRecord;
    } else {
      sessions.push(sessionRecord);
    }

    localStorage.setItem('counseling_sessions', JSON.stringify(sessions));

    setCurrentRiskLevel(highestRisk);
    setCurrentCategory(category);
  };

  const endSessionByTimeout = () => {
    if (sessionEnded || messages.length === 0) return;

    const timeoutMessage: ChatMessage = {
      role: 'assistant',
      content:
        'Sesi konseling telah berakhir karena tidak ada aktivitas selama 15 menit. Jika kamu masih ingin melanjutkan cerita, silakan mulai sesi baru ya.',
      createdAt: formatTime(),
      riskLevel: 'rendah',
    };

    const updatedMessages = [...messages, timeoutMessage];

    setMessages(updatedMessages);
    setSessionEnded(true);

    saveSessionToMonitoring(
      updatedMessages,
      currentCategory,
      currentRiskLevel,
      'Berakhir (Timeout)'
    );
  };

  useEffect(() => {
    if (messages.length === 0 || sessionEnded) return;

    const timer = setTimeout(() => {
      endSessionByTimeout();
    }, INACTIVITY_TIMEOUT);

    return () => clearTimeout(timer);
  }, [lastActivityTime, messages, sessionEnded]);

  const startNewSession = () => {
    const newId = Date.now().toString();

    setSessionId(newId);
    setSessionCreatedAt(formatTime());
    setMessages([]);
    setMessage('');
    setCurrentRiskLevel('rendah');
    setCurrentCategory('umum');
    setSessionEnded(false);
    setLastActivityTime(Date.now());
  };

  const handleSend = async () => {
    if (!message.trim() || isLoading || sessionEnded) return;

    const currentMessage = message;
    const now = formatTime();

    const userMessage: ChatMessage = {
      role: 'user',
      content: currentMessage,
      createdAt: now,
    };

    const messagesWithUser = [...messages, userMessage];

    setMessages(messagesWithUser);
    setMessage('');
    setIsLoading(true);
    setLastActivityTime(Date.now());

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: currentMessage,
          studentName,
          studentClass,
        }),
      });

      const data: AIResponse = await response.json();

      const botMessage: ChatMessage = {
        role: 'assistant',
        content: data.reply,
        riskLevel: data.riskLevel,
        createdAt: formatTime(),
      };

      const updatedMessages = [...messagesWithUser, botMessage];

      setMessages(updatedMessages);
      setLastActivityTime(Date.now());

      saveSessionToMonitoring(
        updatedMessages,
        data.category || 'umum',
        data.riskLevel || 'rendah',
        data.status || getStatusFromRisk(data.riskLevel || 'rendah')
      );
    } catch (error) {
      console.error(error);

      const errorMessage: ChatMessage = {
        role: 'assistant',
        content:
          'Maaf, sistem sedang mengalami gangguan. Kamu tetap bisa menghubungi Guru BK atau orang dewasa yang kamu percaya jika membutuhkan bantuan.',
        riskLevel: 'rendah',
        createdAt: formatTime(),
      };

      const updatedMessages = [...messagesWithUser, errorMessage];

      setMessages(updatedMessages);

      saveSessionToMonitoring(
        updatedMessages,
        'umum',
        'rendah',
        'Normal'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="chat-card">
        <div className="page-brand">
          <img
            src="/logo-bk.png"
            alt="Logo Chatbot BK Siswa"
            className="page-logo"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />

          <div>
            <h2>Chatbot BK Siswa</h2>
            <p>Bimbingan Konseling Siswa</p>
          </div>
        </div>

        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Kembali
        </button>

        <h1>Chatbot Bimbingan Konseling Siswa</h1>

        <p className="subtitle">
          Ceritakan masalahmu dengan nyaman. Chatbot ini membantu memberikan
          arahan awal dan membantu Guru BK memantau siswa yang membutuhkan
          perhatian.
        </p>

        <div className="warning">
          <AlertTriangle size={18} />
          <span>
            Chatbot ini bukan pengganti Guru BK atau psikolog. Untuk masalah
            serius, segera hubungi Guru BK, wali kelas, orang tua, atau orang
            dewasa terdekat.
          </span>
        </div>

        <div className="student-form">
          <input
            type="text"
            placeholder="Nama siswa"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            disabled={sessionEnded}
          />

          <input
            type="text"
            placeholder="Kelas"
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
            disabled={sessionEnded}
          />
        </div>

        <div className="chat-box">
          {messages.length === 0 && (
            <p className="empty">Ceritakan masalahmu di sini...</p>
          )}

          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.role}`}>
              <div className="icon">
                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>

              <div className="bubble">
                <p>{msg.content}</p>

                <div className="message-meta">
                  <small>{msg.createdAt}</small>

                  {msg.riskLevel && (
                    <span className={`risk ${msg.riskLevel}`}>
                      Risiko: {msg.riskLevel}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="message assistant">
              <div className="icon">
                <Bot size={18} />
              </div>

              <div className="bubble">
                <p>Sedang menyiapkan jawaban yang hangat...</p>
              </div>
            </div>
          )}
        </div>

        <div className="input-area">
          <input
            type="text"
            placeholder={
              sessionEnded
                ? 'Sesi telah berakhir. Mulai sesi baru untuk melanjutkan.'
                : 'Tulis pesanmu...'
            }
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading || sessionEnded}
          />

          <button onClick={handleSend} disabled={isLoading || sessionEnded}>
            <Send size={18} />
            {isLoading ? 'Memproses...' : 'Kirim'}
          </button>
        </div>

        {sessionEnded && (
          <button className="new-session-btn" onClick={startNewSession}>
            Mulai Sesi Baru
          </button>
        )}

        <p className="chat-safe-note">Percakapan ini aman dan rahasia.</p>
      </div>
    </div>
  );
}