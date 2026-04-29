import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { Server as SocketServer } from 'socket.io';
import swaggerUi from 'swagger-ui-express';

import { swaggerSpec } from './src/swagger.js';
import { attachSockets } from './src/sockets.js';
import { allRooms, createRoom, getRoom, listRooms } from './src/rooms.js';

const PORT = parseInt(process.env.PORT || '3001', 10);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const TICK_MS = parseInt(process.env.TICK_MS || '1000', 10);
const CODE_ROTATE_MS = parseInt(process.env.CODE_ROTATE_MS || '45000', 10);
const STARTED_AT = Date.now();

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

// ---------- REST ----------
/**
 * @openapi
 * /api/health:
 *   get:
 *     tags: [health]
 *     summary: Healthcheck del servicio
 *     responses:
 *       200:
 *         description: Estado del servidor
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Health' }
 */
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    uptime: Math.round((Date.now() - STARTED_AT) / 1000),
    rooms: allRooms().size,
    timestamp: new Date().toISOString()
  });
});

/**
 * @openapi
 * /api/rooms:
 *   get:
 *     tags: [rooms]
 *     summary: Lista las salas activas
 *     responses:
 *       200:
 *         description: Listado de salas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/RoomSummary' }
 *   post:
 *     tags: [rooms]
 *     summary: Crea una nueva sala (opcional, también se crea al unirse)
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id: { type: string, description: "ID custom (5+ chars)" }
 *     responses:
 *       201: { description: Sala creada, content: { application/json: { schema: { $ref: '#/components/schemas/RoomSummary' } } } }
 */
app.get('/api/rooms', (_req, res) => res.json(listRooms()));

app.post('/api/rooms', (req, res) => {
  const room = createRoom(req.body?.id);
  res.status(201).json({
    id: room.id,
    createdAt: room.createdAt,
    status: room.state.status,
    full: false,
    players: { monitor: null, tecnico: null }
  });
});

/**
 * @openapi
 * /api/rooms/{id}:
 *   get:
 *     tags: [rooms]
 *     summary: Snapshot del estado de una sala
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Detalle, content: { application/json: { schema: { $ref: '#/components/schemas/RoomDetail' } } } }
 *       404: { description: Sala no existe }
 */
app.get('/api/rooms/:id', (req, res) => {
  const room = getRoom(req.params.id);
  if (!room) return res.status(404).json({ error: 'NOT_FOUND' });
  res.json({
    id: room.id,
    createdAt: room.createdAt,
    status: room.state.status,
    metrics: room.state.metrics,
    full: !!(room.players.monitor && room.players.tecnico),
    players: {
      monitor: room.players.monitor ? { name: room.players.monitor.name } : null,
      tecnico: room.players.tecnico ? { name: room.players.tecnico.name } : null
    },
    logs: room.logs
  });
});

// Swagger UI
app.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'NEXUS-7 API',
    customCss: '.swagger-ui .topbar { background: #ff7a1a; }'
  })
);
app.get('/openapi.json', (_req, res) => res.json(swaggerSpec));

// Página raíz humana
app.get('/', (_req, res) => {
  res.type('html').send(`<!doctype html>
  <meta charset="utf-8"><title>NEXUS-7 API</title>
  <style>
    body{background:#070b11;color:#cbd5e1;font-family:JetBrains Mono,Consolas,monospace;padding:40px;line-height:1.6}
    h1{color:#ff7a1a;letter-spacing:.4em} a{color:#00e0d4}
    code{background:#0e141d;padding:2px 6px;border:1px solid #1c2735}
  </style>
  <h1>▣ NEXUS-7 // CRISIS API</h1>
  <p>Servidor en línea — uptime ${Math.round((Date.now() - STARTED_AT) / 1000)}s</p>
  <ul>
    <li><a href="/docs">📘 Swagger UI (/docs)</a></li>
    <li><a href="/api/health">/api/health</a></li>
    <li><a href="/api/rooms">/api/rooms</a></li>
    <li>Socket.io endpoint: <code>ws://${'${host}'.replace('${host}', '')}:${PORT}/socket.io</code></li>
  </ul>`);
});

// ---------- Socket.io ----------
const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: { origin: CLIENT_ORIGIN, credentials: true }
});

attachSockets(io, { tickMs: TICK_MS, codeRotateMs: CODE_ROTATE_MS });

server.listen(PORT, () => {
  /* eslint-disable no-console */
  console.log('');
  console.log('  ┌───────────────────────────────────────────────┐');
  console.log('  │  ▣ NEXUS-7 // CRISIS CONSOLE · BACKEND        │');
  console.log('  ├───────────────────────────────────────────────┤');
  console.log(`  │  http://localhost:${PORT}                          │`);
  console.log(`  │  Swagger:   http://localhost:${PORT}/docs          │`);
  console.log(`  │  Client:    ${CLIENT_ORIGIN.padEnd(33)}│`);
  console.log(`  │  Tick:      ${TICK_MS}ms · Code rotate: ${CODE_ROTATE_MS}ms     │`);
  console.log('  └───────────────────────────────────────────────┘');
  console.log('');
});
