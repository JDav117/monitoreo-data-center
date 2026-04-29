/**
 * Gestor de salas (rooms). Cada sala alberga UNA pareja: monitor + tecnico.
 * Soporta múltiples partidas simultáneas.
 */
import { customAlphabet } from 'nanoid';
import { initialState } from './game.js';

const idAlphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newRoomId = customAlphabet(idAlphabet, 5);

/** @type {Map<string, Room>} */
const rooms = new Map();

/**
 * @typedef {Object} Player
 * @property {string} socketId
 * @property {string} name
 * @property {'monitor'|'tecnico'} role
 *
 * @typedef {Object} Room
 * @property {string} id
 * @property {number} createdAt
 * @property {{monitor: Player|null, tecnico: Player|null}} players
 * @property {ReturnType<typeof initialState>} state
 * @property {Array<{ts:string, level:string, text:string}>} logs
 */

export function createRoom(id) {
  const roomId = (id || newRoomId()).toUpperCase();
  if (rooms.has(roomId)) return rooms.get(roomId);
  const room = {
    id: roomId,
    createdAt: Date.now(),
    players: { monitor: null, tecnico: null },
    state: initialState(),
    logs: []
  };
  rooms.set(roomId, room);
  return room;
}

export function getRoom(id) {
  return id ? rooms.get(String(id).toUpperCase()) : undefined;
}

export function listRooms() {
  return Array.from(rooms.values()).map((r) => ({
    id: r.id,
    createdAt: r.createdAt,
    status: r.state.status,
    players: {
      monitor: r.players.monitor ? { name: r.players.monitor.name } : null,
      tecnico: r.players.tecnico ? { name: r.players.tecnico.name } : null
    },
    full: !!(r.players.monitor && r.players.tecnico)
  }));
}

/**
 * Asigna un jugador a una sala. Si el rol está ocupado por OTRO socket → false.
 * Reasignar el mismo socket al mismo rol es idempotente.
 */
export function assignPlayer(room, { socketId, name, role }) {
  if (!['monitor', 'tecnico'].includes(role)) return { ok: false, reason: 'INVALID_ROLE' };
  const slot = room.players[role];
  if (slot && slot.socketId !== socketId) return { ok: false, reason: 'ROLE_TAKEN' };
  room.players[role] = { socketId, name: String(name || 'OPERATOR').slice(0, 24), role };
  return { ok: true };
}

export function removePlayerBySocket(socketId) {
  const affected = [];
  for (const room of rooms.values()) {
    let changed = false;
    for (const role of ['monitor', 'tecnico']) {
      if (room.players[role] && room.players[role].socketId === socketId) {
        room.players[role] = null;
        changed = true;
      }
    }
    if (changed) affected.push(room);
    // Borrar salas vacías para no acumular memoria
    if (!room.players.monitor && !room.players.tecnico) {
      rooms.delete(room.id);
    }
  }
  return affected;
}

export function pushLog(room, entry, max = 100) {
  const log = {
    ts: new Date().toLocaleTimeString('en-GB', { hour12: false }),
    level: entry.level || 'info',
    text: entry.text || ''
  };
  room.logs.unshift(log);
  if (room.logs.length > max) room.logs.length = max;
  return log;
}

export function allRooms() { return rooms; }
