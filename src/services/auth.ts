import type { AuthSession, LoginCredentials, LoginResponse, User } from '../types/auth';
import { saveSession } from './storage';

export const MEDINA_API_BASE = 'https://easysoft.amigored.co/api/medina';
const LOGIN_URL = `${MEDINA_API_BASE}/login`;

function normalizeUser(raw: User | Record<string, unknown>): User {
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    cedula: String(raw.cedula ?? ''),
    celular: String(raw.celular ?? ''),
    rol: String(raw.rol ?? ''),
    status: String(raw.status ?? ''),
    firma: String(raw.firma ?? ''),
  };
}

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  const response = await fetch(LOGIN_URL, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: credentials.email.trim(),
      password: credentials.password,
    }),
  });

  let data: LoginResponse;
  try {
    data = (await response.json()) as LoginResponse;
  } catch {
    throw new Error('La respuesta del servidor no es válida.');
  }

  if (!response.ok || !data.success || !data.user || !data.access_token) {
    if (response.status === 401) {
      throw new Error(data.message || 'Credenciales inválidas o usuario inactivo.');
    }
    if (response.status === 422) {
      throw new Error(data.message || 'Email o contraseña inválidos.');
    }
    throw new Error(data.message || 'No se pudo iniciar sesión.');
  }

  const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : 86400;
  const session: AuthSession = {
    user: normalizeUser(data.user),
    accessToken: data.access_token,
    tokenType: data.token_type || 'Bearer',
    expiresAt: Date.now() + expiresIn * 1000,
  };

  await saveSession(session);
  return session;
}
