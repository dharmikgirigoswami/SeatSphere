import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Building2, ChevronDown, Check, ShieldCheck, Compass, Radio } from 'lucide-react';
import { CITIES } from '../data/movies';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import SeatSphereLogo from './SeatSphereLogo';
import LiveDataModal from './LiveDataModal';

export default function Navbar() {
  const { selectedCity, setSelectedCity, liveStatus } = useAppData();
  const { currentUser, isAdmin } = useAuth();
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setCityMenuOpen(false);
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
    <header className="w-full border-b border-white/[0.04] bg-[#0a0a0b]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-6">
          <SeatSphereLogo />
          <Link
            to="/movies"
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
              location.pathname === '/movies'
                ? 'bg-white/10 text-white'
                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Compass className="h-3.5 w-3.5 text-[#ef4444]" />
            Explore Movies
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Live Data Status Pill */}
          <button
            type="button"
            onClick={() => setLiveModalOpen(true)}
            title="Configure real-time TMDB movies & OpenStreetMap theatres"
            className="hidden md:flex h-10 items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-3.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white cursor-pointer"
          >
            <Radio
              className={`h-3.5 w-3.5 ${
                liveStatus.syncing
                  ? 'animate-pulse text-amber-400'
                  : liveStatus.theatresSource === 'osm' || liveStatus.moviesSource === 'tmdb'
                    ? 'text-emerald-400'
                    : 'text-zinc-400'
              }`}
            />
            <span>{liveStatus.syncing ? 'Syncing...' : 'Live Data'}</span>
          </button>

          {/* City Selector */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCityMenuOpen((prev) => !prev)}
              className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-4 text-[13.5px] font-medium text-white transition-colors hover:border-white/20 hover:bg-[#1c1c1f] cursor-pointer"
              aria-expanded={cityMenuOpen}
              aria-haspopup="listbox"
            >
              <Building2 className="h-3.5 w-3.5 text-[#ef4444]" />
              <span>{selectedCity}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
                  cityMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {cityMenuOpen && (
              <div
                role="listbox"
                className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-white/10 bg-[#141416] p-1.5 shadow-2xl shadow-black/80"
              >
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
                          ? 'bg-white/10 font-medium text-white'
                          : 'text-zinc-300 hover:bg-white/5 hover:text-white'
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
              className="hidden sm:flex h-10 items-center gap-1.5 rounded-full border border-[#ef4444]/30 bg-[#ef4444]/10 px-4 text-[13px] font-medium text-[#ef4444] transition-colors hover:bg-[#ef4444]/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          )}

          {currentUser ? (
            <Link
              to="/profile"
              className="flex h-10 items-center gap-2.5 rounded-full border border-white/10 bg-[#141416] pr-4 pl-1.5 text-[13.5px] font-medium text-white transition-colors hover:border-white/20 hover:bg-[#1c1c1f]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ef4444] text-xs font-bold text-white">
                {initials}
              </span>
              <span className="hidden sm:inline max-w-[110px] truncate">
                {currentUser.fullName.split(' ')[0]}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              state={{ from: location.pathname }}
              className="flex h-10 items-center justify-center rounded-full border border-white/10 bg-[#141416] px-5 text-[13.5px] font-medium text-white transition-colors hover:border-white/20 hover:bg-[#1c1c1f]"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
      <LiveDataModal isOpen={liveModalOpen} onClose={() => setLiveModalOpen(false)} />
    </header>
  );
}
