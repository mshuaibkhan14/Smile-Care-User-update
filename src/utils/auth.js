const USER_KEY = 'smilecare_auth_user';
const TOKEN_KEY = 'smilecare_token';

export function saveLoggedInUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function loadLoggedInUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function loadToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearLoggedInUser() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
