import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const USERS_KEY = 'seatsphere_users_v1';
const SESSION_KEY = 'seatsphere_session_v1';

const DEMO_USERS = [
  {
    id: 'usr-demo',
    fullName: 'Aarav Patel',
    email: 'user@seatsphere.com',
    mobile: '9876543210',
    password: 'User@123',
    role: 'user',
    notifications: true,
    preferredCity: 'Surat',
    createdAt: '2026-11-10T10:00:00Z',
  },
  {
    id: 'usr-admin',
    fullName: 'SeatSphere Admin',
    email: 'admin@seatsphere.com',
    mobile: '9998887770',
    password: 'Admin@123',
    role: 'admin',
    notifications: true,
    preferredCity: 'Surat',
    createdAt: '2026-10-01T08:00:00Z',
  },
];

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(DEMO_USERS));
  return DEMO_USERS;
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers);
  const [currentUser, setCurrentUser] = useState(loadSession);

  useEffect(() => {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {
      // ignore storage errors
    }
  }, [users]);

  const persistSession = (user, rememberMe = true) => {
    const safeUser = { ...user };
    delete safeUser.password;
    setCurrentUser(safeUser);
    try {
      if (rememberMe) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
    return safeUser;
  };

  /**
   * Authenticates user against local store (ready to swap with backend POST /api/auth/login).
   */
  const login = async ({ email, password, rememberMe = true }) => {
    await new Promise((r) => setTimeout(r, 450));
    const normalized = email.trim().toLowerCase();
    const match = users.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!match) {
      return { ok: false, error: 'Invalid email address or password.' };
    }
    const safeUser = persistSession(match, rememberMe);
    return { ok: true, user: safeUser };
  };

  /**
   * Registers a new user (ready to swap with backend POST /api/auth/register).
   */
  const signup = async ({ fullName, email, mobile, password }) => {
    await new Promise((r) => setTimeout(r, 500));
    const normalized = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalized,
      mobile: mobile.trim(),
      password,
      role: 'user',
      notifications: true,
      preferredCity: 'Surat',
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, newUser]);
    const safeUser = persistSession(newUser, true);
    return { ok: true, user: safeUser };
  };

  /**
   * Prepares password reset request (backend API required to send real reset email).
   */
  const requestPasswordReset = async (email) => {
    await new Promise((r) => setTimeout(r, 500));
    const normalized = email.trim().toLowerCase();
    const exists = users.some((u) => u.email.toLowerCase() === normalized);
    if (!exists) {
      return {
        ok: false,
        error: 'No account found with that email address in our local directory.',
      };
    }
    return {
      ok: true,
      backendPending: true,
      message:
        'Reset request validated. Connect the backend password-reset API to dispatch an actual reset token email.',
    };
  };

  const updateProfile = (updates) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u))
    );
    persistSession({ ...currentUser, ...updates }, true);
  };

  const changePassword = (currentPwd, newPwd) => {
    if (!currentUser) return { ok: false, error: 'Not authenticated.' };
    const found = users.find((u) => u.id === currentUser.id);
    if (!found || found.password !== currentPwd) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, password: newPwd } : u))
    );
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  };

  // Admin user management helpers
  const toggleUserRole = (userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, role: u.role === 'admin' ? 'user' : 'admin' } : u
      )
    );
  };

  const deleteUser = (userId) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        isAuthenticated: Boolean(currentUser),
        isAdmin: currentUser?.role === 'admin',
        login,
        signup,
        logout,
        requestPasswordReset,
        updateProfile,
        changePassword,
        toggleUserRole,
        deleteUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
