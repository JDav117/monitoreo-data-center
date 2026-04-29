/**
 * Medidor con barra segmentada estilo HUD táctico.
 */
export default function BarMeter({
  label,
  value,
  unit = '',
  max = 100,
  thresholds = { warn: 60, danger: 80 },
  Icon,
  code
}) {
  const safeVal = typeof value === 'number' ? value : 0;
  const pct = Math.max(0, Math.min(100, (safeVal / max) * 100));
  const level = safeVal >= thresholds.danger ? 'danger' : safeVal >= thresholds.warn ? 'warn' : 'ok';

  const colorMap = {
    ok:     { text: 'text-cmd-accent', seg: 'bg-cmd-accent', glow: 'shadow-[0_0_10px_rgba(0,224,212,0.6)]' },
    warn:   { text: 'text-cmd-warn',   seg: 'bg-cmd-warn',   glow: 'shadow-[0_0_10px_rgba(255,122,26,0.6)]' },
    danger: { text: 'text-cmd-danger animate-pulse', seg: 'bg-cmd-danger', glow: 'shadow-[0_0_10px_rgba(255,59,92,0.6)]' }
  }[level];

  const segments = 24;
  const filled = Math.round((pct / 100) * segments);

  return (
    <div className="hud-frame p-3 relative">
      <span className="corner-tr" />
      <span className="corner-bl" />
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="text-cmd-dim" width={16} height={16} />}
          <span className="text-[10px] uppercase tracking-[0.25em] text-cmd-dim font-mono">{label}</span>
        </div>
        {code && <span className="text-[9px] font-mono text-cmd-dim tracking-widest">{code}</span>}
      </div>

      <div className="mt-2 flex items-baseline gap-1">
        <span className={`font-display font-bold text-3xl ${colorMap.text}`}>
          {safeVal.toFixed(1)}
        </span>
        <span className="text-xs font-mono text-cmd-dim">{unit}</span>
      </div>

      <div className="mt-2 flex gap-[2px]">
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 ${
              i < filled
                ? `${colorMap.seg} ${i === filled - 1 ? colorMap.glow : ''}`
                : 'bg-cmd-border/60'
            } transition-colors`}
          />
        ))}
      </div>

      <div className="flex justify-between mt-1 text-[8px] font-mono text-cmd-dim">
        <span>0{unit}</span>
        <span className="text-cmd-line">|</span>
        <span>{Math.round(thresholds.warn)}</span>
        <span className="text-cmd-line">|</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}
