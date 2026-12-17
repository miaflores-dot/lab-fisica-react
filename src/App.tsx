import { useState } from 'react';
import Login from './components/Login';
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import AdminDashboard from './components/AdminDashboard';
import { addLog } from './api';
import './App.css';

interface CurrentUser {
  name: string;
  role: 'student' | 'teacher' | 'admin';
  [key: string]: unknown;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [lightMode, setLightMode] = useState(false);

  const handleLogout = async () => {
    await addLog(currentUser, 'Portal Principal', 'Cierre de sesión');
    setCurrentUser(null);
  };

  return (
    <div className={lightMode ? 'light' : 'dark'} style={{ minHeight: '100vh', padding: 16 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>UJCV Academic Portal</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setLightMode(!lightMode)}>
            {lightMode ? '🌙 Modo Oscuro' : '☀️ Modo Claro'}
          </button>
          {currentUser && (
            <button onClick={handleLogout}>Cerrar Sesión ({currentUser.name})</button>
          )}
        </div>
      </header>

      {!currentUser && <Login onLoginSuccess={setCurrentUser} />}
      {currentUser?.role === 'student' && <StudentDashboard currentUser={currentUser} />}
      {currentUser?.role === 'teacher' && <TeacherDashboard currentUser={currentUser} />}
      {currentUser?.role === 'admin' && <AdminDashboard />}
    </div>
  );
}