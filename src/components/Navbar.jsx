import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore.js';
import { IconLogo, IconPower, IconRadar, IconWrench } from './Icon.jsx';

const statusStyle = {
  NOMINAL: 'text-cmd-ok border-cmd-ok/40',
  ALERTA:  'text-cmd-warn border-cmd-warn/50 animate-pulse',
  CRITICO: 'text-cmd-danger border-cmd-danger/60 animate-pulse-fast'
};

export default function Navbar() {
  const navigate = useNavigate();
  const { playerName, role, status, partnerOnline, demoMode, roomId, abortMission } = useGameStore();
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const handleAbort = () => {
    if (!confirm('¿Abortar la misión y desconectar?')) return;
    abortMission();
    navigate('/', { replace: true });
  };

  const RoleIcon = role === 'monitor' ? IconRadar : IconWrench;

  return (
    <header className="border-b border-cmd-border bg-cmd-panel/85 backdrop-blur sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <IconLogo className="text-cmd-warn" width={22} height={22} />
          <div className="leading-tight">
            <div className="font-display font-bold tracking-[0.4em] text-sm text-cmd-warn">NEXUS-7</div>
            <div className="text-[9px] font-mono tracking-widest text-cmd-dim">CRISIS CONSOLE</div>
          </div>
        </div>

        <span className={`stamp ${statusStyle[status]}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" /> {status}
        </span>

        {demoMode && (
          <span className="stamp text-cmd-warn border-cmd-warn/60">DEMO MODE</span>
        )}

        {roomId && (
          <span className="stamp text-cmd-accent border-cmd-accent/40">
            ROOM <span className="font-bold tracking-[0.3em]">{roomId}</span>
          </span>
        )}

        <span className="hidden md:inline-flex stamp text-cmd-dim">
          {clock.toISOString().slice(11, 19)}Z
        </span>

        <div className="ml-auto flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest">
            <span className={`w-2 h-2 rounded-full ${partnerOnline ? 'bg-cmd-ok' : 'bg-cmd-danger animate-pulse'}`} />
            <span className="text-cmd-dim">PEER</span>
            <span className={partnerOnline ? 'text-cmd-ok' : 'text-cmd-danger'}>
              {partnerOnline ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 border border-cmd-border bg-black/40">
            <RoleIcon className={role === 'monitor' ? 'text-cmd-accent' : 'text-cmd-warn'} width={18} height={18} />
            <div className="leading-tight">
              <div className="font-mono font-bold text-sm text-cmd-ink">{playerName || 'OPERATOR'}</div>
              <div className="text-[9px] uppercase tracking-widest text-cmd-dim">
                /// {role === 'monitor' ? 'OP-01 · MONITOR' : 'OP-02 · TÉCNICO'}
              </div>
            </div>
          </div>

          <button onClick={handleAbort} className="btn-tactical danger">
            <IconPower width={14} height={14} /> ABORT
          </button>
        </div>
      </div>
    </header>
  );
}
