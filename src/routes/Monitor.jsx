import { useGameStore } from '../store/useGameStore.js';
import BarMeter from '../components/BarMeter.jsx';
import LogPanel from '../components/LogPanel.jsx';
import Frame from '../components/Frame.jsx';
import { IconRack, IconWave, IconAlert, IconCool, IconShield, IconKey, IconRadar } from '../components/Icon.jsx';

export default function Monitor() {
  const { metrics, status, securityCode, codeAccepted } = useGameStore();

  const statusBox = {
    NOMINAL: 'border-cmd-ok/40 text-cmd-ok bg-cmd-ok/5',
    ALERTA:  'border-cmd-warn/50 text-cmd-warn bg-cmd-warn/10 animate-pulse',
    CRITICO: 'border-cmd-danger/60 text-cmd-danger bg-cmd-danger/10 animate-pulse-fast'
  }[status];

  return (
    <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Header */}
      <div className="lg:col-span-12 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <IconRadar className="text-cmd-accent" width={26} height={26} />
          <div>
            <h1 className="font-display text-xl tracking-[0.3em] text-cmd-accent uppercase">Sala de Monitoreo</h1>
            <p className="text-[10px] font-mono uppercase tracking-widest text-cmd-dim">
              READ-ONLY · TELEMETRY STREAM · SECTOR-7
            </p>
          </div>
        </div>
        <span className="stamp text-cmd-dim border-cmd-dim/50">
          PERSPECTIVE → OP-01
        </span>
      </div>

      {/* Métricas principales */}
      <BarMeter
        label="Temperatura Racks"
        value={metrics.rackTemp}
        unit="°C"
        max={100}
        thresholds={{ warn: 60, danger: 78 }}
        Icon={IconRack}
        code="// THM-01"
      />
      <BarMeter
        label="Ancho de Banda"
        value={metrics.bandwidth}
        unit="%"
        max={100}
        thresholds={{ warn: 75, danger: 90 }}
        Icon={IconWave}
        code="// NET-04"
      />
      <BarMeter
        label="Intentos DDoS"
        value={metrics.ddosAttempts}
        unit="/s"
        max={80}
        thresholds={{ warn: 20, danger: 45 }}
        Icon={IconAlert}
        code="// SEC-09"
      />

      {/* Subsistemas (col-span 6 para dejar espacio al code panel) */}
      <Frame title="Subsistemas" code="// SUB-Δ" className="lg:col-span-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <SubsystemCard
            Icon={IconCool}
            label="Refrigeración A/C"
            value={`${metrics.cooling}%`}
            valueClass="text-cmd-accent"
            footer={
              <div className="flex gap-[2px] mt-2">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 ${i < Math.round(metrics.cooling / 5) ? 'bg-cmd-accent' : 'bg-cmd-border/60'}`}
                  />
                ))}
              </div>
            }
          />
          <SubsystemCard
            Icon={IconShield}
            label="Firewall Emergencia"
            value={metrics.firewall ? 'ACTIVO' : 'INACTIVO'}
            valueClass={metrics.firewall ? 'text-cmd-ok' : 'text-cmd-dim'}
            badge={metrics.firewall ? 'ARMED' : 'STBY'}
            badgeClass={metrics.firewall ? 'border-cmd-ok/60 text-cmd-ok' : 'border-cmd-dim/60 text-cmd-dim'}
          />
        </div>
      </Frame>

      {/* Código de autorización */}
      <Frame
        title="Authorization Key"
        code="// SEC-CODE"
        variant={codeAccepted ? 'cyan' : 'amber'}
        className="lg:col-span-4"
      >
        <div className="flex flex-col h-full">
          <p className="text-[11px] text-cmd-dim leading-relaxed mb-3 font-mono">
            ▸ Comunique este código por <span className="text-cmd-warn">canal de voz</span> a su Técnico para autorizar protocolos de emergencia.
          </p>
          <div className="relative bg-black/70 border border-cmd-border py-6 px-3 overflow-hidden">
            <div className="absolute inset-0 opacity-30 pointer-events-none"
                 style={{
                   backgroundImage:
                     'repeating-linear-gradient(0deg, transparent 0 4px, rgba(0,224,212,0.06) 4px 5px)'
                 }}/>
            <div className="flex items-center justify-center gap-2 relative">
              <IconKey className={codeAccepted ? 'text-cmd-ok' : 'text-cmd-warn'} width={20} height={20} />
              <span className={`font-display font-bold text-4xl tracking-[0.5em] ${
                codeAccepted ? 'text-cmd-ok glow' : 'text-cmd-warn glow animate-flicker'
              }`}>
                {securityCode}
              </span>
            </div>
            <div className="text-center mt-2 text-[9px] font-mono tracking-[0.4em] text-cmd-dim">
              ROTATING-KEY · AES-256
            </div>
          </div>
          <div className="mt-3 text-center text-[10px] font-mono uppercase tracking-widest">
            {codeAccepted ? (
              <span className="text-cmd-ok">✓ AUTORIZACIÓN VERIFICADA</span>
            ) : (
              <span className="text-cmd-dim">ESPERANDO INPUT DEL TÉCNICO…</span>
            )}
          </div>

          <div className={`mt-4 text-center py-2 border text-[11px] font-mono uppercase tracking-[0.3em] ${statusBox}`}>
            ● SYSTEM // {status}
          </div>
        </div>
      </Frame>

      {/* Logs */}
      <div className="lg:col-span-12">
        <LogPanel height="h-56" />
      </div>
    </div>
  );
}

function SubsystemCard({ Icon, label, value, valueClass, footer, badge, badgeClass }) {
  return (
    <div className="border border-cmd-border bg-black/40 p-3 relative">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-cmd-dim">
          {Icon && <Icon width={14} height={14} />} {label}
        </div>
        {badge && <span className={`stamp ${badgeClass}`}>{badge}</span>}
      </div>
      <div className={`font-display text-2xl font-bold mt-2 ${valueClass}`}>{value}</div>
      {footer}
    </div>
  );
}
