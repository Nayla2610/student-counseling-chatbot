import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  AlertTriangle,
  CheckCircle,
  Trash2,
  User,
  MessageCircle,
  X,
  LogOut,
} from 'lucide-react';
import type { CounselingSession, MonitoringStatus, RiskLevel } from '../types';

interface TeacherDashboardProps {
  onBack: () => void;
  onLogout: () => void;
}

const riskOrder = {
  tinggi: 3,
  sedang: 2,
  rendah: 1,
};

export default function TeacherDashboard({
  onBack,
  onLogout,
}: TeacherDashboardProps) {
  const [sessions, setSessions] = useState<CounselingSession[]>([]);
  const [selectedSession, setSelectedSession] =
    useState<CounselingSession | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = () => {
    const data = localStorage.getItem('counseling_sessions');
    const parsedData: CounselingSession[] = data ? JSON.parse(data) : [];

    const sortedData = parsedData.sort(
      (a, b) => riskOrder[b.riskLevel] - riskOrder[a.riskLevel]
    );

    setSessions(sortedData);
  };

  const updateStatus = (id: string, newStatus: MonitoringStatus) => {
    const updatedSessions = sessions.map((session) =>
      session.id === id ? { ...session, status: newStatus } : session
    );

    setSessions(updatedSessions);
    localStorage.setItem('counseling_sessions', JSON.stringify(updatedSessions));

    if (selectedSession?.id === id) {
      const updatedSelected = updatedSessions.find(
        (session) => session.id === id
      );

      if (updatedSelected) {
        setSelectedSession(updatedSelected);
      }
    }
  };

  const deleteAllData = () => {
    const confirmDelete = window.confirm(
      'Yakin ingin menghapus semua data monitoring siswa?'
    );

    if (!confirmDelete) return;

    localStorage.removeItem('counseling_sessions');
    localStorage.removeItem('counseling_records');
    setSessions([]);
    setSelectedSession(null);
  };

  const totalSessions = sessions.length;

  const needAttention = sessions.filter(
    (session) =>
      session.status === 'Perlu Dipantau' ||
      session.status === 'Perlu Penanganan Segera' ||
      session.status === 'Prioritas Tinggi'
  ).length;

  const highRisk = sessions.filter(
    (session) => session.riskLevel === 'tinggi'
  ).length;

  const completed = sessions.filter(
    (session) =>
      session.status === 'Selesai' ||
      session.status === 'Sudah Ditindaklanjuti' ||
      session.status === 'Berakhir (Timeout)'
  ).length;

  const getRiskClass = (riskLevel: RiskLevel) => {
    if (riskLevel === 'tinggi') return 'risk tinggi';
    if (riskLevel === 'sedang') return 'risk sedang';
    return 'risk rendah';
  };

  const getStatusClass = (status: MonitoringStatus) => {
    if (status === 'Normal') return 'status normal';
    if (status === 'Perlu Dipantau') return 'status monitor';
    if (status === 'Perlu Penanganan Segera') return 'status urgent';
    if (status === 'Prioritas Tinggi') return 'status priority';
    if (status === 'Sudah Ditindaklanjuti') return 'status followup';
    if (status === 'Berakhir (Timeout)') return 'status timeout';
    return 'status done';
  };

  const getLastStudentMessage = (session: CounselingSession) => {
    const userMessages = session.messages.filter((msg) => msg.role === 'user');
    return userMessages[userMessages.length - 1]?.content || '-';
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-brand">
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

        <span>Aman & Terpercaya</span>
      </div>

      <div className="dashboard-header">
        <div className="dashboard-header-left">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={18} />
            Kembali
          </button>

          <div>
            <h1>Dashboard Monitoring Guru BK</h1>
            <p>
              Memantau siswa yang telah melakukan konseling melalui chatbot.
            </p>
          </div>
        </div>

        <button className="logout-btn" onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <Clock size={28} />
          <div>
            <h2>{totalSessions}</h2>
            <p>Total Sesi Konseling</p>
          </div>
        </div>

        <div className="summary-card">
          <AlertTriangle size={28} />
          <div>
            <h2>{needAttention}</h2>
            <p>Siswa Perlu Dipantau</p>
          </div>
        </div>

        <div className="summary-card">
          <AlertTriangle size={28} />
          <div>
            <h2>{highRisk}</h2>
            <p>Prioritas Tinggi</p>
          </div>
        </div>

        <div className="summary-card">
          <CheckCircle size={28} />
          <div>
            <h2>{completed}</h2>
            <p>Sesi Selesai</p>
          </div>
        </div>
      </div>

      <div className="monitoring-card">
        <div className="monitoring-header">
          <div>
            <h2>Daftar Sesi Konseling Siswa</h2>
            <p>
              Klik salah satu siswa untuk membaca riwayat chat dari awal sampai
              akhir.
            </p>
          </div>

          <button className="delete-btn" onClick={deleteAllData}>
            <Trash2 size={16} />
            Hapus Data
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="empty-dashboard">
            <MessageCircle size={42} />
            <p>Belum ada sesi konseling siswa.</p>
          </div>
        ) : (
          <div className="student-session-list">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="student-session-card"
                onClick={() => setSelectedSession(session)}
              >
                <div className="student-session-main">
                  <div className="student-avatar">
                    <User size={22} />
                  </div>

                  <div>
                    <h3>{session.studentName}</h3>
                    <p>Kelas {session.studentClass}</p>
                    <span className="last-message">
                      Curhatan terakhir: {getLastStudentMessage(session)}
                    </span>
                  </div>
                </div>

                <div className="student-session-info">
                  <span className={getRiskClass(session.riskLevel)}>
                    Risiko: {session.riskLevel}
                  </span>

                  <span className={getStatusClass(session.status)}>
                    {session.status}
                  </span>

                  <small>{session.updatedAt}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-note">
        <p>
          Catatan: Risiko digunakan sebagai bantuan awal untuk Guru BK.
          Keputusan penanganan tetap dilakukan oleh Guru BK secara langsung.
        </p>
      </div>

      {selectedSession && (
        <div
          className="chat-detail-overlay"
          onClick={() => setSelectedSession(null)}
        >
          <div
            className="chat-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="chat-detail-header">
              <div className="detail-student-info">
                <div className="detail-student-avatar">
                  <User size={22} />
                </div>

                <div>
                  <h2>{selectedSession.studentName}</h2>
                  <p>
                    Kelas {selectedSession.studentClass} • Kategori:{' '}
                    {selectedSession.category}
                  </p>
                </div>
              </div>

              <button
                className="close-detail-btn"
                onClick={() => setSelectedSession(null)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="chat-detail-status">
              <span className={getRiskClass(selectedSession.riskLevel)}>
                Risiko: {selectedSession.riskLevel}
              </span>

              <span className={getStatusClass(selectedSession.status)}>
                {selectedSession.status}
              </span>

              <span className="update-text">
                Update terakhir: {selectedSession.updatedAt}
              </span>
            </div>

            <div className="chat-history-box">
              {selectedSession.messages.map((msg, index) => (
                <div key={index} className={`detail-message ${msg.role}`}>
                  {msg.role === 'assistant' && (
                    <div className="detail-icon assistant-icon">
                      <MessageCircle size={16} />
                    </div>
                  )}

                  <div className="detail-bubble">
                    <p>{msg.content}</p>

                    <div className="detail-meta">
                      <small>{msg.createdAt}</small>

                      {msg.riskLevel && (
                        <span className={getRiskClass(msg.riskLevel)}>
                          Risiko: {msg.riskLevel}
                        </span>
                      )}
                    </div>
                  </div>

                  {msg.role === 'user' && (
                    <div className="detail-icon user-icon">
                      <User size={16} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="detail-actions">
              <button
                className="btn-monitor"
                onClick={() =>
                  updateStatus(selectedSession.id, 'Perlu Dipantau')
                }
              >
                Dipantau
              </button>

              <button
                className="btn-priority"
                onClick={() =>
                  updateStatus(selectedSession.id, 'Prioritas Tinggi')
                }
              >
                Prioritas
              </button>

              <button
                className="btn-followup"
                onClick={() =>
                  updateStatus(selectedSession.id, 'Sudah Ditindaklanjuti')
                }
              >
                Tindak Lanjut
              </button>

              <button
                className="btn-done"
                onClick={() => updateStatus(selectedSession.id, 'Selesai')}
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}