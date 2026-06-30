import { useState } from 'react';
import { ArrowLeft, Lock, User } from 'lucide-react';

interface TeacherLoginProps {
  onBack: () => void;
  onLoginSuccess: () => void;
}

export default function TeacherLogin({
  onBack,
  onLoginSuccess,
}: TeacherLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = () => {
    if (username === 'guru' && password === 'bk123') {
      localStorage.setItem('teacher_logged_in', 'true');
      onLoginSuccess();
    } else {
      setErrorMessage('Username atau password salah.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={18} />
          Kembali
        </button>

        <img
          src="/logo-bk.png"
          alt="Logo Chatbot BK Siswa"
          className="login-logo"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />

        <h1>Login Guru BK</h1>
        <p>Masuk untuk melihat dashboard monitoring siswa.</p>

        <div className="login-field">
          <User size={18} />
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="login-field">
          <Lock size={18} />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
        </div>

        {errorMessage && <p className="login-error">{errorMessage}</p>}

        <button className="login-btn" onClick={handleLogin}>
          Login
        </button>

        <div className="login-help">
          <p>Demo akun:</p>
          <span>Username: guru</span>
          <span>Password: bk123</span>
        </div>
      </div>
    </div>
  );
}