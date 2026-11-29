import { useEffect, useState } from 'react';
import { registerUnauthorizedHandler, setCsrfToken } from '../services/api';
import {
  fetchCsrfToken,
  getCurrentUser,
  loginRequest,
  logoutRequest,
  updateMyProfile,
} from '../services/authService';
import { AuthContext } from './useAuth';

/**
 * Provides authenticated user state hydrated from the backend HTTP-only JWT cookie.
 * Automatically clears client state when an expired session (401) is detected.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
      setProfile(null);
      setSessionExpired(true);
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((res) => {
        if (!active) return;
        setUser(res.user || null);
        setProfile(res.profile || null);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setProfile(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async ({ identifier, password }) => {
    await fetchCsrfToken().catch(() => null);
    const res = await loginRequest({ identifier, password });
    setSessionExpired(false);
    setUser(res.user);
    setProfile(res.profile || null);
    return res;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      setCsrfToken(null);
      setSessionExpired(false);
      setUser(null);
      setProfile(null);
    }
  };

  const updateProfileName = async (name) => {
    const res = await updateMyProfile({ name });
    setUser(res.user);
    if (res.profile !== undefined) setProfile(res.profile);
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        sessionExpired,
        clearSessionExpired: () => setSessionExpired(false),
        isAuthenticated: Boolean(user),
        login,
        logout,
        updateProfileName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
