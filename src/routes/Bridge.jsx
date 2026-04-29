import { useState } from 'react';
import { useGameStore } from '../store/useGameStore.js';
import LogPanel from '../components/LogPanel.jsx';
import Frame from '../components/Frame.jsx';
import {
  IconCool, IconReboot, IconShield, IconKey, IconTerminal, IconWrench,
  IconChevron, IconBolt
} from '../components/Icon.jsx';

const COMMANDS = [
  { cmd: 'cool <0-100>', desc: 'Ajusta potencia A/C' },
  { cmd: 'reboot <id>',  desc: 'Reinicia servidor' },
  { cmd: 'firewall',     desc: 'Activa/desactiva firewall' },
  { cmd: 'auth <CODE>',  desc: 'Verifica código de seguridad' },
  { cmd: 'help',         desc: 'Lista comandos' },
  { cmd: 'clear',        desc: 'Limpia terminal local' }
];

export default function Bridge() {
  const { metrics, status, codeAccepted, sendAction, submitSecurityCode } = useGameStore();
  const [coolValue, setCoolValue] = useState(metrics.cooling);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { kind: 'sys', text: 'Terminal lista. Escribe "help" para ver comandos disponibles.' }
  ]);

  const print = (entry) => setHistory((h) => [...h, entry].slice(-200));

  const runCommand = (raw) => {
    const line = raw.trim();
    if (!line) return;
    print({ kind: 'in', text: `$ ${line}` });
    const [cmd, ...args] = line.split(/\s+/);
    switch (cmd.toLowerCase()) {
      case 'help':
        COMMANDS.forEach((c) => print({ kind: 'out', text: `  ${c.cmd.padEnd(22)} ${c.desc}` }));
        break;
      case 'clear':
        setHistory([]);
        break;
      case 'cool': {
        const v = parseInt(args[0], 10);
        if (Number.isNaN(v) || v < 0 || v > 100) {
          print({ kind: 'err', text: 'Uso: cool <0-100>' });
        } else {
          sendAction('cooling:set', { value: v });
          setCoolValue(v);
        }
        break;
      }
      case 'reboot':
        sendAction('server:reboot', { id: args[0] || 'SRV-01' });
        break;
      case 'firewall':
        sendAction('firewall:toggle');
        break;
      case 'auth': {
        const code = args[0];
        if (!code) { print({ kind: 'err', text: 'Uso: auth <CODE>' }); break; }
        submitSecurityCode(code);
        break;
      }
      default:
        print({ kind: 'err', text: `Comando no reconocido: ${cmd}` });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  const statusBox = {
    NOMINAL: 'border-cmd-ok/40 text-cmd-ok',
    ALERTA:  'border-cmd-warn/50 text-cmd-warn animate-pulse',
    CRITICO: 'border-cmd-danger/60 text-cmd-danger animate-pulse-fast'
  }[status];

  return (
    <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Header */}
      <div className="lg:col-span-12 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <IconWrench className="text-cmd-warn" width={26} height={26} />
          <div>
            <h1 className="font-display text-xl tracking-[0.3em] text-cmd-warn uppercase">Puente de Control</h1>
            <p className="text-[10px] font-mono uppercase tracking-widest text-cmd-dim">
              ACTION CONSOLE · COMMAND CHANNEL · SECTOR-7
            </p>
          </div>
        </div>
        <span className={`stamp ${statusBox}`}>● SYSTEM // {status}</span>
      </div>

      {/* Subsistemas de acción */}
      <Frame title="Refrigeración" code="// HVAC-1" variant="cyan" className="lg:col-span-4">
        <div className="flex items-center gap-3 mb-3">
          <IconCool className="text-cmd-accent" width={22} height={22} />
          <div className="flex-1">
            <input
              type="range" min="0" max="100" value={coolValue}
              onChange={(e) => setCoolValue(parseInt(e.target.value, 10))}
              className="w-full accent-cyan-400"
            />
          </div>
          <span className="font-display font-bold text-cmd-accent text-2xl w-16 text-right">{coolValue}%</span>
        </div>
        <div className="flex gap-[2px] mb-3">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 ${i < Math.round(coolValue / 5) ? 'bg-cmd-accent' : 'bg-cmd-border/60'}`} />
          ))}
        </div>
        <button onClick={() => sendAction('cooling:set', { value: coolValue })} className="btn-tactical cyan w-full">
          ❄ APLICAR REFRIGERACIÓN <IconChevron width={12} height={12} />
        </button>
      </Frame>

      <Frame title="Reinicio de Servidores" code="// SRV-Δ" className="lg:col-span-4">
        <div className="grid grid-cols-3 gap-2">
          {['SRV-01', 'SRV-02', 'SRV-03'].map((id) => (
            <button
              key={id}
              onClick={() => sendAction('server:reboot', { id })}
              className="btn-tactical flex-col py-4 gap-1"
            >
              <IconReboot width={20} height={20} />
              {id}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-cmd-dim mt-3 font-mono leading-snug">
          ▸ Reinicia un servidor para liberar carga y mitigar saturación.
        </p>
      </Frame>

      <Frame
        title="Firewall de Emergencia"
        code="// FW-911"
        variant={metrics.firewall ? 'cyan' : 'danger'}
        className="lg:col-span-4"
      >
        <button
          onClick={() => sendAction('firewall:toggle')}
          className={`w-full py-5 border font-display font-bold text-lg tracking-widest uppercase transition flex items-center justify-center gap-3 ${
            metrics.firewall
              ? 'border-cmd-ok/60 text-cmd-ok bg-cmd-ok/10 hover:bg-cmd-ok/20'
              : 'border-cmd-danger/60 text-cmd-danger bg-cmd-danger/10 hover:bg-cmd-danger/30'
          }`}
        >
          <IconShield width={26} height={26} />
          {metrics.firewall ? 'ARMED — DISARM' : 'ARM FIREWALL'}
        </button>
        <p className="text-[10px] text-cmd-dim mt-3 font-mono leading-snug">
          ▸ Acción crítica: {metrics.firewall ? 'desactivar' : 'activar'} barrera perimetral.
        </p>
      </Frame>

      {/* Código + Terminal */}
      <Frame title="Código de Autorización" code="// AUTH-IN" variant="amber" className="lg:col-span-4">
        <p className="text-[11px] text-cmd-dim mb-3 font-mono leading-snug">
          ▸ Pide el código al <span className="text-cmd-accent">Monitor</span> y verifícalo aquí:
        </p>
        <CodeInput onSubmit={submitSecurityCode} accepted={codeAccepted} />
        <div className="mt-3 text-[10px] font-mono uppercase tracking-widest text-center">
          {codeAccepted ? (
            <span className="text-cmd-ok">✓ ACCESO CONCEDIDO</span>
          ) : (
            <span className="text-cmd-dim">A LA ESPERA DE VERIFICACIÓN</span>
          )}
        </div>
      </Frame>

      <Frame
        title="Terminal de Comandos"
        code="// SH-Δ"
        variant="cyan"
        className="lg:col-span-8"
        contentClassName="p-0"
      >
        <div className="flex items-center gap-2 px-3 py-2 border-b border-cmd-border bg-black/40 text-[10px] font-mono text-cmd-dim">
          <IconTerminal width={14} height={14} className="text-cmd-accent" />
          nexus@bridge:~# session
          <span className="ml-auto flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cmd-danger" />
            <span className="w-2 h-2 rounded-full bg-cmd-warn" />
            <span className="w-2 h-2 rounded-full bg-cmd-ok" />
          </span>
        </div>
        <div className="bg-black/80 h-72 overflow-y-auto px-3 py-2 text-xs font-mono space-y-0.5">
          {history.map((h, i) => (
            <div key={i} className={
              h.kind === 'in'  ? 'text-cmd-accent' :
              h.kind === 'err' ? 'text-cmd-danger' :
              h.kind === 'sys' ? 'text-cmd-dim italic' :
              'text-cmd-ink'
            }>{h.text}</div>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex items-center px-3 py-2 border-t border-cmd-border bg-black/60">
          <span className="text-cmd-warn mr-2 font-mono">▶</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="cool 80 · reboot SRV-01 · firewall · auth XXXXXX · help"
            className="flex-1 bg-transparent outline-none text-cmd-accent placeholder-cmd-dim/60 font-mono text-xs"
            autoFocus
          />
          <IconBolt className="text-cmd-warn" width={14} height={14} />
        </form>
      </Frame>

      {/* Logs */}
      <div className="lg:col-span-12">
        <LogPanel height="h-44" />
      </div>
    </div>
  );
}

function CodeInput({ onSubmit, accepted }) {
  const [code, setCode] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    onSubmit(code);
  };
  return (
    <form onSubmit={submit} className="flex gap-2">
      <div className="relative flex-1">
        <IconKey
          width={16} height={16}
          className={`absolute left-3 top-1/2 -translate-y-1/2 ${accepted ? 'text-cmd-ok' : 'text-cmd-warn'}`}
        />
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          maxLength={8}
          placeholder="······"
          className={`w-full bg-black/60 border outline-none pl-10 pr-3 py-2.5 font-mono tracking-[0.5em] text-center ${
            accepted
              ? 'border-cmd-ok/60 text-cmd-ok'
              : 'border-cmd-border text-cmd-warn focus:border-cmd-warn'
          }`}
        />
      </div>
      <button type="submit" className="btn-tactical primary">
        VERIFY
      </button>
    </form>
  );
}
