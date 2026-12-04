export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

const API_BASE = 'http://localhost:8081/api/auth';
const STORAGE_KEY = 'event_app_auth_session';

export async function loginUser(email: string, password: string): Promise<AuthSession> {
  const response = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

export async function signupUser(
  fullName: string,
  email: string,
  password: string
): Promise<AuthSession> {
  const response = await fetch(`${API_BASE}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName, email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Sign up failed');
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

export function getSavedSession(): AuthSession | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function logoutUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}