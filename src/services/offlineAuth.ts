import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import type { AuthSession, User } from '../types/auth';

const OFFLINE_AUTH_KEY = '@medina/offline_auth_v1';

export type OfflineAuthRecord = {
  email: string;
  /** SHA-256 de email + contraseña (no se guarda la contraseña en claro). */
  fingerprint: string;
  user: User;
  accessToken: string;
  tokenType: string;
  expiresAt: number;
  updatedAt: string;
};

async function buildFingerprint(email: string, password: string): Promise<string> {
  const material = `${email.trim().toLowerCase()}|${password}|medina-offline-v1`;
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, material);
}

export async function saveOfflineAuth(session: AuthSession, password: string): Promise<void> {
  const email = session.user.email.trim().toLowerCase();
  const fingerprint = await buildFingerprint(email, password);
  const record: OfflineAuthRecord = {
    email,
    fingerprint,
    user: session.user,
    accessToken: session.accessToken,
    tokenType: session.tokenType || 'Bearer',
    expiresAt: session.expiresAt,
    updatedAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(OFFLINE_AUTH_KEY, JSON.stringify(record));
}

export async function getOfflineAuth(): Promise<OfflineAuthRecord | null> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OfflineAuthRecord;
  } catch {
    return null;
  }
}

export async function clearOfflineAuth(): Promise<void> {
  await AsyncStorage.removeItem(OFFLINE_AUTH_KEY);
}

/**
 * Valida correo/contraseña contra la huella local (solo sin red).
 * Devuelve una sesión restaurada si coincide.
 */
export async function loginOffline(
  email: string,
  password: string,
): Promise<AuthSession> {
  const record = await getOfflineAuth();
  if (!record) {
    throw new Error(
      'Sin conexión. Debes iniciar sesión al menos una vez con internet en este dispositivo.',
    );
  }

  const normalized = email.trim().toLowerCase();
  if (normalized !== record.email) {
    throw new Error('Sin conexión. Usa el mismo correo con el que entraste antes en este celular.');
  }

  const fingerprint = await buildFingerprint(normalized, password);
  if (fingerprint !== record.fingerprint) {
    throw new Error('Correo o contraseña incorrectos (validación offline).');
  }

  return {
    user: record.user,
    accessToken: record.accessToken,
    tokenType: record.tokenType || 'Bearer',
    expiresAt: record.expiresAt,
  };
}

export async function hasOfflineAuthForEmail(email: string): Promise<boolean> {
  const record = await getOfflineAuth();
  if (!record) return false;
  return record.email === email.trim().toLowerCase();
}

/** Actualiza el usuario en caché offline (p. ej. tras editar perfil). */
export async function syncOfflineAuthUser(user: User): Promise<void> {
  const record = await getOfflineAuth();
  if (!record) return;

  const nextEmail = user.email.trim().toLowerCase();
  // Si cambió el correo, la huella (email+clave) queda inválida hasta un login online.
  if (nextEmail !== record.email) {
    await clearOfflineAuth();
    return;
  }

  const next: OfflineAuthRecord = {
    ...record,
    user,
    updatedAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(OFFLINE_AUTH_KEY, JSON.stringify(next));
}

/** Actualiza la huella local tras cambiar contraseña (online). */
export async function syncOfflineAuthPassword(newPassword: string): Promise<void> {
  const record = await getOfflineAuth();
  if (!record) return;

  const fingerprint = await buildFingerprint(record.email, newPassword);
  const next: OfflineAuthRecord = {
    ...record,
    fingerprint,
    updatedAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(OFFLINE_AUTH_KEY, JSON.stringify(next));
}
