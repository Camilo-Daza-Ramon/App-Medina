import { AuthExpiredError } from '../types/auth';
import { clearSession, getAccessToken } from './storage';

export async function getAuthHeaders(
  extra: Record<string, string> = {},
): Promise<Record<string, string>> {
  const token = await getAccessToken();
  if (!token) {
    throw new AuthExpiredError('No hay sesión activa. Inicia sesión de nuevo.');
  }

  return {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
    'X-Medina-Token': token,
    ...extra,
  };
}

export async function handleUnauthorizedResponse(response: Response): Promise<void> {
  if (response.status !== 401) return;
  await clearSession();
  throw new AuthExpiredError('Token inválido o expirado. Inicia sesión de nuevo.');
}
