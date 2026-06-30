import { useState } from 'react';
import LandingPage from './components/LandingPage';
import StudentChat from './components/StudentChat';
import TeacherDashboard from './components/TeacherDashboard';
import TeacherLogin from './components/TeacherLogin';
import './index.css';

type Page = 'home' | 'student' | 'teacherLogin' | 'teacher';

function App() {
  const [page, setPage] = useState<Page>('home');

  const openTeacherPage = () => {
    const isLoggedIn = localStorage.getItem('teacher_logged_in');

    if (isLoggedIn === 'true') {
      setPage('teacher');
    } else {
      setPage('teacherLogin');
    }
  };

  const handleTeacherLogout = () => {
    localStorage.removeItem('teacher_logged_in');
    setPage('home');
  };

  if (page === 'student') {
    return <StudentChat onBack={() => setPage('home')} />;
  }

  if (page === 'teacherLogin') {
    return (
      <TeacherLogin
        onBack={() => setPage('home')}
        onLoginSuccess={() => setPage('teacher')}
      />
    );
  }

  if (page === 'teacher') {
    return (
      <TeacherDashboard
        onBack={() => setPage('home')}
        onLogout={handleTeacherLogout}
      />
    );
  }

  return (
    <LandingPage
      onStudentClick={() => setPage('student')}
      onTeacherClick={openTeacherPage}
    />
  );
}

export default App;