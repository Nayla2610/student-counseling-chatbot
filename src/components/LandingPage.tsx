import {
  ShieldCheck,
  MessageCircle,
  LayoutDashboard,
  HeartHandshake,
  Bot,
  Users,
  GraduationCap,
} from 'lucide-react';

interface LandingPageProps {
  onStudentClick: () => void;
  onTeacherClick: () => void;
}

export default function LandingPage({
  onStudentClick,
  onTeacherClick,
}: LandingPageProps) {
  return (
    <div className="landing-page">
      <header className="top-header">
        <div className="brand">
          <img
            src="/logo-bk.png"
            alt="Logo Chatbot BK Siswa"
            className="brand-logo"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />

          <div>
            <h1>Chatbot BK Siswa</h1>
            <p>Bimbingan Konseling Siswa</p>
          </div>
        </div>

        <div className="safe-badge">
          <ShieldCheck size={17} />
          Aman & Terpercaya
        </div>
      </header>

      <main className="landing-main">
        <section className="hero">
          <div className="hero-left">
            <div className="small-badge">
              <HeartHandshake size={17} />
              Pendamping Awal Konseling Siswa
            </div>

            <h2>Ruang Aman untuk Siswa Bercerita dan Guru BK Memantau</h2>

            <p className="hero-desc">
              Sistem ini membantu siswa menyampaikan masalah secara nyaman
              melalui chatbot, serta membantu Guru BK memantau siswa yang
              membutuhkan perhatian lebih berdasarkan tingkat risiko.
            </p>

            <div className="hero-actions">
              <button className="primary-btn" onClick={onStudentClick}>
                <MessageCircle size={19} />
                Mulai Chat sebagai Siswa
              </button>

              <button className="secondary-btn" onClick={onTeacherClick}>
                <LayoutDashboard size={19} />
                Dashboard Guru BK
              </button>
            </div>
          </div>

          <div className="hero-right">
            <div className="chat-preview-card">
              <div className="chat-preview-header">
                <div className="bot-circle">
                  <Bot size={25} />
                </div>

                <div>
                  <h3>Chatbot BK</h3>
                  <p>Siap mendengarkan ceritamu</p>
                </div>
              </div>

              <div className="preview-chat bot-chat">
                Halo, aku di sini untuk mendengarkan. Ceritakan apa yang kamu
                rasakan hari ini.
              </div>

              <div className="preview-chat user-chat">
                Saya sedang cemas karena tugas menumpuk dan nilai saya menurun.
              </div>

              <div className="preview-chat bot-chat">
                Terima kasih sudah bercerita. Yuk, kita pecah masalahnya
                pelan-pelan.
                <span className="risk-pill">Risiko: Sedang</span>
              </div>
            </div>
          </div>
        </section>

        <section className="features">
          <div className="feature-card">
            <div className="feature-icon">
              <MessageCircle size={26} />
            </div>

            <h3>Chatbot Siswa</h3>
            <p>
              Siswa dapat bercerita, bertanya, dan menerima arahan awal secara
              nyaman.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Users size={26} />
            </div>

            <h3>Monitoring Guru BK</h3>
            <p>
              Guru BK dapat melihat daftar siswa yang membutuhkan pemantauan
              lebih lanjut.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon peach">
              <GraduationCap size={26} />
            </div>

            <h3>Kategori Masalah</h3>
            <p>
              Sistem mengelompokkan masalah siswa seperti akademik,
              pertemanan, keluarga, dan emosional.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}