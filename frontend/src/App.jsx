import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { IconoirProvider } from 'iconoir-react';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import ClickSpark from '@/components/ClickSpark';
import MainLayout from '@/layouts/MainLayout';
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
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <IconoirProvider iconProps={{ strokeWidth: 1.75 }}>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <AppDataProvider>
              <AppRoutesWithSpark />
            </AppDataProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </IconoirProvider>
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
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
      </Routes>
    </ClickSpark>
  );
}
