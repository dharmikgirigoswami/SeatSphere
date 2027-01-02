import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MapPin, NavArrowDown, Check, ShieldCheck, Compass, QrCode, LogOut, User as UserIcon } from 'iconoir-react';
import { CITIES } from '../data/movies';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import SeatSphereLogo from './SeatSphereLogo';

export default function Navbar() {
  const { selectedCity, setSelectedCity } = useAppData();
  const { currentUser, isAdmin, openAuthModal, logout } = useAuth();
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const userMenuRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setCityMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = currentUser?.fullName
    ? currentUser.fullName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-[#0a0a0b]/20 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        {/* Left: Brand + Primary Nav */}
        <div className="flex items-center gap-5 sm:gap-7">
          <SeatSphereLogo />

          <nav aria-label="Main navigation" className="flex items-center gap-1.5">
            <Link
              to="/movies"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-200 active:scale-95 ${
                location.pathname === '/movies'
                  ? 'border border-white/15 bg-white/10 text-white shadow-sm'
                  : 'border border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5 text-[#ef4444]" />
              <span className="hidden sm:inline">Explore Movies</span>
              <span className="sm:hidden">Explore</span>
            </Link>

            {currentUser && (
              <Link
                to="/profile"
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-200 active:scale-95 ${
                  location.pathname === '/profile'
                    ? 'border border-white/15 bg-white/10 text-white shadow-sm'
                    : 'border border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <QrCode className="h-3.5 w-3.5 text-zinc-400" />
                <span>My Tickets</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Right: City Selector + Admin + Auth */}
        <div className="flex items-center gap-2.5">
          {/* City Selector */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCityMenuOpen((prev) => !prev)}
              className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-[#141416]/90 px-3.5 sm:px-4 text-[13.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-200 hover:border-white/25 hover:bg-[#1c1c20] active:scale-95 cursor-pointer"
              aria-expanded={cityMenuOpen}
              aria-haspopup="listbox"
            >
              <MapPin className="h-3.5 w-3.5 text-[#ef4444]" />
              <span>{selectedCity}</span>
              <NavArrowDown
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
                  cityMenuOpen ? 'rotate-180 text-white' : ''
                }`}
              />
            </button>

            {cityMenuOpen && (
              <div
                role="listbox"
                className="animate-fade-up absolute right-0 z-50 mt-2.5 w-52 overflow-hidden rounded-2xl border border-white/12 bg-[#141416]/95 p-1.5 backdrop-blur-xl shadow-2xl shadow-black/80"
              >
                <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  Select City
                </p>
                {CITIES.map((city) => {
                  const isSelected = city === selectedCity;
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setSelectedCity(city);
                        setCityMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13.5px] transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white/10 font-semibold text-white'
                          : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <span>{city}</span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-[#ef4444]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:flex h-10 items-center gap-1.5 rounded-full border border-[#ef4444]/35 bg-[#ef4444]/10 px-4 text-[13px] font-semibold text-[#ef4444] transition-all duration-200 hover:bg-[#ef4444] hover:text-white active:scale-95"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          )}

          {currentUser ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex h-10 items-center gap-2.5 rounded-full border border-white/10 bg-[#141416]/90 pr-3.5 pl-1.5 text-[13.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-200 hover:border-white/25 hover:bg-[#1c1c20] active:scale-95 cursor-pointer"
                aria-expanded={userMenuOpen}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#ef4444] to-rose-700 text-xs font-bold text-white ring-2 ring-[#ef4444]/25">
                  {initials}
                </span>
                <span className="hidden sm:inline max-w-[120px] truncate">
                  {currentUser.fullName.split(' ')[0]}
                </span>
                <NavArrowDown className="h-3.5 w-3.5 text-zinc-400" />
              </button>

              {userMenuOpen && (
                <div className="animate-fade-up absolute right-0 z-50 mt-2.5 w-52 overflow-hidden rounded-2xl border border-white/12 bg-[#141416]/95 p-1.5 backdrop-blur-xl shadow-2xl shadow-black/80">
                  <div className="border-b border-white/10 px-3 py-2">
                    <p className="truncate text-xs font-semibold text-white">{currentUser.fullName}</p>
                    <p className="truncate text-[11px] text-zinc-400">{currentUser.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <UserIcon className="h-3.5 w-3.5" />
                    <span>Profile &amp; Tickets</span>
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setUserMenuOpen(false);
                      await logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-[#ef4444] transition-colors hover:bg-[#ef4444]/10 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="flex h-10 items-center justify-center rounded-full border border-white/15 bg-[#141416]/90 px-5 text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-200 hover:border-[#ef4444] hover:bg-[#ef4444] hover:shadow-lg hover:shadow-[#ef4444]/20 active:scale-95 cursor-pointer"
            >
              Sign in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
