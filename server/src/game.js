/**
 * Lógica de la crisis para una sala.
 * - Métricas del Data Center
 * - Ciclo de degradación (empeora con el tiempo)
 * - Aplicación de acciones del Técnico
 * - Generación y validación de código de seguridad
 */

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin caracteres ambiguos

export function genSecurityCode(len = 6) {
  let out = '';
  for (let i = 0; i < len; i++) {
    out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return out;
}

export function initialState() {
  return {
    metrics: {
      rackTemp: 22,        // °C
      bandwidth: 40,       // %
      ddosAttempts: 0,     // intentos/seg
      cooling: 50,         // %
      firewall: false
    },
    status: 'NOMINAL',
    securityCode: genSecurityCode(),
    codeAccepted: false,
    codeRotatedAt: Date.now()
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * Avanza la simulación un "tick". Empeora gradualmente las métricas:
 *  - rackTemp sube si la refrigeración es baja.
 *  - ddosAttempts aumenta si el firewall está apagado.
 *  - bandwidth fluctúa con la carga.
 */
export function degradeTick(state) {
  const m = { ...state.metrics };

  // Calor: el A/C compensa pero siempre hay drift positivo (crisis).
  const coolingEffect = (m.cooling - 50) * 0.04;
  m.rackTemp += 0.55 - coolingEffect + (Math.random() - 0.45) * 0.4;

  // Tráfico: oscila, sube si hay DDoS.
  m.bandwidth += (Math.random() - 0.5) * 6 + m.ddosAttempts * 0.05;

  // DDoS: el firewall mitiga; si no, se incrementa.
  if (m.firewall) {
    m.ddosAttempts -= 4 + Math.random() * 2;
  } else {
    m.ddosAttempts += 0.6 + Math.random() * 1.4;
    if (Math.random() < 0.08) m.ddosAttempts += 6 + Math.random() * 8; // ráfagas
  }

  m.rackTemp = clamp(m.rackTemp, 15, 100);
  m.bandwidth = clamp(m.bandwidth, 0, 100);
  m.ddosAttempts = clamp(m.ddosAttempts, 0, 80);

  state.metrics = m;
  state.status = computeStatus(m);
  return state;
}

export function computeStatus(m) {
  if (m.rackTemp >= 78 || m.ddosAttempts >= 45 || m.bandwidth >= 95) return 'CRITICO';
  if (m.rackTemp >= 60 || m.ddosAttempts >= 20 || m.bandwidth >= 80) return 'ALERTA';
  return 'NOMINAL';
}

/**
 * Aplica una acción del Técnico. Devuelve { ok, log } y muta state.
 */
export function applyAction(state, { action, payload = {} }) {
  const m = { ...state.metrics };
  switch (action) {
    case 'cooling:set': {
      const v = Number(payload.value);
      if (Number.isNaN(v) || v < 0 || v > 100) {
        return { ok: false, log: { level: 'danger', text: `Acción rechazada: cooling fuera de rango.` } };
      }
      m.cooling = Math.round(v);
      state.metrics = m;
      return { ok: true, log: { level: 'ok', text: `Refrigeración ajustada a ${m.cooling}%.` } };
    }
    case 'server:reboot': {
      const id = String(payload.id || 'SRV-?').slice(0, 12);
      m.bandwidth = clamp(m.bandwidth - 25, 0, 100);
      m.rackTemp = clamp(m.rackTemp - 4, 15, 100);
      state.metrics = m;
      return { ok: true, log: { level: 'ok', text: `Servidor ${id} reiniciado · carga reducida.` } };
    }
    case 'firewall:toggle': {
      m.firewall = !m.firewall;
      state.metrics = m;
      return {
        ok: true,
        log: {
          level: m.firewall ? 'ok' : 'warn',
          text: `Firewall de emergencia ${m.firewall ? 'ACTIVADO' : 'desactivado'}.`
        }
      };
    }
    case 'code:rotate': {
      state.securityCode = genSecurityCode();
      state.codeAccepted = false;
      state.codeRotatedAt = Date.now();
      return { ok: true, log: { level: 'ok', text: 'Código de seguridad rotado manualmente.' } };
    }
    default:
      return { ok: false, log: { level: 'warn', text: `Acción desconocida: ${action}` } };
  }
}

export function verifyCode(state, code) {
  const ok = String(code || '').trim().toUpperCase() === state.securityCode;
  state.codeAccepted = ok;
  return ok;
}

export function rotateCodeIfNeeded(state, intervalMs) {
  if (Date.now() - state.codeRotatedAt >= intervalMs) {
    state.securityCode = genSecurityCode();
    state.codeAccepted = false;
    state.codeRotatedAt = Date.now();
    return true;
  }
  return false;
}
