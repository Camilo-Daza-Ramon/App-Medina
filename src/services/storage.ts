import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthSession, User } from '../types/auth';

const USER_KEY = '@medina/user';
const TOKEN_KEY = '@medina/access_token';
const TOKEN_TYPE_KEY = '@medina/token_type';
const EXPIRES_AT_KEY = '@medina/token_expires_at';

export async function saveSession(session: AuthSession): Promise<void> {
  await AsyncStorage.multiSet([
    [USER_KEY, JSON.stringify(session.user)],
    [TOKEN_KEY, session.accessToken],
    [TOKEN_TYPE_KEY, session.tokenType || 'Bearer'],
    [EXPIRES_AT_KEY, String(session.expiresAt)],
  ]);
}

export async function getSession(): Promise<AuthSession | null> {
  try {
    const pairs = await AsyncStorage.multiGet([
      USER_KEY,
      TOKEN_KEY,
      TOKEN_TYPE_KEY,
      EXPIRES_AT_KEY,
    ]);
    const map = Object.fromEntries(pairs);
    const rawUser = map[USER_KEY];
    const accessToken = map[TOKEN_KEY];
    if (!rawUser || !accessToken) return null;

    const user = JSON.parse(rawUser) as User;
    const expiresAt = Number(map[EXPIRES_AT_KEY] || 0);
    return {
      user,
      accessToken,
      tokenType: map[TOKEN_TYPE_KEY] || 'Bearer',
      expiresAt,
    };
  } catch {
    await clearSession();
    return null;
  }
}

export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  return session?.accessToken || null;
}

export async function saveUser(user: User): Promise<void> {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getUser(): Promise<User | null> {
  const session = await getSession();
  return session?.user || null;
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.multiRemove([USER_KEY, TOKEN_KEY, TOKEN_TYPE_KEY, EXPIRES_AT_KEY]);
}

/** @deprecated usar clearSession */
export async function clearUser(): Promise<void> {
  await clearSession();
}
