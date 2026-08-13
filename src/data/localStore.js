const USERS_KEY = 'smilecare_users';
const APPOINTMENTS_KEY = 'smilecare_appointments';

function readList(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

// Simple unique id — good enough for a client-only mock store (no server
// coordinating ids across clients).
export function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export const getUsers = () => readList(USERS_KEY);
export const saveUsers = (list) => writeList(USERS_KEY, list);

export const getAppointments = () => readList(APPOINTMENTS_KEY);
export const saveAppointments = (list) => writeList(APPOINTMENTS_KEY, list);
