import { Outlet } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import Particles from '@/components/Particles';
import Navbar from '@/components/Navbar';
import AuthModal from '@/components/AuthModal';

export default function MainLayout() {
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
      <AuthModal />
    </div>
  );
}
