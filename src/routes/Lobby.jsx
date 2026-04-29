import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore.js';
import Frame from '../components/Frame.jsx';
import { IconRadar, IconWrench, IconLogo, IconChevron, IconAlert } from '../components/Icon.jsx';

const PHRASES = [
  'Última intrusión registrada hace 04:21h',
  'Carga térmica en racks B-2 → 41°C',
  'Tráfico saliente nominal',
  'Subred 10.0.40.0/24 bajo monitoreo',
  'Firewall perimetral: ACTIVO'
];

function genCallsign() {
  const a = ['ECHO', 'NOVA', 'KILO', 'DELTA', 'ZETA', 'ORION', 'VEGA', 'HALO'];
  const n = String(Math.floor(Math.random() * 99) + 1).padStart(2, '0');
  return `${a[Math.floor(Math.random() * a.length)]}-${n}`;
}

export default function Lobby() {
  const navigate = useNavigate();
  const connect = useGameStore((s) => s.connect);
  const [name, setName] = useState('');
  const [role, setRole] = useState(null);
  const [roomId, setRoomId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const sessionId = useMemo(
    () => Math.random().toString(36).slice(2, 8).toUpperCase(),
    []
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !role) return;
    setSubmitting(true);
    connect({
      name: name.trim(),
      role,
      roomId: roomId.trim() ? roomId.trim().toUpperCase() : undefined
    });
    setTimeout(() => {
      navigate(role === 'monitor' ? '/ops/monitor' : '/ops/bridge');
    }, 400);
  };

  return (
    <div className="min-h-full px-4 py-6 lg:py-10">
      <div className="max-w-6xl mx-auto flex items-center justify-between mb-6 text-[10px] font-mono tracking-widest text-cmd-dim">
        <div className="flex items-center gap-3">
          <IconLogo className="text-cmd-warn" width={22} height={22} />
          <div>
            <div className="text-cmd-warn font-bold tracking-[0.4em]">NEXUS-7</div>
            <div className="text-[9px]">CRISIS CONSOLE · DATA CENTER OPS</div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-4">
          <span><span className="text-cmd-warn">●</span> SESSION {sessionId}</span>
          <span>BUILD 7.04.26 / RC-3</span>
          <span className="animate-tick text-cmd-accent">SECURE LINK</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Frame title="Mission Briefing" code="// DOC-A1" className="lg:col-span-2">
          <div className="space-y-4 text-sm">
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-cmd-warn mb-1 font-mono">
                ▸ Situación
              </div>
              <p className="text-cmd-ink/90 leading-relaxed">
                El Data Center <span className="text-cmd-warn">NEXUS-7</span> presenta picos
                térmicos anómalos y un patrón de tráfico compatible con un
                ataque <span className="text-cmd-danger">DDoS coordinado</span>.
                Dos operadores deberán cooperar a través de canales seguros
                independientes.
              </p>
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-cmd-warn mb-1 font-mono">
                ▸ Protocolo
              </div>
              <ol className="text-xs space-y-1.5 text-cmd-ink/80 font-mono">
                <li><span className="text-cmd-dim">01.</span> Identifíquese con su <span className="text-cmd-accent">callsign</span>.</li>
                <li><span className="text-cmd-dim">02.</span> Asuma uno de los dos roles disponibles.</li>
                <li><span className="text-cmd-dim">03.</span> Mantenga comunicación verbal con su par.</li>
                <li><span className="text-cmd-dim">04.</span> El Monitor dicta el código → el Técnico lo ingresa.</li>
              </ol>
            </div>

            <div className="border-t border-cmd-border pt-3">
              <div className="flex items-start gap-2 text-[11px] text-cmd-warn/90 leading-snug">
                <IconAlert width={14} height={14} className="mt-0.5 shrink-0" />
                <span>
                  Si el servidor de mando no responde en <b>3s</b>, se activa
                  automáticamente el <b>MODO DEMO</b> con telemetría sintética.
                </span>
              </div>
            </div>
          </div>
        </Frame>

        <Frame title="Operator Authentication" code="// AUTH-7" variant="cyan" className="lg:col-span-3">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="flex items-end justify-between mb-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-cmd-dim font-mono">
                  ◇ Callsign del Operador
                </label>
                <button
                  type="button"
                  onClick={() => setName(genCallsign())}
                  className="text-[10px] font-mono uppercase tracking-widest text-cmd-accent hover:text-white transition"
                >
                  ⚡ Generar
                </button>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cmd-dim font-mono text-xs">CS:</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value.toUpperCase())}
                  placeholder="ECHO-07"
                  maxLength={20}
                  required
                  className="w-full bg-black/50 border border-cmd-border focus:border-cmd-accent outline-none pl-14 pr-4 py-3 text-cmd-accent placeholder-cmd-dim/60 font-mono tracking-widest"
                />
              </div>
            </div>

            <div>
              <div className="flex items-end justify-between mb-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-cmd-dim font-mono">
                  ◇ ID de Sala <span className="text-cmd-dim/60 normal-case tracking-normal">(opcional)</span>
                </label>
                <span className="text-[10px] font-mono text-cmd-dim">déjalo vacío para crear sala nueva</span>
              </div>
              <div className="relative mb-5">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cmd-dim font-mono text-xs">RM:</span>
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                  placeholder="KX73P"
                  className="w-full bg-black/50 border border-cmd-border focus:border-cmd-warn outline-none pl-14 pr-4 py-3 text-cmd-warn placeholder-cmd-dim/60 font-mono tracking-[0.3em]"
                />
              </div>
              <label className="block text-[10px] uppercase tracking-[0.3em] text-cmd-dim mb-3 font-mono">
                ◇ Asignación de Rol
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <RoleCard
                  active={role === 'monitor'}
                  onClick={() => setRole('monitor')}
                  Icon={IconRadar}
                  tag="OP-01"
                  title="Monitor"
                  subtitle="Telemetry & Auth Code"
                  bullets={['Lectura de sensores', 'Visualiza el código', 'Reporta al Técnico']}
                  accent="cyan"
                />
                <RoleCard
                  active={role === 'tecnico'}
                  onClick={() => setRole('tecnico')}
                  Icon={IconWrench}
                  tag="OP-02"
                  title="Técnico"
                  subtitle="Command & Response"
                  bullets={['Botones de acción', 'Terminal de comandos', 'Verifica el código']}
                  accent="amber"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !name.trim() || !role}
              className="btn-tactical primary w-full py-3.5"
            >
              {submitting ? '◌ ESTABLECIENDO ENLACE…' : '▸ INICIAR TURNO'}
              <IconChevron width={14} height={14} />
            </button>

            <div className="flex items-center justify-between text-[9px] font-mono text-cmd-dim tracking-widest pt-2 border-t border-cmd-border/60">
              <span>SEC-LVL: TS/SCI</span>
              <span className="animate-tick text-cmd-accent">● LINK ENCRYPTED</span>
              <span>{new Date().toISOString().slice(0, 19).replace('T', ' ')}Z</span>
            </div>
          </form>
        </Frame>
      </div>

      <div className="max-w-6xl mx-auto mt-4 border border-cmd-border bg-black/40 text-[11px] font-mono text-cmd-dim ticker">
        <div className="ticker-track py-1.5">
          {Array.from({ length: 2 }).flatMap((_, i) =>
            PHRASES.map((p, j) => (
              <span key={`${i}-${j}`} className="px-6">
                <span className="text-cmd-warn">▸</span> {p}
                <span className="text-cmd-line ml-6">|</span>
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function RoleCard({ active, onClick, Icon, tag, title, subtitle, bullets, accent }) {
  const palette =
    accent === 'cyan'
      ? { ring: 'border-cmd-accent', text: 'text-cmd-accent', bg: 'bg-cmd-accent/5' }
      : { ring: 'border-cmd-warn', text: 'text-cmd-warn', bg: 'bg-cmd-warn/5' };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative text-left p-4 border transition-all overflow-hidden ${
        active
          ? `${palette.ring} ${palette.bg} shadow-[0_0_30px_rgba(0,224,212,0.08)]`
          : 'border-cmd-border hover:border-cmd-line bg-black/30'
      }`}
    >
      <div className="absolute top-2 right-2 text-[9px] font-mono tracking-widest text-cmd-dim">
        {tag}
      </div>
      <Icon width={28} height={28} className={active ? palette.text : 'text-cmd-dim'} />
      <div className={`mt-3 font-display font-bold text-lg ${active ? palette.text : 'text-cmd-ink'}`}>
        {title}
      </div>
      <div className="text-[10px] uppercase tracking-widest text-cmd-dim font-mono mb-2">
        {subtitle}
      </div>
      <ul className="text-[11px] text-cmd-ink/80 space-y-0.5 font-mono">
        {bullets.map((b) => (
          <li key={b} className="flex gap-2">
            <span className="text-cmd-dim">›</span>
            {b}
          </li>
        ))}
      </ul>
    </button>
  );
}
