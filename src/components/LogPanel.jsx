import { useGameStore } from '../store/useGameStore.js';
import Frame from './Frame.jsx';

const levelColor = {
  ok:     'text-cmd-ok',
  warn:   'text-cmd-warn',
  danger: 'text-cmd-danger',
  cmd:    'text-cmd-accent',
  info:   'text-cmd-ink'
};

const levelGlyph = {
  ok:     '✓',
  warn:   '!',
  danger: '✕',
  cmd:    '›',
  info:   '·'
};

export default function LogPanel({ height = 'h-72', code = '// LOG-Δ' }) {
  const logs = useGameStore((s) => s.logs);
  return (
    <Frame title="Event Log · Stream" code={code} variant="cyan">
      <div className={`bg-black/70 border border-cmd-border font-mono text-xs ${height} overflow-y-auto -m-4`}>
        <ul className="p-3 space-y-1">
          {logs.length === 0 && (
            <li className="text-cmd-dim italic">— sin eventos —</li>
          )}
          {logs.map((l) => (
            <li key={l.id} className="flex gap-2 leading-snug">
              <span className="text-cmd-dim shrink-0">[{l.ts}]</span>
              <span className={`${levelColor[l.level] || levelColor.info} shrink-0 w-3`}>
                {levelGlyph[l.level] || '·'}
              </span>
              <span className={levelColor[l.level] || levelColor.info}>{l.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}
