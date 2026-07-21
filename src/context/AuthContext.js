import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loadState, saveState } from '../utils/localStorage';

const AUTH_STORAGE_KEY = 'motolog-auth';

const AuthContext = createContext(null);

const isSessionValid = (session) => {
  if (!session?.token || !session?.expiration) return false;

  const expiration = new Date(session.expiration).getTime();
  return Number.isFinite(expiration) && expiration > Date.now();
};

export const getStoredSession = () => {
  const session = loadState(AUTH_STORAGE_KEY);
  return isSessionValid(session) ? session : null;
};

export const getAuthToken = () => getStoredSession()?.token || '';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());

  useEffect(() => {
    if (session) {
      saveState(AUTH_STORAGE_KEY, session);
      return;
    }

    localStorage.removeItem(AUTH_STORAGE_KEY);
  }, [session]);

  useEffect(() => {
    if (!session?.expiration) return undefined;

    const timeoutMs = new Date(session.expiration).getTime() - Date.now();
    if (timeoutMs <= 0) {
      setSession(null);
      return undefined;
    }

    const timerId = window.setTimeout(() => setSession(null), timeoutMs);
    return () => window.clearTimeout(timerId);
  }, [session]);

  const value = useMemo(() => ({
    session,
    isAuthenticated: Boolean(session),
    login: (nextSession) => setSession(nextSession),
    logout: () => setSession(null),
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }

  return context;
}
