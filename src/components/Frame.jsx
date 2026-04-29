/**
 * Marco HUD con corner brackets + cabecera tipo blueprint.
 * variants: 'amber' (default) | 'cyan' | 'danger'
 */
export default function Frame({
  title,
  code,            // ej: "// SEC-04"
  variant = 'amber',
  children,
  className = '',
  contentClassName = ''
}) {
  return (
    <section className={`hud-frame ${variant === 'cyan' ? 'cyan' : variant === 'danger' ? 'danger' : ''} ${className}`}>
      <span className="corner-tr" />
      <span className="corner-bl" />
      {(title || code) && (
        <header className="flex items-center justify-between px-4 py-2 border-b border-cmd-border bg-black/30">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-cmd-ink/70 font-mono">
            <span className={`w-1.5 h-1.5 ${variant === 'cyan' ? 'bg-cmd-accent' : variant === 'danger' ? 'bg-cmd-danger' : 'bg-cmd-warn'}`} />
            {title}
          </div>
          {code && <span className="text-[10px] text-cmd-dim font-mono tracking-widest">{code}</span>}
        </header>
      )}
      <div className={`p-4 ${contentClassName}`}>{children}</div>
    </section>
  );
}
