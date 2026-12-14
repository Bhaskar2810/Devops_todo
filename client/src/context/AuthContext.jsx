import { createContext, useCallback, useEffect, useState } from 'react';
import { fetchCurrentUser, loginUser, registerUser } from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  const saveSession = (nextUser, nextToken) => {
    localStorage.setItem('token', nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  const clearSession = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const data = await fetchCurrentUser();
        if (isMounted) {
          setUser(data.user);
        }
      } catch {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifySession();
    return () => {
      isMounted = false;
    };
  }, [token, clearSession]);

  const register = async (payload) => {
    const data = await registerUser(payload);
    saveSession(data.user, data.token);
    return data.user;
  };

  const login = async (payload) => {
    const data = await loginUser(payload);
    saveSession(data.user, data.token);
    return data.user;
  };

  const logout = () => {
    clearSession();
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
