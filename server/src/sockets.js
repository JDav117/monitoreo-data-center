/**
 * Manejadores de Socket.io para NEXUS-7.
 *
 * Eventos cliente → servidor:
 *  - join-room      { roomId?, name, role }
 *  - action         { action, payload }     // sólo el técnico
 *  - code:submit    { code }                // sólo el técnico
 *  - leave-room
 *
 * Eventos servidor → cliente:
 *  - room:joined    { roomId, role, snapshot }
 *  - room:error     { code, message }
 *  - update-state   { metrics, status, securityCode? }
 *  - event:log      { ts, level, text }
 *  - partner:status { online, name? }
 *  - code:result    { ok }
 */
import {
  createRoom, getRoom, assignPlayer, removePlayerBySocket, pushLog, allRooms
} from './rooms.js';
import { applyAction, verifyCode, degradeTick, rotateCodeIfNeeded } from './game.js';

// Sólo el Monitor recibe el securityCode (asimetría).
function snapshotFor(role, room) {
  const { metrics, status, securityCode } = room.state;
  return {
    metrics,
    status,
    securityCode: role === 'monitor' ? securityCode : undefined
  };
}

function emitState(io, room) {
  // Emitimos paquetes diferenciados por rol para mantener la asimetría.
  for (const role of ['monitor', 'tecnico']) {
    const player = room.players[role];
    if (!player) continue;
    io.to(player.socketId).emit('update-state', snapshotFor(role, room));
  }
}

function partnerOf(room, role) {
  return room.players[role === 'monitor' ? 'tecnico' : 'monitor'];
}

export function attachSockets(io, opts = {}) {
  const tickMs = opts.tickMs || 1000;
  const codeRotateMs = opts.codeRotateMs || 45000;

  // Loop global de degradación: itera todas las salas activas.
  setInterval(() => {
    for (const room of allRooms().values()) {
      if (!room.players.monitor && !room.players.tecnico) continue;
      degradeTick(room.state);
      const rotated = rotateCodeIfNeeded(room.state, codeRotateMs);
      if (rotated) {
        const log = pushLog(room, { level: 'ok', text: 'Código de seguridad rotado.' });
        io.to(room.id).emit('event:log', log);
      }
      emitState(io, room);
    }
  }, tickMs);

  io.on('connection', (socket) => {
    let currentRoomId = null;

    socket.on('join-room', ({ roomId, name, role } = {}, ack) => {
      const room = createRoom(roomId);
      const result = assignPlayer(room, { socketId: socket.id, name, role });
      if (!result.ok) {
        const err = { code: result.reason, message: 'No se pudo unir a la sala.' };
        socket.emit('room:error', err);
        ack && ack(err);
        return;
      }
      socket.join(room.id);
      currentRoomId = room.id;

      const log = pushLog(room, {
        level: 'ok',
        text: `${name} se unió como ${role.toUpperCase()}.`
      });
      io.to(room.id).emit('event:log', log);

      // Notificar al compañero
      const partner = partnerOf(room, role);
      if (partner) {
        io.to(partner.socketId).emit('partner:status', { online: true, name });
        socket.emit('partner:status', { online: true, name: partner.name });
      } else {
        socket.emit('partner:status', { online: false });
      }

      const payload = {
        roomId: room.id,
        role,
        snapshot: { ...snapshotFor(role, room), logs: room.logs }
      };
      socket.emit('room:joined', payload);
      ack && ack({ ok: true, ...payload });
      emitState(io, room);
    });

    socket.on('action', ({ action, payload } = {}, ack) => {
      const room = getRoom(currentRoomId);
      if (!room) return ack && ack({ ok: false, code: 'NO_ROOM' });
      const player = room.players.tecnico;
      if (!player || player.socketId !== socket.id) {
        const err = { ok: false, code: 'FORBIDDEN', message: 'Sólo el Técnico puede ejecutar acciones.' };
        socket.emit('room:error', err);
        return ack && ack(err);
      }
      const result = applyAction(room.state, { action, payload });
      const log = pushLog(room, {
        level: result.log?.level || 'info',
        text: `[${player.name}] ${result.log?.text || action}`
      });
      io.to(room.id).emit('event:log', log);
      emitState(io, room);
      ack && ack({ ok: result.ok });
    });

    socket.on('code:submit', ({ code } = {}, ack) => {
      const room = getRoom(currentRoomId);
      if (!room) return ack && ack({ ok: false, code: 'NO_ROOM' });
      const player = room.players.tecnico;
      if (!player || player.socketId !== socket.id) {
        return ack && ack({ ok: false, code: 'FORBIDDEN' });
      }
      const ok = verifyCode(room.state, code);
      const log = pushLog(room, {
        level: ok ? 'ok' : 'danger',
        text: ok
          ? `Código de seguridad ACEPTADO por ${player.name}.`
          : `Código de seguridad RECHAZADO (intento de ${player.name}).`
      });
      io.to(room.id).emit('event:log', log);
      io.to(room.id).emit('code:result', { ok });
      ack && ack({ ok });
    });

    socket.on('leave-room', () => disconnectFromRoom(io, socket, currentRoomId));

    socket.on('disconnect', () => disconnectFromRoom(io, socket, currentRoomId));
  });
}

function disconnectFromRoom(io, socket, roomId) {
  const affected = removePlayerBySocket(socket.id);
  for (const room of affected) {
    const log = pushLog(room, { level: 'warn', text: `Operador desconectado.` });
    io.to(room.id).emit('event:log', log);
    io.to(room.id).emit('partner:status', { online: false });
  }
  if (roomId) socket.leave(roomId);
}
