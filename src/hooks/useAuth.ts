import { useCallback, useEffect, useState } from 'react';
import { login as loginRequest } from '../services/auth';
import { getNetworkStatus } from '../services/network';
import { loginOffline, saveOfflineAuth } from '../services/offlineAuth';
import { clearSession, getSession, saveSession } from '../services/storage';
import type { LoginCredentials, User } from '../types/auth';

type AuthState = {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  authenticating: boolean;
  error: string | null;
};

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    loading: true,
    authenticating: false,
    error: null,
  });

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const session = await getSession();
        if (!active) return;
        setState((prev) => ({
          ...prev,
          user: session?.user ?? null,
          accessToken: session?.accessToken ?? null,
          loading: false,
        }));
      } catch {
        if (active) {
          setState((prev) => ({
            ...prev,
            user: null,
            accessToken: null,
            loading: false,
          }));
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setState((prev) => ({ ...prev, authenticating: true, error: null }));

    try {
      const network = await getNetworkStatus();
      let session;

      if (!network.isOnline) {
        // Sin WiFi/datos: valida la huella local guardada en un login previo online.
        session = await loginOffline(credentials.email, credentials.password);
        await saveSession(session);
      } else {
        session = await loginRequest(credentials);
        await saveOfflineAuth(session, credentials.password);
      }

      setState((prev) => ({
        ...prev,
        user: session.user,
        accessToken: session.accessToken,
        authenticating: false,
        error: null,
      }));
      return session;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Ocurrió un error al iniciar sesión.';
      setState((prev) => ({
        ...prev,
        authenticating: false,
        error: message,
      }));
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
    setState((prev) => ({
      ...prev,
      user: null,
      accessToken: null,
      error: null,
    }));
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const updateUser = useCallback((user: User) => {
    setState((prev) => ({ ...prev, user }));
  }, []);

  return {
    user: state.user,
    accessToken: state.accessToken,
    loading: state.loading,
    authenticating: state.authenticating,
    error: state.error,
    isAuthenticated: Boolean(state.user && state.accessToken),
    login,
    logout,
    clearError,
    updateUser,
  };
}
