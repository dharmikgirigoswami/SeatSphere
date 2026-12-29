import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Film,
  Building2,
  Grid3X3,
  Clock,
  Ticket,
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  ShieldAlert,
  TrendingUp,
  ArrowLeft,
} from 'lucide-react';
import SeatSphereLogo from '../components/SeatSphereLogo';
import { ConfirmDialog, ModalShell } from '../components/AdminCrudModal';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { LANGUAGES, GENRES } from '../data/movies';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'movies', label: 'Manage Movies', icon: Film },
  { id: 'theatres', label: 'Manage Theatres', icon: Building2 },
  { id: 'layouts', label: 'Screens & Layouts', icon: Grid3X3 },
  { id: 'shows', label: 'Manage Shows', icon: Clock },
  { id: 'bookings', label: 'Manage Bookings', icon: Ticket },
  { id: 'users', label: 'Manage Users', icon: Users },
];

export default function AdminDashboardPage() {
  const { currentUser, isAdmin, users, toggleUserRole, deleteUser } = useAuth();
  const {
    movies,
    theatres,
    screenLayouts,
    shows,
    bookings,
    addMovie,
    updateMovie,
    deleteMovie,
    addTheatre,
    updateTheatre,
    deleteTheatre,
    addScreenLayout,
    updateScreenLayout,
    deleteScreenLayout,
    addShow,
    updateShow,
    deleteShow,
    updateBookingStatus,
  } = useAppData();

  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [filterSecondary, setFilterSecondary] = useState('All');
  const [confirmState, setConfirmState] = useState({ open: false, title: '', description: '', onConfirm: null });

  // Form Modal states
  const [movieModal, setMovieModal] = useState({ open: false, editing: null });
  const [theatreModal, setTheatreModal] = useState({ open: false, editing: null });
  const [layoutModal, setLayoutModal] = useState({ open: false, editing: null });
  const [showModal, setShowModal] = useState({ open: false, editing: null });

  // Controlled form state
  const [movieForm, setMovieForm] = useState({
    title: '',
    rating: 'UA13+',
    language: 'Hindi',
    genres: 'Action, Drama',
    duration: '2h 20m',
    releaseYear: 2026,
    releaseDate: '2026-12-26',
    status: 'Now Showing',
    formats: '2D, IMAX',
    tagline: '',
    synopsis: '',
  });

  const [theatreForm, setTheatreForm] = useState({
    name: '',
    address: '',
    city: 'Surat',
    distanceKm: 4.0,
    screens: 4,
    formats: '2D, 3D',
    facilities: 'Dolby Atmos, Parking',
  });

  const [layoutForm, setLayoutForm] = useState({
    name: '',
    rows: 'A, B, C, D, E, F, G, H',
    cols: 12,
    aisleAfterCol: 6,
    premiumRows: 'D, E, F, G',
    reclinerRows: 'H',
  });

  const [showForm, setShowForm] = useState({
    movieId: movies[0]?.id || '',
    theatreId: theatres[0]?.id || '',
    screenId: screenLayouts[0]?.id || '',
    date: '2026-12-26',
    time: '07:30 PM',
    format: '2D',
    basePrice: 240,
    availability: 'Available',
  });

  const totalRevenue = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'Confirmed')
        .reduce((sum, b) => sum + Number(b.totalAmount || 0), 0),
    [bookings]
  );

  // Restrict admin routes to authenticated administrator accounts
  if (!currentUser || !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0b] px-4 text-center">
        <div className="max-w-md rounded-3xl border border-white/10 bg-[#141416] p-8 shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ef4444]/15 text-[#ef4444]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            This dashboard is restricted to authenticated administrator accounts. Sign in with an admin account to continue.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              state={{ from: '/admin' }}
              className="rounded-full bg-[#ef4444] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#dc2626]"
            >
              Admin Login
            </Link>
            <Link
              to="/"
              className="rounded-full border border-white/15 px-6 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/10"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setSearch('');
    setFilterSecondary('All');
  };

  // --- Movie Handlers ---
  const openMovieModal = (movie = null) => {
    if (movie) {
      setMovieForm({
        title: movie.title,
        rating: movie.rating,
        language: movie.language,
        genres: (movie.genres || []).join(', '),
        duration: movie.duration,
        releaseYear: movie.releaseYear || 2026,
        releaseDate: movie.releaseDate || '2026-12-26',
        status: movie.status || 'Now Showing',
        formats: (movie.formats || ['2D']).join(', '),
        tagline: movie.tagline || '',
        synopsis: movie.synopsis || '',
      });
    } else {
      setMovieForm({
        title: '',
        rating: 'UA13+',
        language: 'Hindi',
        genres: 'Action, Drama',
        duration: '2h 20m',
        releaseYear: 2026,
        releaseDate: '2026-12-26',
        status: 'Now Showing',
        formats: '2D, IMAX',
        tagline: '',
        synopsis: '',
      });
    }
    setMovieModal({ open: true, editing: movie });
  };

  const handleSaveMovie = (e) => {
    e.preventDefault();
    const payload = {
      ...movieForm,
      releaseYear: Number(movieForm.releaseYear),
      genres: movieForm.genres.split(',').map((s) => s.trim()).filter(Boolean),
      formats: movieForm.formats.split(',').map((s) => s.trim()).filter(Boolean),
      popularity: movieModal.editing?.popularity || 85,
      cinemasCount: movieModal.editing?.cinemasCount || 5,
      palette: movieModal.editing?.palette || ['#18181b', '#27272a', '#ef4444'],
    };
    if (movieModal.editing) {
      updateMovie(movieModal.editing.id, payload);
    } else {
      addMovie(payload);
    }
    setMovieModal({ open: false, editing: null });
  };

  // --- Theatre Handlers ---
  const openTheatreModal = (theatre = null) => {
    if (theatre) {
      setTheatreForm({
        name: theatre.name,
        address: theatre.address,
        city: theatre.city,
        distanceKm: theatre.distanceKm,
        screens: theatre.screens,
        formats: (theatre.formats || []).join(', '),
        facilities: (theatre.facilities || []).join(', '),
      });
    } else {
      setTheatreForm({
        name: '',
        address: '',
        city: 'Surat',
        distanceKm: 4.0,
        screens: 4,
        formats: '2D, 3D',
        facilities: 'Dolby Atmos, Parking',
      });
    }
    setTheatreModal({ open: true, editing: theatre });
  };

  const handleSaveTheatre = (e) => {
    e.preventDefault();
    const payload = {
      ...theatreForm,
      distanceKm: Number(theatreForm.distanceKm),
      screens: Number(theatreForm.screens),
      formats: theatreForm.formats.split(',').map((s) => s.trim()).filter(Boolean),
      facilities: theatreForm.facilities.split(',').map((s) => s.trim()).filter(Boolean),
    };
    if (theatreModal.editing) {
      updateTheatre(theatreModal.editing.id, payload);
    } else {
      addTheatre(payload);
    }
    setTheatreModal({ open: false, editing: null });
  };

  // --- Layout Handlers ---
  const openLayoutModal = (layout = null) => {
    if (layout) {
      setLayoutForm({
        name: layout.name,
        rows: layout.rows.join(', '),
        cols: layout.cols,
        aisleAfterCol: layout.aisleAfterCol,
        premiumRows: layout.premiumRows.join(', '),
        reclinerRows: layout.reclinerRows.join(', '),
      });
    } else {
      setLayoutForm({
        name: 'Screen 4 · Standard',
        rows: 'A, B, C, D, E, F, G, H',
        cols: 12,
        aisleAfterCol: 6,
        premiumRows: 'D, E, F, G',
        reclinerRows: 'H',
      });
    }
    setLayoutModal({ open: true, editing: layout });
  };

  const handleSaveLayout = (e) => {
    e.preventDefault();
    const payload = {
      name: layoutForm.name,
      rows: layoutForm.rows.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean),
      cols: Number(layoutForm.cols),
      aisleAfterCol: Number(layoutForm.aisleAfterCol),
      premiumRows: layoutForm.premiumRows.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean),
      reclinerRows: layoutForm.reclinerRows.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean),
    };
    if (layoutModal.editing) {
      updateScreenLayout(layoutModal.editing.id, payload);
    } else {
      addScreenLayout(payload);
    }
    setLayoutModal({ open: false, editing: null });
  };

  // --- Show Handlers ---
  const openShowModal = (show = null) => {
    if (show) {
      setShowForm({
        movieId: show.movieId,
        theatreId: show.theatreId,
        screenId: show.screenId,
        date: show.date,
        time: show.time,
        format: show.format,
        basePrice: show.basePrice,
        availability: show.availability,
      });
    } else {
      setShowForm({
        movieId: movies[0]?.id || '',
        theatreId: theatres[0]?.id || '',
        screenId: screenLayouts[0]?.id || '',
        date: '2026-12-26',
        time: '07:30 PM',
        format: '2D',
        basePrice: 240,
        availability: 'Available',
      });
    }
    setShowModal({ open: true, editing: show });
  };

  const handleSaveShow = (e) => {
    e.preventDefault();
    const payload = { ...showForm, basePrice: Number(showForm.basePrice) };
    if (showModal.editing) {
      updateShow(showModal.editing.id, payload);
    } else {
      addShow(payload);
    }
    setShowModal({ open: false, editing: null });
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0b] text-white">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#101012] p-5 lg:flex">
        <div className="mb-8">
          <SeatSphereLogo />
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ef4444]">
            Admin Console
          </p>
        </div>

        <nav className="flex-1 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#ef4444] text-white shadow-md shadow-[#ef4444]/20'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-white/[0.08] pt-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-x-hidden">
        {/* Top Mobile/Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0a0a0b]/95 px-5 py-4 sm:px-8">
          <div>
            <h1 className="text-xl font-extrabold text-white">
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-zinc-400">
              Signed in as <strong className="text-zinc-200">{currentUser.email}</strong>
            </p>
          </div>

          {/* Mobile Tab Selector */}
          <div className="flex items-center gap-2 lg:hidden">
            <select
              value={activeTab}
              onChange={(e) => switchTab(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#141416] px-3 py-2 text-xs text-white"
            >
              {SIDEBAR_ITEMS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <Link
              to="/"
              className="rounded-xl border border-white/10 bg-[#141416] px-3 py-2 text-xs text-zinc-300"
            >
              Site
            </Link>
          </div>
        </header>

        <div className="p-5 sm:p-8">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {[
                  { label: 'Total Users', value: users.length, icon: Users },
                  { label: 'Total Movies', value: movies.length, icon: Film },
                  { label: 'Total Theatres', value: theatres.length, icon: Building2 },
                  { label: 'Total Bookings', value: bookings.length, icon: Ticket },
                  {
                    label: 'Confirmed Revenue',
                    value: `₹${totalRevenue.toFixed(0)}`,
                    icon: TrendingUp,
                    accent: true,
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/[0.08] bg-[#141416] p-5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-zinc-400">{stat.label}</span>
                        <Icon
                          className={`h-4 w-4 ${
                            stat.accent ? 'text-emerald-400' : 'text-[#ef4444]'
                          }`}
                        />
                      </div>
                      <p className="mt-3 text-2xl font-extrabold text-white">{stat.value}</p>
                    </div>
                  );
                })}
              </div>

              {/* Recent Bookings Table */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#141416] p-5">
                <h2 className="text-base font-bold text-white">Recent Bookings</h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-zinc-400">
                        <th className="pb-3 pr-4">Booking ID</th>
                        <th className="pb-3 pr-4">Customer</th>
                        <th className="pb-3 pr-4">Movie</th>
                        <th className="pb-3 pr-4">Seats</th>
                        <th className="pb-3 pr-4">Amount</th>
                        <th className="pb-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {bookings.slice(0, 6).map((b) => (
                        <tr key={b.id} className="text-zinc-200">
                          <td className="py-3 pr-4 font-mono font-bold text-[#ef4444]">{b.id}</td>
                          <td className="py-3 pr-4">{b.customerName}</td>
                          <td className="py-3 pr-4 font-medium text-white">{b.movieTitle}</td>
                          <td className="py-3 pr-4">{b.seats.map((s) => s.id).join(', ')}</td>
                          <td className="py-3 pr-4 font-semibold">
                            ₹{Number(b.totalAmount).toFixed(2)}
                          </td>
                          <td className="py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                b.status === 'Confirmed'
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : 'bg-rose-500/15 text-rose-400'
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* MANAGE MOVIES */}
          {activeTab === 'movies' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search movies..."
                      className="h-10 rounded-xl border border-white/10 bg-[#141416] pr-3 pl-9 text-sm text-white focus:outline-none"
                    />
                  </div>
                  <select
                    value={filterSecondary}
                    onChange={(e) => setFilterSecondary(e.target.value)}
                    className="h-10 rounded-xl border border-white/10 bg-[#141416] px-3 text-sm text-zinc-200"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Now Showing">Now Showing</option>
                    <option value="Coming Soon">Coming Soon</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => openMovieModal()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#dc2626] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Movie
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#141416]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-zinc-400">
                      <th className="p-4">Title</th>
                      <th className="p-4">Language</th>
                      <th className="p-4">Rating</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {movies
                      .filter(
                        (m) =>
                          m.title.toLowerCase().includes(search.toLowerCase()) &&
                          (filterSecondary === 'All' || m.status === filterSecondary)
                      )
                      .map((m) => (
                        <tr key={m.id} className="text-zinc-200">
                          <td className="p-4 font-semibold text-white">{m.title}</td>
                          <td className="p-4">{m.language}</td>
                          <td className="p-4">{m.rating}</td>
                          <td className="p-4">{m.status}</td>
                          <td className="p-4 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                type="button"
                                onClick={() => openMovieModal(m)}
                                className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    open: true,
                                    title: `Delete "${m.title}"?`,
                                    description: 'This removes the movie from the SeatSphere catalog.',
                                    onConfirm: () => {
                                      deleteMovie(m.id);
                                      setConfirmState((s) => ({ ...s, open: false }));
                                    },
                                  })
                                }
                                className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MANAGE THEATRES */}
          {activeTab === 'theatres' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search theatres..."
                    className="h-10 rounded-xl border border-white/10 bg-[#141416] pr-3 pl-9 text-sm text-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => openTheatreModal()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#dc2626] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Theatre
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {theatres
                  .filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
                  .map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#141416] p-5"
                    >
                      <div>
                        <h3 className="text-base font-bold text-white">{t.name}</h3>
                        <p className="mt-1 text-xs text-zinc-400">{t.address}</p>
                        <p className="mt-2 text-xs text-zinc-300">
                          {t.screens} screens · {t.distanceKm} km · {t.formats.join(', ')}
                        </p>
                      </div>
                      <div className="mt-4 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
                        <button
                          type="button"
                          onClick={() => openTheatreModal(t)}
                          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({
                              open: true,
                              title: `Delete "${t.name}"?`,
                              description: 'This removes the theatre from listings.',
                              onConfirm: () => {
                                deleteTheatre(t.id);
                                setConfirmState((s) => ({ ...s, open: false }));
                              },
                            })
                          }
                          className="rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* MANAGE SCREENS & SEAT LAYOUTS */}
          {activeTab === 'layouts' && (
            <div className="space-y-5">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => openLayoutModal()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#dc2626] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Screen Layout
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {screenLayouts.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#141416] p-5"
                  >
                    <h3 className="text-base font-bold text-white">{l.name}</h3>
                    <p className="mt-2 text-xs text-zinc-400">
                      Rows: <span className="text-zinc-200">{l.rows.join(', ')}</span>
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Columns: <span className="text-zinc-200">{l.cols}</span> (aisle after{' '}
                      {l.aisleAfterCol})
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Recliner Rows: <span className="text-amber-300">{l.reclinerRows.join(', ')}</span>
                    </p>
                    <div className="mt-4 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
                      <button
                        type="button"
                        onClick={() => openLayoutModal(l)}
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            open: true,
                            title: `Delete "${l.name}"?`,
                            description: 'This removes the screen seat layout.',
                            onConfirm: () => {
                              deleteScreenLayout(l.id);
                              setConfirmState((s) => ({ ...s, open: false }));
                            },
                          })
                        }
                        className="rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MANAGE SHOWS */}
          {activeTab === 'shows' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter by movie ID or date..."
                    className="h-10 rounded-xl border border-white/10 bg-[#141416] pr-3 pl-9 text-sm text-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => openShowModal()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#dc2626] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Showtime
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#141416]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-zinc-400">
                      <th className="p-4">Movie</th>
                      <th className="p-4">Theatre</th>
                      <th className="p-4">Date & Time</th>
                      <th className="p-4">Format</th>
                      <th className="p-4">Base Price</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {shows
                      .filter(
                        (s) =>
                          s.movieId.toLowerCase().includes(search.toLowerCase()) ||
                          s.date.includes(search)
                      )
                      .slice(0, 25)
                      .map((s) => {
                        const m = movies.find((mv) => mv.id === s.movieId);
                        const t = theatres.find((th) => th.id === s.theatreId);
                        return (
                          <tr key={s.id} className="text-zinc-200">
                            <td className="p-4 font-semibold text-white">
                              {m?.title || s.movieId}
                            </td>
                            <td className="p-4">{t?.name || s.theatreId}</td>
                            <td className="p-4">
                              {s.date} · {s.time}
                            </td>
                            <td className="p-4">{s.format}</td>
                            <td className="p-4">₹{s.basePrice}</td>
                            <td className="p-4 text-right">
                              <div className="inline-flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => openShowModal(s)}
                                  className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmState({
                                      open: true,
                                      title: 'Delete this showtime?',
                                      description: `Removes ${s.date} ${s.time} showtime.`,
                                      onConfirm: () => {
                                        deleteShow(s.id);
                                        setConfirmState((st) => ({ ...st, open: false }));
                                      },
                                    })
                                  }
                                  className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MANAGE BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search booking ID or customer..."
                  className="h-10 rounded-xl border border-white/10 bg-[#141416] px-4 text-sm text-white focus:outline-none"
                />
                <select
                  value={filterSecondary}
                  onChange={(e) => setFilterSecondary(e.target.value)}
                  className="h-10 rounded-xl border border-white/10 bg-[#141416] px-3 text-sm text-zinc-200"
                >
                  <option value="All">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#141416]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-zinc-400">
                      <th className="p-4">ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Movie & Show</th>
                      <th className="p-4">Total</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {bookings
                      .filter(
                        (b) =>
                          (b.id.toLowerCase().includes(search.toLowerCase()) ||
                            b.customerName.toLowerCase().includes(search.toLowerCase())) &&
                          (filterSecondary === 'All' || b.status === filterSecondary)
                      )
                      .map((b) => (
                        <tr key={b.id} className="text-zinc-200">
                          <td className="p-4 font-mono font-bold text-[#ef4444]">{b.id}</td>
                          <td className="p-4">
                            <p className="font-medium text-white">{b.customerName}</p>
                            <p className="text-[11px] text-zinc-400">{b.customerEmail}</p>
                          </td>
                          <td className="p-4">
                            <p className="font-medium text-white">{b.movieTitle}</p>
                            <p className="text-[11px] text-zinc-400">
                              {b.date} · {b.time}
                            </p>
                          </td>
                          <td className="p-4 font-semibold">₹{Number(b.totalAmount).toFixed(2)}</td>
                          <td className="p-4">{b.status}</td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                updateBookingStatus(
                                  b.id,
                                  b.status === 'Confirmed' ? 'Cancelled' : 'Confirmed'
                                )
                              }
                              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
                            >
                              {b.status === 'Confirmed' ? 'Cancel' : 'Restore'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MANAGE USERS */}
          {activeTab === 'users' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user name or email..."
                  className="h-10 rounded-xl border border-white/10 bg-[#141416] px-4 text-sm text-white focus:outline-none"
                />
                <select
                  value={filterSecondary}
                  onChange={(e) => setFilterSecondary(e.target.value)}
                  className="h-10 rounded-xl border border-white/10 bg-[#141416] px-3 text-sm text-zinc-200"
                >
                  <option value="All">All Roles</option>
                  <option value="user">Users</option>
                  <option value="admin">Admins</option>
                </select>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#141416]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-zinc-400">
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Mobile</th>
                      <th className="p-4">Role</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {users
                      .filter(
                        (u) =>
                          (u.fullName.toLowerCase().includes(search.toLowerCase()) ||
                            u.email.toLowerCase().includes(search.toLowerCase())) &&
                          (filterSecondary === 'All' || u.role === filterSecondary)
                      )
                      .map((u) => (
                        <tr key={u.id} className="text-zinc-200">
                          <td className="p-4 font-semibold text-white">{u.fullName}</td>
                          <td className="p-4">{u.email}</td>
                          <td className="p-4">{u.mobile}</td>
                          <td className="p-4">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                u.role === 'admin'
                                  ? 'bg-[#ef4444]/15 text-[#ef4444]'
                                  : 'bg-white/10 text-zinc-300'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                type="button"
                                disabled={u.id === currentUser.id}
                                onClick={() => toggleUserRole(u.id)}
                                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                              >
                                Toggle Role
                              </button>
                              <button
                                type="button"
                                disabled={u.id === currentUser.id}
                                onClick={() =>
                                  setConfirmState({
                                    open: true,
                                    title: `Remove "${u.fullName}"?`,
                                    description: 'This deletes the user account from the local directory.',
                                    onConfirm: () => {
                                      deleteUser(u.id);
                                      setConfirmState((s) => ({ ...s, open: false }));
                                    },
                                  })
                                }
                                className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Movie Modal */}
      <ModalShell
        open={movieModal.open}
        title={movieModal.editing ? 'Edit Movie' : 'Add Movie'}
        onClose={() => setMovieModal({ open: false, editing: null })}
      >
        <form onSubmit={handleSaveMovie} className="space-y-3 text-xs">
          <input
            required
            placeholder="Movie Title"
            value={movieForm.title}
            onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={movieForm.language}
              onChange={(e) => setMovieForm({ ...movieForm, language: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <select
              value={movieForm.status}
              onChange={(e) => setMovieForm({ ...movieForm, status: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            >
              <option value="Now Showing">Now Showing</option>
              <option value="Coming Soon">Coming Soon</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input
              placeholder="Rating (UA13+)"
              value={movieForm.rating}
              onChange={(e) => setMovieForm({ ...movieForm, rating: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
            <input
              placeholder="Duration (2h 20m)"
              value={movieForm.duration}
              onChange={(e) => setMovieForm({ ...movieForm, duration: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
            <input
              type="date"
              value={movieForm.releaseDate}
              onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
          </div>
          <input
            placeholder={`Genres (e.g. ${GENRES.slice(0, 2).join(', ')})`}
            value={movieForm.genres}
            onChange={(e) => setMovieForm({ ...movieForm, genres: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <input
            placeholder="Formats (e.g. 2D, 3D, IMAX)"
            value={movieForm.formats}
            onChange={(e) => setMovieForm({ ...movieForm, formats: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <textarea
            rows={3}
            placeholder="Synopsis"
            value={movieForm.synopsis}
            onChange={(e) => setMovieForm({ ...movieForm, synopsis: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-[#0a0a0b] p-3 text-white"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#ef4444] py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Save Movie
          </button>
        </form>
      </ModalShell>

      {/* Theatre Modal */}
      <ModalShell
        open={theatreModal.open}
        title={theatreModal.editing ? 'Edit Theatre' : 'Add Theatre'}
        onClose={() => setTheatreModal({ open: false, editing: null })}
      >
        <form onSubmit={handleSaveTheatre} className="space-y-3 text-xs">
          <input
            required
            placeholder="Theatre Name"
            value={theatreForm.name}
            onChange={(e) => setTheatreForm({ ...theatreForm, name: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <input
            required
            placeholder="Address"
            value={theatreForm.address}
            onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              step="0.1"
              placeholder="Distance (km)"
              value={theatreForm.distanceKm}
              onChange={(e) => setTheatreForm({ ...theatreForm, distanceKm: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
            <input
              type="number"
              placeholder="Screens"
              value={theatreForm.screens}
              onChange={(e) => setTheatreForm({ ...theatreForm, screens: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
          </div>
          <input
            placeholder="Formats (2D, 3D, IMAX)"
            value={theatreForm.formats}
            onChange={(e) => setTheatreForm({ ...theatreForm, formats: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <input
            placeholder="Facilities (Dolby Atmos, Parking)"
            value={theatreForm.facilities}
            onChange={(e) => setTheatreForm({ ...theatreForm, facilities: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#ef4444] py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Save Theatre
          </button>
        </form>
      </ModalShell>

      {/* Screen Layout Modal */}
      <ModalShell
        open={layoutModal.open}
        title={layoutModal.editing ? 'Edit Screen Layout' : 'Add Screen Layout'}
        onClose={() => setLayoutModal({ open: false, editing: null })}
      >
        <form onSubmit={handleSaveLayout} className="space-y-3 text-xs">
          <input
            required
            placeholder="Screen Name (e.g. Screen 1 · IMAX)"
            value={layoutForm.name}
            onChange={(e) => setLayoutForm({ ...layoutForm, name: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <input
            required
            placeholder="Rows (e.g. A, B, C, D, E, F)"
            value={layoutForm.rows}
            onChange={(e) => setLayoutForm({ ...layoutForm, rows: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Columns"
              value={layoutForm.cols}
              onChange={(e) => setLayoutForm({ ...layoutForm, cols: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
            <input
              type="number"
              placeholder="Aisle After Col"
              value={layoutForm.aisleAfterCol}
              onChange={(e) => setLayoutForm({ ...layoutForm, aisleAfterCol: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
          </div>
          <input
            placeholder="Premium Rows (e.g. D, E, F)"
            value={layoutForm.premiumRows}
            onChange={(e) => setLayoutForm({ ...layoutForm, premiumRows: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <input
            placeholder="Recliner Rows (e.g. H)"
            value={layoutForm.reclinerRows}
            onChange={(e) => setLayoutForm({ ...layoutForm, reclinerRows: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#ef4444] py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Save Layout
          </button>
        </form>
      </ModalShell>

      {/* Show Modal */}
      <ModalShell
        open={showModal.open}
        title={showModal.editing ? 'Edit Showtime' : 'Add Showtime'}
        onClose={() => setShowModal({ open: false, editing: null })}
      >
        <form onSubmit={handleSaveShow} className="space-y-3 text-xs">
          <select
            value={showForm.movieId}
            onChange={(e) => setShowForm({ ...showForm, movieId: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          >
            {movies.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          <select
            value={showForm.theatreId}
            onChange={(e) => setShowForm({ ...showForm, theatreId: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          >
            {theatres.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            value={showForm.screenId}
            onChange={(e) => setShowForm({ ...showForm, screenId: e.target.value })}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
          >
            {screenLayouts.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={showForm.date}
              onChange={(e) => setShowForm({ ...showForm, date: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
            <input
              placeholder="Time (e.g. 07:30 PM)"
              value={showForm.time}
              onChange={(e) => setShowForm({ ...showForm, time: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder="Format (2D / IMAX)"
              value={showForm.format}
              onChange={(e) => setShowForm({ ...showForm, format: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
            <input
              type="number"
              placeholder="Base Price"
              value={showForm.basePrice}
              onChange={(e) => setShowForm({ ...showForm, basePrice: e.target.value })}
              className="h-10 rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[#ef4444] py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Save Showtime
          </button>
        </form>
      </ModalShell>

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
