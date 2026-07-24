import { AuthExpiredError, type User } from '../types/auth';
import { MEDINA_API_BASE } from './auth';
import { clearSession, getAccessToken, saveUser } from './storage';

const PROFILE_URL = `${MEDINA_API_BASE}/profile`;
const CHANGE_PASSWORD_URL = `${MEDINA_API_BASE}/change-password`;

export type UpdateProfilePayload = {
  email: string;
  cedula: string;
  celular: string;
};

export type ChangePasswordPayload = {
  current_password: string;
  new_password: string;
  confirm_password: string;
};

type ApiEnvelope = {
  success?: boolean;
  message?: string;
  user?: User | Record<string, unknown>;
  data?: User | Record<string, unknown>;
};

function normalizeUserPartial(
  raw: User | Record<string, unknown>,
  fallback: User,
): User {
  return {
    id: String(raw.id ?? fallback.id),
    name: String(raw.name ?? fallback.name),
    email: String(raw.email ?? fallback.email),
    cedula: String(raw.cedula ?? fallback.cedula),
    celular: String(raw.celular ?? fallback.celular),
    rol: String(raw.rol ?? fallback.rol),
    status: String(raw.status ?? fallback.status),
    firma: String(raw.firma ?? fallback.firma),
  };
}

async function authorizedJson(
  url: string,
  body: Record<string, string>,
): Promise<{ response: Response; data: ApiEnvelope }> {
  const token = await getAccessToken();
  if (!token) {
    throw new AuthExpiredError('No hay sesión activa. Inicia sesión de nuevo.');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  let data: ApiEnvelope = {};
  try {
    data = (await response.json()) as ApiEnvelope;
  } catch {
    if (response.status === 401) {
      await clearSession();
      throw new AuthExpiredError('Token inválido o expirado. Inicia sesión de nuevo.');
    }
    throw new Error(
      response.status
        ? `Respuesta inválida del servidor (${response.status}).`
        : 'La respuesta del servidor no es válida.',
    );
  }

  if (response.status === 401) {
    await clearSession();
    throw new AuthExpiredError(data.message || 'Token inválido o expirado. Inicia sesión de nuevo.');
  }

  return { response, data };
}

/**
 * Actualiza email, cédula y celular del usuario autenticado.
 * POST /api/medina/profile
 */
export async function updateProfile(
  currentUser: User,
  payload: UpdateProfilePayload,
): Promise<User> {
  const { response, data } = await authorizedJson(PROFILE_URL, {
    email: payload.email.trim(),
    cedula: payload.cedula.trim(),
    celular: payload.celular.trim(),
  });

  if (!response.ok || data.success === false) {
    if (response.status === 422) {
      throw new Error(data.message || 'Revisa el correo, la cédula o el celular.');
    }
    throw new Error(data.message || `No se pudo actualizar el perfil (${response.status}).`);
  }

  const rawUser = data.user || data.data;
  const nextUser = rawUser
    ? normalizeUserPartial(rawUser, {
        ...currentUser,
        email: payload.email.trim(),
        cedula: payload.cedula.trim(),
        celular: payload.celular.trim(),
      })
    : {
        ...currentUser,
        email: payload.email.trim(),
        cedula: payload.cedula.trim(),
        celular: payload.celular.trim(),
      };

  await saveUser(nextUser);
  return nextUser;
}

/**
 * Cambia la contraseña del usuario autenticado.
 * POST /api/medina/change-password
 */
export async function changePassword(payload: ChangePasswordPayload): Promise<string> {
  const { response, data } = await authorizedJson(CHANGE_PASSWORD_URL, {
    current_password: payload.current_password,
    new_password: payload.new_password,
    confirm_password: payload.confirm_password,
  });

  if (!response.ok || data.success === false) {
    if (response.status === 422) {
      throw new Error(
        data.message || 'La contraseña actual es incorrecta o la nueva no es válida.',
      );
    }
    throw new Error(data.message || `No se pudo cambiar la contraseña (${response.status}).`);
  }

  return data.message || 'Contraseña actualizada correctamente.';
}

export function isAuthExpiredError(err: unknown): err is AuthExpiredError {
  return err instanceof AuthExpiredError || (err as { name?: string })?.name === 'AuthExpiredError';
}
