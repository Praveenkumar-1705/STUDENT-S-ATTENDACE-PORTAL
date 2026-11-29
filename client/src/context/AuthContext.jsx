import { useEffect, useState } from 'react';
import {
  fetchCsrfToken,
  getCurrentUser,
  loginRequest,
  logoutRequest,
} from '../services/authService';
import { AuthContext } from './useAuth';

/**
 * Provides authenticated user state hydrated from the backend HTTP-only JWT cookie.
 * Backend remains the source of truth for all permissions and resource access.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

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
    setUser(res.user);
    setProfile(res.profile || null);
    return res;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
      setProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
