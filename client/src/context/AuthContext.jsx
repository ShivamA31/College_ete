import { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const Auth = createContext(null);

export const useAuth = () => {
  const ctx = useContext(Auth);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  const login = useCallback(async (data) => {
    const r = await api.post('/auth/login', data);
    localStorage.setItem('token', r.data.token);
    localStorage.setItem('user', JSON.stringify(r.data.user));
    setUser(r.data.user);
    return r.data;
  }, []);

  const register = useCallback(async (data) => {
    const r = await api.post('/auth/register', data);
    localStorage.setItem('token', r.data.token);
    localStorage.setItem('user', JSON.stringify(r.data.user));
    setUser(r.data.user);
    return r.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  return (
    <Auth.Provider value={{ user, login, register, logout }}>
      {children}
    </Auth.Provider>
  );
}
