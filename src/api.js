const DB_KEY = 'ujcv_suite_tematica_v4';

export function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  return raw ? JSON.parse(raw) : { students: [], submissions: [], logs: [] };
}

export function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export async function apiRequest(endpoint, options = {}) {
  try {
    const res = await fetch('https://lab-fisica-ujcv.onrender.com/api' + endpoint, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (err) {
    console.warn('Usando respaldo local:', err);
    return loadDB();
  }
}

export async function addLog(currentUser, moduleName, actionText) {
  if (!currentUser) return;
  const entry = {
    time: new Date().toLocaleString('es-HN'),
    user: currentUser.name,
    userId: currentUser.id,
    role: currentUser.roleLabel,
    module: moduleName,
    action: actionText,
  };
  await apiRequest('/logs', {
    method: 'POST',
    body: JSON.stringify(entry),
  });
}