import { create } from 'zustand';
import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';
const MAX_LOGS = 80;

let demoTimer = null;

const initialMetrics = {
  rackTemp: 22,
  bandwidth: 40,
  ddosAttempts: 0,
  cooling: 50,
  firewall: false
};

export const useGameStore = create((set, get) => ({
  // ---- Sesión ----
  socket: null,
  connected: false,
  playerName: '',
  role: null,
  roomId: null,
  partnerOnline: false,
  partnerName: '',
  demoMode: false,
  lastError: null,

  // ---- Estado de la crisis ----
  metrics: { ...initialMetrics },
  status: 'NOMINAL',
  securityCode: '------',
  codeAccepted: false,
  logs: [],

  pushLog: (entry) =>
    set((s) => ({
      logs: [
        {
          id: Date.now() + Math.random(),
          ts: entry.ts || new Date().toLocaleTimeString('en-GB', { hour12: false }),
          level: entry.level || 'info',
          text: entry.text || ''
        },
        ...s.logs
      ].slice(0, MAX_LOGS)
    })),

  connect: ({ name, role, roomId }) => {
    if (get().socket) return;
    set({ playerName: name, role, roomId: roomId || null, lastError: null });

    const socket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      timeout: 4000,
      autoConnect: true
    });

    const demoFallback = setTimeout(() => {
      if (!get().connected) {
        socket.disconnect();
        get().pushLog({ level: 'warn', text: 'Servidor no disponible. Iniciando MODO DEMO local.' });
        set({ demoMode: true, connected: true, partnerOnline: true, roomId: 'DEMO' });
        startDemoLoop(set, get);
      }
    }, 3500);

    socket.on('connect', () => {
      clearTimeout(demoFallback);
      socket.emit('join-room', { roomId: get().roomId || undefined, name, role });
    });

    socket.on('room:joined', ({ roomId: rid, role: r, snapshot }) => {
      set({
        connected: true,
        roomId: rid,
        role: r,
        metrics: snapshot.metrics || initialMetrics,
        status: snapshot.status || 'NOMINAL',
        securityCode: snapshot.securityCode || '------',
        logs: (snapshot.logs || []).map((l) => ({
          id: Math.random(),
          ts: l.ts,
          level: l.level,
          text: l.text
        }))
      });
      get().pushLog({ level: 'ok', text: `Sala ${rid} · enlazado como ${r.toUpperCase()}.` });
    });

    socket.on('room:error', ({ code, message }) => {
      set({ lastError: { code, message } });
      get().pushLog({ level: 'danger', text: `Error de sala: ${message || code}` });
    });

    socket.on('disconnect', () => {
      set({ connected: false, partnerOnline: false });
      get().pushLog({ level: 'warn', text: 'Conexión perdida con el servidor.' });
    });

    socket.on('partner:status', ({ online, name: pname }) => {
      set({ partnerOnline: !!online, partnerName: pname || '' });
      get().pushLog({
        level: online ? 'ok' : 'warn',
        text: online
          ? `Compañero ${pname ? `(${pname}) ` : ''}conectado.`
          : 'Compañero desconectado.'
      });
    });

    socket.on('update-state', (payload) => {
      set((s) => ({
        metrics: { ...s.metrics, ...(payload.metrics || {}) },
        status: payload.status ?? s.status,
        securityCode: payload.securityCode ?? s.securityCode
      }));
    });

    socket.on('event:log', (entry) => get().pushLog(entry));

    socket.on('code:result', ({ ok }) => {
      set({ codeAccepted: ok });
    });

    set({ socket });
  },

  sendAction: (action, payload = {}) => {
    const { socket, demoMode } = get();
    get().pushLog({ level: 'cmd', text: `> ${action} ${JSON.stringify(payload)}` });
    if (demoMode) {
      applyDemoAction(action, payload, set, get);
      return;
    }
    socket?.emit('action', { action, payload });
  },

  submitSecurityCode: (code) => {
    const { socket, demoMode, securityCode } = get();
    if (demoMode) {
      const ok = code.trim().toUpperCase() === securityCode;
      set({ codeAccepted: ok });
      get().pushLog({
        level: ok ? 'ok' : 'danger',
        text: ok ? 'Código ACEPTADO (demo).' : 'Código RECHAZADO (demo).'
      });
      return;
    }
    socket?.emit('code:submit', { code: code.trim().toUpperCase() });
  },

  abortMission: () => {
    const { socket } = get();
    if (demoTimer) {
      clearInterval(demoTimer);
      demoTimer = null;
    }
    socket?.emit('leave-room');
    socket?.disconnect();
    set({
      socket: null,
      connected: false,
      playerName: '',
      role: null,
      roomId: null,
      partnerOnline: false,
      partnerName: '',
      demoMode: false,
      metrics: { ...initialMetrics },
      status: 'NOMINAL',
      securityCode: '------',
      codeAccepted: false,
      logs: [],
      lastError: null
    });
  }
}));

// ---------- Modo Demo (fallback offline) ----------
function genCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function startDemoLoop(set, get) {
  set({ securityCode: genCode() });
  get().pushLog({ level: 'ok', text: 'Nuevo código de seguridad emitido.' });
  demoTimer = setInterval(() => {
    const m = { ...get().metrics };
    m.rackTemp += (Math.random() - 0.45) * 1.2 - (m.cooling - 50) * 0.04;
    m.bandwidth += (Math.random() - 0.5) * 8;
    if (Math.random() < 0.18) m.ddosAttempts += Math.floor(Math.random() * 12);
    m.ddosAttempts = Math.max(0, m.ddosAttempts - (m.firewall ? 6 : 1));
    m.rackTemp = clamp(m.rackTemp, 15, 95);
    m.bandwidth = clamp(m.bandwidth, 0, 100);

    let status = 'NOMINAL';
    if (m.rackTemp > 60 || m.ddosAttempts > 20 || m.bandwidth > 90) status = 'ALERTA';
    if (m.rackTemp > 78 || m.ddosAttempts > 45) status = 'CRITICO';
    set({ metrics: m, status });
  }, 1200);
}

function applyDemoAction(action, payload, set, get) {
  const m = { ...get().metrics };
  switch (action) {
    case 'cooling:set':
      m.cooling = clamp(payload.value ?? 50, 0, 100);
      get().pushLog({ level: 'ok', text: `Refrigeración ajustada a ${m.cooling}%.` });
      break;
    case 'server:reboot':
      m.bandwidth = clamp(m.bandwidth - 25, 0, 100);
      get().pushLog({ level: 'ok', text: `Servidor #${payload.id ?? '?'} reiniciado.` });
      break;
    case 'firewall:toggle':
      m.firewall = !m.firewall;
      get().pushLog({
        level: m.firewall ? 'ok' : 'warn',
        text: `Firewall de emergencia ${m.firewall ? 'ACTIVADO' : 'desactivado'}.`
      });
      break;
    case 'code:rotate':
      set({ securityCode: genCode(), codeAccepted: false });
      get().pushLog({ level: 'ok', text: 'Código de seguridad rotado.' });
      break;
    default:
      get().pushLog({ level: 'warn', text: `Acción desconocida: ${action}` });
  }
  set({ metrics: m });
}
