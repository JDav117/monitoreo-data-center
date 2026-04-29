import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useGameStore } from '../store/useGameStore.js';

const statusBg = {
  NOMINAL: 'from-transparent via-transparent to-transparent',
  ALERTA:  'from-amber-900/20 via-transparent to-amber-900/10',
  CRITICO: 'from-red-900/30 via-red-950/10 to-red-900/20'
};

export default function Layout() {
  const status = useGameStore((s) => s.status);
  const connected = useGameStore((s) => s.connected);
  const { pathname } = useLocation();
  const showNav = connected && pathname !== '/';

  return (
    <div className={`min-h-full flex flex-col transition-colors duration-700 bg-gradient-to-br ${statusBg[status] || statusBg.NOMINAL}`}>
      {showNav && <Navbar />}
      <main className="flex-1 relative scanline">
        <div className="sweep-bar" />
        <Outlet />
      </main>
    </div>
  );
}
