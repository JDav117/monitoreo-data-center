import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from './routes/Layout.jsx';
import Lobby from './routes/Lobby.jsx';
import Monitor from './routes/Monitor.jsx';
import Bridge from './routes/Bridge.jsx';
import { useGameStore } from './store/useGameStore.js';

function RoleGuard({ role, children }) {
  const playerRole = useGameStore((s) => s.role);
  const connected = useGameStore((s) => s.connected);
  if (!connected || !playerRole) return <Navigate to="/" replace />;
  if (playerRole !== role) {
    return <Navigate to={playerRole === 'monitor' ? '/ops/monitor' : '/ops/bridge'} replace />;
  }
  return children;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Lobby /> },
      {
        path: 'ops/monitor',
        element: (
          <RoleGuard role="monitor">
            <Monitor />
          </RoleGuard>
        )
      },
      {
        path: 'ops/bridge',
        element: (
          <RoleGuard role="tecnico">
            <Bridge />
          </RoleGuard>
        )
      },
      { path: '*', element: <Navigate to="/" replace /> }
    ]
  }
]);
