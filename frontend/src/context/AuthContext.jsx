import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Configure Axios Defaults
axios.defaults.withCredentials = true;

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('healnova_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [accessToken, setAccessToken] = useState(() => {
    return localStorage.getItem('healnova_token') || null;
  });

  const [loading, setLoading] = useState(true);

  // Set default auth header when accessToken updates
  useEffect(() => {
    if (accessToken) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      localStorage.setItem('healnova_token', accessToken);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('healnova_token');
    }
  }, [accessToken]);

  // Sync user state to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('healnova_user', JSON.stringify(user));
      // Update role CSS variable for theme customization
      const roleAccents = {
        patient: '#0f5c4e',
        staff: '#1d4e89',
        pharmacy: '#6b3fa0',
        admin: '#3a3f37',
        ambulance: '#d93838'
      };
      document.documentElement.style.setProperty('--current-role-accent', roleAccents[user.role] || '#0f5c4e');
    } else {
      localStorage.removeItem('healnova_user');
      document.documentElement.style.setProperty('--current-role-accent', '#0f5c4e');
    }
  }, [user]);

  // Axios response interceptor for token refresh on 401
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const res = await axios.post('/api/auth/refresh');
            if (res.data.accessToken) {
              setAccessToken(res.data.accessToken);
              originalRequest.headers['Authorization'] = `Bearer ${res.data.accessToken}`;
              return axios(originalRequest);
            }
          } catch (refreshErr) {
            logout();
          }
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  // Fetch initial profile check
  useEffect(() => {
    const checkAuth = async () => {
      if (accessToken) {
        try {
          const res = await axios.get('/api/auth/me');
          if (res.data.user) {
            setUser(res.data.user);
          }
        } catch (err) {
          console.warn('Initial session check failed:', err);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  // Login handler
  const login = async (email, password, requiredRole) => {
    const res = await axios.post('/api/auth/login', { email, password, requiredRole });
    if (res.data.accessToken && res.data.user) {
      setAccessToken(res.data.accessToken);
      setUser(res.data.user);
    }
    return res.data;
  };

  // Google Login handler
  const loginWithGoogle = async (googleData) => {
    const res = await axios.post('/api/auth/google', googleData || {});
    if (res.data.accessToken && res.data.user) {
      setAccessToken(res.data.accessToken);
      setUser(res.data.user);
    }
    return res.data;
  };

  // Register handler
  const register = async (formData) => {
    const res = await axios.post('/api/auth/register', formData);
    if (res.data.accessToken && res.data.user) {
      setAccessToken(res.data.accessToken);
      setUser(res.data.user);
    }
    return res.data;
  };

  // Logout handler
  const logout = async () => {
    try {
      await axios.post('/api/auth/logout');
    } catch (err) {
      console.warn('Logout server request failed:', err);
    } finally {
      setAccessToken(null);
      setUser(null);
      localStorage.removeItem('healnova_token');
      localStorage.removeItem('healnova_user');
    }
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, loginWithGoogle, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
