export type User = {
  id: string;
  name: string;
  email: string;
  cedula: string;
  celular: string;
  rol: string;
  status: string;
  firma: string;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  token_type?: string;
  access_token?: string;
  expires_in?: number;
  user?: User | Record<string, unknown>;
};

export type AuthSession = {
  user: User;
  accessToken: string;
  tokenType: string;
  expiresAt: number;
};

export class AuthExpiredError extends Error {
  constructor(message = 'Sesión expirada. Inicia sesión de nuevo.') {
    super(message);
    this.name = 'AuthExpiredError';
  }
}
