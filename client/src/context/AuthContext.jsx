import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('releasepilot_token') || sessionStorage.getItem('releasepilot_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then(({ data }) => {
        setUser(data.data.user);
        setOrganization(data.data.organization);
      })
      .catch(() => {
        localStorage.removeItem('releasepilot_token');
        sessionStorage.removeItem('releasepilot_token');
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password, rememberMe = true) {
    const { data } = await api.post('/auth/login', { email, password });
    if (rememberMe) {
      localStorage.setItem('releasepilot_token', data.data.token);
      sessionStorage.removeItem('releasepilot_token');
    } else {
      sessionStorage.setItem('releasepilot_token', data.data.token);
      localStorage.removeItem('releasepilot_token');
    }
    setUser(data.data.user);
    setOrganization(data.data.organization);
  }

  async function register(input) {
    const { data } = await api.post('/auth/register', input);
    localStorage.setItem('releasepilot_token', data.data.token);
    sessionStorage.removeItem('releasepilot_token');
    setUser(data.data.user);
    setOrganization(data.data.organization);
  }

  async function logout() {
    await api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('releasepilot_token');
    sessionStorage.removeItem('releasepilot_token');
    setUser(null);
    setOrganization(null);
  }

  const value = useMemo(() => ({ user, organization, loading, login, register, logout }), [user, organization, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
