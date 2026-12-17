import { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import { CAREER_SUBJECTS, SUBJECT_CATALOG } from '../data/catalog';

export default function TeacherDashboard({ currentUser }) {
  const [db, setDb] = useState({ students: [], submissions: [], logs: [] });
  const [filterSubject, setFilterSubject] = useState(currentUser.subject || 'all');
  const [gradeInputs, setGradeInputs] = useState({});

  const loadData = async () => {
    const data = await apiRequest('/state');
    const safeData = data || { students: [], submissions: [], logs: [] };
    setDb(safeData);

    // Precargar las notas existentes en los inputs
    const initialGrades = {};
    (safeData.submissions || []).forEach((s) => {
      initialGrades[s.id] = s.grade ?? '';
    });
    setGradeInputs(initialGrades);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGradeChange = (subId, value) => {
    setGradeInputs((prev) => ({ ...prev, [subId]: value }));
  };

  const handleSaveGrade = async (subId) => {
    const val = parseFloat(gradeInputs[subId]);
    if (isNaN(val) || val < 0 || val > 100) {
      alert('Ingrese una calificación entre 0 y 100.');
      return;
    }

    await apiRequest(`/submissions/${subId}/grade`, {
      method: 'POST',
      body: JSON.stringify({
        grade: val,
        teacherName: currentUser?.name || 'Docente UJCV',
        teacherId: currentUser?.id || 'DOC',
      }),
    });
    await loadData();
    alert('Calificación guardada correctamente.');
  };

  const enrolled = filterSubject === 'all'
    ? db.students
    : db.students.filter((s) => (CAREER_SUBJECTS[s.career] || []).includes(filterSubject));

  const totalTopicEx = filterSubject === 'all'
    ? Object.values(SUBJECT_CATALOG).reduce((acc, sub) => acc + sub.topics.length * 10, 0)
    : (SUBJECT_CATALOG[filterSubject]?.topics.length || 3) * 10;

  const filteredSubs = filterSubject === 'all'
    ? db.submissions
    : db.submissions.filter((s) => s.subject === filterSubject);

  const pendingCount = filteredSubs.filter((s) => s.grade === null).length;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2>Panel Docente · {currentUser.name}</h2>
          <p style={{ color: '#94a3b8', fontSize: 13 }}>Código: {currentUser.id}</p>
        </div>

        <label>
          Filtrar Asignatura:{' '}
          <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
            <option value="all">Todas las asignaturas</option>
            <option value="f1">Física I</option>
            <option value="f2">Física II</option>
            <option value="f3">Física III</option>
          </select>
        </label>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <div style={{ border: '1px solid #334155', borderRadius: 10, padding: 14 }}>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Estudiantes Inscritos</span>
          <div style={{ fontSize: 24, fontWeight: 'bold' }}>{enrolled.length}</div>
        </div>
        <div style={{ border: '1px solid #334155', borderRadius: 10, padding: 14 }}>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Entregas Pendientes</span>
          <div style={{ fontSize: 24, fontWeight: 'bold', color: '#eab308' }}>{pendingCount}</div>
        </div>
        <div style={{ border: '1px solid #334155', borderRadius: 10, padding: 14 }}>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Total de Entregas</span>
          <div style={{ fontSize: 24, fontWeight: 'bold', color: '#00d2ff' }}>{filteredSubs.length}</div>
        </div>
      </div>

      {/* PROGRESO DE ESTUDIANTES */}
      <h3>Progreso de Estudiantes</h3>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 24 }}>
        <thead>
          <tr>
            <th>Estudiante</th>
            <th>Carrera</th>
            <th>Progreso de Ejercicios</th>
          </tr>
        </thead>
        <tbody>
          {enrolled.length === 0 ? (
            <tr>
              <td colSpan="3" style={{ textAlign: 'center', color: '#94a3b8' }}>
                No hay estudiantes registrados en esta asignatura.
              </td>
            </tr>
          ) : (
            enrolled.map((st) => {
              const exList = st.completedExercises || [];
              const done = filterSubject === 'all'
                ? exList.length
                : exList.filter((x) => x.startsWith(filterSubject)).length;
              const pct = Math.min(100, Math.round((done / Math.max(1, totalTopicEx)) * 100));

              return (
                <tr key={st.id}>
                  <td>
                    <strong>{st.name}</strong>
                    <br />
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>{st.id}</span>
                  </td>
                  <td style={{ textTransform: 'uppercase', fontSize: 11 }}>{st.career}</td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                      <span>{done}/{totalTopicEx}</span>
                      <span>{pct}%</span>
                    </div>
                    <div style={{ height: 6, background: '#1e293b', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: '#10b981' }} />
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* ENTREGAS PARA CALIFICAR */}
      <h3>Entregas Recibidas</h3>
      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Estudiante</th>
            <th>Práctica / Notas</th>
            <th>Ejercicios</th>
            <th>Calificación (0-100)</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {filteredSubs.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center', color: '#94a3b8' }}>
                No hay entregas registradas en esta asignatura.
              </td>
            </tr>
          ) : (
            filteredSubs.map((s) => (
              <tr key={s.id}>
                <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{s.date}</td>
                <td>
                  <strong>{s.studentName}</strong>
                  <br />
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>{s.studentId}</span>
                </td>
                <td>
                  <strong>{s.title}</strong>
                  <br />
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>{s.notes}</span>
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
                <td>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={gradeInputs[s.id] ?? ''}
                    onChange={(e) => handleGradeChange(s.id, e.target.value)}
                    placeholder="0-100"
                    style={{ width: 70, padding: 4 }}
                  />
                </td>
                <td>
                  <button
                    onClick={() => handleSaveGrade(s.id)}
                    style={{ padding: '6px 12px', background: '#00d2ff', color: '#0f172a', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    Guardar
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}