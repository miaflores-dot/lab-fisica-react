import { useState, useEffect } from 'react';
import { apiRequest } from '../api';

export default function AdminDashboard() {
  const [db, setDb] = useState({ students: [], submissions: [], logs: [] });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const loadData = async () => {
    const data = await apiRequest('/state');
    setDb(data || { students: [], submissions: [], logs: [] });
  };

  useEffect(() => {
    loadData();
  }, []);

  const exportLogsCSV = () => {
    const rows = [
      ['Fecha_Hora', 'Usuario', 'Cuenta_ID', 'Rol', 'Programa', 'Accion'],
      ...db.logs.map((l) => [l.time, l.user, l.userId, l.role, l.module, l.action]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Bitacora_UJCV_${Date.now()}.csv`;
    a.click();
  };

  const resetDemoData = async () => {
    if (!window.confirm('¿Restablecer todos los registros y entregas en el servidor?')) return;
    await apiRequest('/reset', { method: 'POST' });
    await loadData();
  };

  const filteredLogs = db.logs.filter((l) => {
    const matchRole = roleFilter === 'all' || l.role === roleFilter;
    const q = search.toLowerCase();
    const matchText =
      !q ||
      l.user.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.module.toLowerCase().includes(q);
    return matchRole && matchText;
  });

  return (
    <div style={{ padding: 20 }}>
      <h2>Panel Administrativo</h2>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <input placeholder="Buscar en bitácora..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="all">Todos los roles</option>
          <option value="Estudiante">Estudiante</option>
          <option value="Maestro">Maestro</option>
          <option value="Admin">Admin</option>
        </select>
        <button onClick={exportLogsCSV}>Exportar CSV</button>
        <button onClick={resetDemoData} style={{ background: '#ef4444', color: '#fff' }}>Restablecer Datos</button>
      </div>

      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Fecha / Hora</th>
            <th>Usuario</th>
            <th>Rol</th>
            <th>Módulo</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {filteredLogs.map((l, idx) => (
            <tr key={idx}>
              <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{l.time}</td>
              <td><strong>{l.user}</strong> ({l.userId})</td>
              <td>{l.role}</td>
              <td>{l.module}</td>
              <td>{l.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}