import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Particles from '@/components/Particles';
import ClickSpark from '@/components/ClickSpark';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import AllMoviesPage from './pages/AllMoviesPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import TheatreShowtimesPage from './pages/TheatreShowtimesPage';
import SeatSelectionPage from './pages/SeatSelectionPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function MainLayout() {
  const { theme } = useTheme();

  return (
    <div id="top" className="relative min-h-screen bg-[#0a0a0b] text-white">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <Particles
          particleColors={['#ffffff', '#e4e4e7', '#ef4444']}
          particleCount={200}
          particleSpread={10}
          speed={0.1}
          particleBaseSize={100}
          glow={0.5}
          twinkle={0.3}
          moveParticlesOnHover
          hoverEffect="parallax"
          sizeRandomness={1}
          shape="circle"
          depthOfField={0}
          connections={false}
          connectionDistance={110}
          particleHoverFactor={1}
          hoverRadius={140}
          drift="none"
          driftSpeed={1}
          alphaParticles={false}
          disableRotation={false}
          cameraDistance={20}
          variation={0}
          opacity={theme === 'light' ? 0.55 : 0.9}
          clickBurst
          intro
          lightMode={theme === 'light'}
        />
      </div>
      <div className="relative z-10">
        <Navbar />
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppDataProvider>
            <AppRoutesWithSpark />
          </AppDataProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

function AppRoutesWithSpark() {
  const { theme } = useTheme();
  return (
    <ClickSpark
      sparkColor={theme === 'light' ? '#ef4444' : '#ffffff'}
      shape="line"
      sparkCount={8}
      sparkSize={14}
      sparkRadius={30}
      duration={500}
    >
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/movies" element={<AllMoviesPage />} />
          <Route path="/movies/:id" element={<MovieDetailsPage />} />
          <Route path="/book/:movieId" element={<TheatreShowtimesPage />} />
          <Route path="/seats/:showId" element={<SeatSelectionPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ClickSpark>
  );
}
