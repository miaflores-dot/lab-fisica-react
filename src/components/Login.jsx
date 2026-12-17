import { useState } from 'react';
import { apiRequest, addLog } from '../api';

export default function Login({ onLoginSuccess }) {
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [career, setCareer] = useState('infotecnologia');
  const [subject, setSubject] = useState('f1');
  const [adminKey, setAdminKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2 || id.trim().length < 3) {
      setError('Ingresa un nombre y código/cuenta válidos.');
      return;
    }
    if (role === 'admin' && adminKey !== 'UJCV2026') {
      setError('Clave administrativa incorrecta.');
      return;
    }

    setError('');
    const roleLabel = role === 'student' ? 'Estudiante' : role === 'teacher' ? 'Maestro' : 'Admin';
    const user = { role, roleLabel, name: name.trim(), id: id.trim(), career, subject };

    if (role === 'student') {
      await apiRequest('/students/login', {
        method: 'POST',
        body: JSON.stringify({ id: user.id, name: user.name, career }),
      });
    }

    await addLog(user, 'Portal Principal', 'Inicio de sesión como ' + roleLabel);
    onLoginSuccess(user);
  };

  return (
    <div style={{ maxWidth: 420, margin: '40px auto', padding: 24, border: '1px solid #334155', borderRadius: 12 }}>
      <h2>Portal UJCV · Iniciar Sesión</h2>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['student', 'teacher', 'admin'].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            style={{
              flex: 1,
              padding: 8,
              background: role === r ? '#00d2ff' : '#1e293b',
              color: role === r ? '#0f172a' : '#e2e8f0',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            {r === 'student' ? 'Estudiante' : r === 'teacher' ? 'Maestro' : 'Admin'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input
          type="text"
          placeholder={role === 'student' ? 'Ej. Mia Flores' : 'Nombre completo'}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          placeholder={role === 'student' ? 'Ej. 2023110050' : 'Código / ID'}
          value={id}
          onChange={(e) => setId(e.target.value)}
        />

        {role === 'student' && (
          <select value={career} onChange={(e) => setCareer(e.target.value)}>
            <option value="infotecnologia">Infotecnología</option>
            <option value="civil">Ingeniería Civil</option>
            <option value="industrial">Ingeniería Industrial</option>
            <option value="marketing">Marketing</option>
          </select>
        )}

        {role === 'teacher' && (
          <select value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="f1">Física I</option>
            <option value="f2">Física II</option>
            <option value="f3">Física III</option>
          </select>
        )}

        {role === 'admin' && (
          <input
            type="password"
            placeholder="Clave Admin (UJCV2026)"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
          />
        )}

        {error && <p style={{ color: '#ef4444', fontSize: 13 }}>{error}</p>}
        <button type="submit" style={{ padding: 10, background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
          Entrar al Portal
        </button>
      </form>
    </div>
  );
}