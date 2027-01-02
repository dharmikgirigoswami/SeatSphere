import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  useEffect(() => {
    let active = true;
    authApi
      .getMe()
      .then((res) => {
        if (active && res?.user) {
          setCurrentUser(res.user);
        }
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode === 'signup' ? 'signup' : 'login');
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const login = async ({ email, password }) => {
    try {
      const data = await authApi.login({ email, password });
      return { ok: true, ...data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const signup = async ({ fullName, email, password, confirmPassword }) => {
    try {
      const data = await authApi.register({ fullName, email, password, confirmPassword });
      return { ok: true, ...data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const verifyOtp = async ({ email, otp }) => {
    try {
      const data = await authApi.verifyOtp({ email, otp });
      if (data?.user) {
        setCurrentUser(data.user);
      }
      return { ok: true, user: data.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const resendOtp = async ({ email }) => {
    try {
      const data = await authApi.resendOtp({ email });
      return { ok: true, ...data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // clear local session regardless
    }
    setCurrentUser(null);
  };

  const updateProfile = (updates) => {
    if (!currentUser) return;
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const requestPasswordReset = async () => ({
    ok: false,
    error: 'Use Email OTP verification in Sign In.',
  });

  const changePassword = () => ({
    ok: false,
    error: 'Password updates are handled via backend auth.',
  });

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        isAdmin: currentUser?.role === 'admin',
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        signup,
        verifyOtp,
        resendOtp,
        logout,
        updateProfile,
        requestPasswordReset,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
