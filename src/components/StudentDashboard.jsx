import { useState, useEffect } from 'react';
import { apiRequest, addLog } from '../api';
import { CAREER_SUBJECTS, SUBJECT_CATALOG } from '../data/catalog';

export default function StudentDashboard({ currentUser }) {
  const [activeTab, setActiveTab] = useState('sims'); // 'sims' | 'tasks'
  const [activeSubjectId, setActiveSubjectId] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  // Estados del formulario de entrega
  const allowedSubjects = CAREER_SUBJECTS[currentUser.career] || ['f1', 'f2', 'f3'];
  const [hwSubject, setHwSubject] = useState(allowedSubjects[0] || 'f1');
  const [hwTitle, setHwTitle] = useState(SUBJECT_CATALOG[allowedSubjects[0] || 'f1']?.topics[0]?.title || '');
  const [hwCompleted, setHwCompleted] = useState(10);
  const [hwNotes, setHwNotes] = useState('');
  const [hwFile, setHwFile] = useState(null);

  const loadSubmissions = async () => {
    const db = await apiRequest('/state');
    const mine = (db.submissions || []).filter((s) => s.studentId === currentUser.id);
    setSubmissions(mine);
  };

  useEffect(() => {
    loadSubmissions();
  }, [currentUser.id]);

  // Actualizar lista de temas cuando cambia la asignatura en el formulario
  const handleSubjectChange = (subKey) => {
    setHwSubject(subKey);
    const firstTopic = SUBJECT_CATALOG[subKey]?.topics[0]?.title || '';
    setHwTitle(firstTopic);
  };

  const handleOpenTopics = (subKey) => {
    setActiveSubjectId(subKey);
    const sub = SUBJECT_CATALOG[subKey];
    if (sub) {
      addLog(currentUser, sub.title, 'Abrió menú de simuladores individuales de la asignatura');
    }
  };

  const handleSubmitHomework = async (e) => {
    e.preventDefault();
    if (!hwNotes.trim()) {
      alert('Por favor ingrese sus observaciones o resultados obtenidos.');
      return;
    }

    const formData = new FormData();
    formData.append('studentId', currentUser.id);
    formData.append('studentName', currentUser.name);
    formData.append('subject', hwSubject);
    formData.append('title', hwTitle);
    formData.append('completed', hwCompleted);
    formData.append('notes', hwNotes.trim());
    if (hwFile) formData.append('file', hwFile);

    try {
      const res = await fetch('https://lab-fisica-ujcv.onrender.com/api/submissions', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Error al guardar en el servidor');

      setHwNotes('');
      setHwFile(null);
      await loadSubmissions();
      alert('¡Práctica entregada y sincronizada con el servidor!');
    } catch (err) {
      alert('No se pudo conectar con el servidor Node.js. Verifica que esté encendido.');
    }
  };

  const activeSubject = activeSubjectId ? SUBJECT_CATALOG[activeSubjectId] : null;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2>Bienvenido, {currentUser.name}</h2>
          <p style={{ color: '#94a3b8', fontSize: 13 }}>
            Cuenta: {currentUser.id} · Carrera: {currentUser.career.toUpperCase()}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => { setActiveTab('sims'); setActiveSubjectId(null); }}
            style={{
              padding: '8px 16px',
              background: activeTab === 'sims' ? '#00d2ff' : '#1e293b',
              color: activeTab === 'sims' ? '#0f172a' : '#e2e8f0',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Simuladores
          </button>
          <button
            onClick={() => { setActiveTab('tasks'); loadSubmissions(); }}
            style={{
              padding: '8px 16px',
              background: activeTab === 'tasks' ? '#00d2ff' : '#1e293b',
              color: activeTab === 'tasks' ? '#0f172a' : '#e2e8f0',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Mis Entregas ({submissions.length})
          </button>
        </div>
      </div>

      {/* PESTAÑA: SIMULADORES */}
      {activeTab === 'sims' && !activeSubject && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {allowedSubjects.map((subKey) => {
            const sub = SUBJECT_CATALOG[subKey];
            if (!sub) return null;
            return (
              <div
                key={subKey}
                onClick={() => handleOpenTopics(subKey)}
                style={{
                  border: '1px solid #334155',
                  borderRadius: 12,
                  padding: 16,
                  cursor: 'pointer',
                  background: '#0f172a',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#00d2ff', fontWeight: 'bold' }}>{sub.code}</span>
                  <span style={{ fontSize: 28 }}>{sub.icon}</span>
                </div>
                <h3 style={{ margin: '8px 0' }}>{sub.title}</h3>
                <p style={{ fontSize: 13, color: '#94a3b8' }}>{sub.desc}</p>
                <div style={{ marginTop: 12, fontSize: 12, color: '#10b981', fontWeight: 'bold' }}>
                  Ver {sub.topics.length} Simuladores Temáticos →
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUBMENÚ: TEMAS DE LA ASIGNATURA */}
      {activeTab === 'sims' && activeSubject && (
        <div>
          <button
            onClick={() => setActiveSubjectId(null)}
            style={{ marginBottom: 16, padding: '6px 12px', cursor: 'pointer' }}
          >
            ← Volver a Asignaturas
          </button>
          <h3>{activeSubject.title}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginTop: 12 }}>
            {activeSubject.topics.map((topic) => (
              <div
                key={topic.id}
                style={{
                  border: '1px solid #334155',
                  borderRadius: 10,
                  padding: 14,
                  background: '#0f172a',
                }}
              >
                <span style={{ fontSize: 11, color: '#00d2ff' }}>{topic.code}</span>
                <h4 style={{ margin: '6px 0' }}>{topic.icon} {topic.title}</h4>
                <code style={{ fontSize: 12, color: '#eab308' }}>{topic.formula}</code>
                <div style={{ marginTop: 12 }}>
                  <button
                    onClick={() => alert(`Aquí se abrirá el componente o iframe del simulador: ${topic.title}`)}
                    style={{ padding: '6px 12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
                  >
                    Abrir Simulador
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PESTAÑA: ENTREGA DE TAREAS */}
      {activeTab === 'tasks' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
          <form onSubmit={handleSubmitHomework} style={{ border: '1px solid #334155', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3>Nueva Entrega</h3>

            <label>
              Asignatura
              <select value={hwSubject} onChange={(e) => handleSubjectChange(e.target.value)} style={{ width: '100%', marginTop: 4 }}>
                {allowedSubjects.map((k) => (
                  <option key={k} value={k}>{SUBJECT_CATALOG[k]?.title}</option>
                ))}
              </select>
            </label>

            <label>
              Tema / Práctica
              <select value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} style={{ width: '100%', marginTop: 4 }}>
                {(SUBJECT_CATALOG[hwSubject]?.topics || []).map((t) => (
                  <option key={t.id} value={t.title}>{t.code} · {t.title}</option>
                ))}
              </select>
            </label>

            <label>
              Ejercicios Completados (0-10)
              <input
                type="number"
                min="0"
                max="10"
                value={hwCompleted}
                onChange={(e) => setHwCompleted(Number(e.target.value))}
                style={{ width: '100%', marginTop: 4 }}
              />
            </label>

            <label>
              Observaciones / Resultados
              <textarea
                rows="3"
                value={hwNotes}
                onChange={(e) => setHwNotes(e.target.value)}
                placeholder="Describe tus resultados..."
                style={{ width: '100%', marginTop: 4 }}
              />
            </label>

            <label>
              Adjuntar Archivo (opcional)
              <input
                type="file"
                onChange={(e) => setHwFile(e.target.files[0] || null)}
                style={{ width: '100%', marginTop: 4 }}
              />
            </label>

            <button type="submit" style={{ padding: 10, background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
              Enviar Práctica
            </button>
          </form>

          <div style={{ border: '1px solid #334155', borderRadius: 12, padding: 16 }}>
            <h3>Historial de Entregas</h3>
            <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12 }}>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Asignatura</th>
                  <th>Tema</th>
                  <th>Ejercicios</th>
                  <th>Nota</th>
                </tr>
              </thead>
              <tbody>
                {submissions.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', color: '#94a3b8' }}>
                      Aún no has registrado entregas.
                    </td>
                  </tr>
                ) : (
                  submissions.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{s.date}</td>
                      <td>{SUBJECT_CATALOG[s.subject]?.title.split(':')[0] || s.subject}</td>
                      <td>
                        <strong>{s.title}</strong>
                        <br />
                        {s.fileUrl ? (
                          <a href={s.fileUrl} target="_blank" rel="noreferrer" style={{ color: '#00d2ff', fontSize: 11 }}>
                            📎 {s.fileName}
                          </a>
                        ) : (
                          <span style={{ fontSize: 11, color: '#94a3b8' }}>{s.fileName || 'Sin archivo'}</span>
                        )}
                      </td>
                      <td>{s.completed}/10</td>
                      <td>{s.grade !== null ? `${s.grade}/100` : 'Pendiente'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}