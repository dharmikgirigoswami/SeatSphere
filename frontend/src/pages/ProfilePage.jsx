import { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import {
  User,
  Ticket,
  Lock,
  Settings,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { CITIES } from '../data/movies';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { currentUser, isAdmin, updateProfile, changePassword, logout } = useAuth();
  const { bookings } = useAppData();
  const { theme, setTheme } = useTheme();

  const [section, setSection] = useState('profile');
  const [editing, setEditing] = useState(false);

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [mobile, setMobile] = useState(currentUser?.mobile || '');
  const [notifications, setNotifications] = useState(currentUser?.notifications ?? true);
  const [preferredCity, setPreferredCity] = useState(currentUser?.preferredCity || 'Surat');
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [pwdFeedback, setPwdFeedback] = useState({ type: '', text: '' });

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: '/profile' }} replace />;
  }

  const myBookings = bookings.filter(
    (b) =>
      b.userId === currentUser.id ||
      b.customerEmail?.toLowerCase() === currentUser.email.toLowerCase()
  );

  const initials = currentUser.fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({ fullName, email, mobile, notifications, preferredCity });
    setEditing(false);
    setProfileMsg('Profile updated and saved.');
    setTimeout(() => setProfileMsg(''), 3000);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPwdFeedback({ type: '', text: '' });
    if (newPwd.length < 8) {
      setPwdFeedback({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPwd !== confirmNewPwd) {
      setPwdFeedback({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    const res = changePassword(currentPwd, newPwd);
    if (!res.ok) {
      setPwdFeedback({ type: 'error', text: res.error });
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmNewPwd('');
    setPwdFeedback({ type: 'success', text: 'Password updated successfully.' });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <main className="mx-auto max-w-[1200px] px-5 pt-8 pb-20 sm:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Sidebar Card */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-white/[0.08] bg-[#141416] p-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#ef4444] to-rose-700 text-2xl font-extrabold text-white shadow-lg">
              {initials}
            </div>
            <h1 className="mt-4 text-xl font-bold text-white">{currentUser.fullName}</h1>
            <p className="text-xs text-zinc-400">{currentUser.email}</p>
            <p className="mt-0.5 text-xs text-zinc-500">+91 {currentUser.mobile}</p>

            {isAdmin && (
              <Link
                to="/admin"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#ef4444]/40 bg-[#ef4444]/10 px-4 py-1.5 text-xs font-semibold text-[#ef4444] hover:bg-[#ef4444]/20"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Open Admin Dashboard
              </Link>
            )}
          </div>

          <nav className="rounded-3xl border border-white/[0.08] bg-[#141416] p-2 space-y-1">
            {[
              { id: 'profile', label: 'Profile Details', icon: User },
              { id: 'bookings', label: `My Bookings (${myBookings.length})`, icon: Ticket },
              { id: 'password', label: 'Change Password', icon: Lock },
              { id: 'settings', label: 'Account Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#262629] text-white'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#ef4444]" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/10 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content Panel */}
        <section className="rounded-3xl border border-white/[0.08] bg-[#141416] p-6 sm:p-8 lg:col-span-8">
          {section === 'profile' && (
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white">Profile Information</h2>
                  <p className="text-xs text-zinc-400">Manage your personal contact details.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing((prev) => !prev)}
                  className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                >
                  {editing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {profileMsg && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{profileMsg}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400">Full Name</label>
                  <input
                    type="text"
                    disabled={!editing}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white disabled:opacity-60 focus:border-white/30 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400">Email Address</label>
                    <input
                      type="email"
                      disabled={!editing}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white disabled:opacity-60 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400">Mobile Number</label>
                    <input
                      type="tel"
                      disabled={!editing}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white disabled:opacity-60 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                </div>

                {editing && (
                  <button
                    type="submit"
                    className="rounded-full bg-[#ef4444] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#dc2626] cursor-pointer"
                  >
                    Save Changes
                  </button>
                )}
              </form>
            </div>
          )}

          {section === 'bookings' && (
            <div>
              <h2 className="border-b border-white/[0.08] pb-4 text-xl font-bold text-white">
                My Bookings
              </h2>
              {myBookings.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {myBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0a0a0b] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#ef4444]">{b.id}</span>
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                            {b.status}
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-bold text-white">{b.movieTitle}</h3>
                        <p className="text-xs text-zinc-400">
                          {b.theatreName} · {b.date} at {b.time} ({b.format})
                        </p>
                        <p className="mt-1 text-xs text-zinc-300">
                          Seats: <strong>{b.seats.map((s) => s.id).join(', ')}</strong>
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-zinc-400">Paid</p>
                        <p className="text-lg font-extrabold text-white">
                          ₹{Number(b.totalAmount).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-sm text-zinc-400">You haven&apos;t booked any tickets yet.</p>
                  <Link
                    to="/movies"
                    className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-xs font-semibold text-black"
                  >
                    Explore Movies
                  </Link>
                </div>
              )}
            </div>
          )}

          {section === 'password' && (
            <div>
              <h2 className="border-b border-white/[0.08] pb-4 text-xl font-bold text-white">
                Change Password
              </h2>
              {pwdFeedback.text && (
                <div
                  className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs ${
                    pwdFeedback.type === 'error'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  {pwdFeedback.type === 'error' ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span>{pwdFeedback.text}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="mt-6 max-w-md space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmNewPwd}
                    onChange={(e) => setConfirmNewPwd(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#ef4444] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#dc2626] cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}

          {section === 'settings' && (
            <div>
              <h2 className="border-b border-white/[0.08] pb-4 text-xl font-bold text-white">
                Account Settings
              </h2>
              <div className="mt-6 space-y-5 max-w-md">
                {/* Appearance / Theme Mode */}
                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Appearance
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold transition-all cursor-pointer ${
                        theme === 'dark'
                          ? 'border-[#ef4444] bg-[#ef4444]/15 text-white'
                          : 'border-white/10 bg-[#0a0a0b] text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      <Moon className="h-4 w-4 text-[#ef4444]" />
                      <span>Dark Mode</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold transition-all cursor-pointer ${
                        theme === 'light'
                          ? 'border-[#ef4444] bg-[#ef4444]/15 text-white'
                          : 'border-white/10 bg-[#0a0a0b] text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      <Sun className="h-4 w-4 text-amber-400" />
                      <span>Light Mode</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400">Preferred City</label>
                  <select
                    value={preferredCity}
                    onChange={(e) => {
                      setPreferredCity(e.target.value);
                      updateProfile({ preferredCity: e.target.value });
                    }}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-sm text-white focus:outline-none cursor-pointer"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0a0a0b] p-4 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-white">Booking & Release Alerts</p>
                    <p className="text-xs text-zinc-400">
                      Receive notifications for ticket confirmations and new releases.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={(e) => {
                      setNotifications(e.target.checked);
                      updateProfile({ notifications: e.target.checked });
                    }}
                    className="h-4 w-4 accent-[#ef4444]"
                  />
                </label>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
