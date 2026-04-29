<div align="center">

```
  ███▄    █ ▓█████ ▒██   ██▒ █    ██   ██████             ██▀███
  ██ ▀█   █ ▓█   ▀ ▒▒ █ █ ▒░ ██  ▓██▒▒██    ▒            ▓██ ▒ ██▒
 ▓██  ▀█ ██▒▒███   ░░  █   ░▓██  ▒██░░ ▓██▄              ▓██ ░▄█ ▒
 ▓██▒  ▐▌██▒▒▓█  ▄  ░ █ █ ▒ ▓▓█  ░██░  ▒   ██▒    ░      ▒██▀▀█▄
 ▒██░   ▓██░░▒████▒▒██▒ ▒██▒▒▒█████▓ ▒██████▒▒    ░      ░██▓ ▒██▒
                          7 · CRISIS CONSOLE
```

# ▣ NEXUS-7 — Monitoreo de Data Center

**Juego cooperativo asimétrico de gestión de crisis en tiempo real.**

Un *Monitor* observa la telemetría y dicta los comandos.
Un *Técnico* ejecuta las acciones bajo presión.
Si fallan, el data center cae.

![React](https://img.shields.io/badge/React-18.3-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![Router](https://img.shields.io/badge/React%20Router-7-CA4245?logo=reactrouter&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5-ff7a1a)
![Tailwind](https://img.shields.io/badge/TailwindCSS-3.4-06b6d4?logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-4-010101?logo=socketdotio&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-OpenAPI-85EA2D?logo=swagger&logoColor=black)

</div>

---

## 1 · Concepto

> *"03:14 UTC. Una ráfaga de paquetes cruza el perímetro del Data Center NEXUS-7.*
> *La temperatura sube. Los servidores parpadean. Solo dos operadores pueden estabilizarlo, pero ninguno tiene toda la información."*

`NEXUS-7` es una experiencia de **información asimétrica** inspirada en *Keep Talking and Nobody Explodes*, ambientada en una sala de control de Data Center bajo ataque coordinado.

| Operador          | Ve                                                          | Hace                                                |
| ----------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| **OP-01 Monitor** | Telemetría completa, **código de seguridad** rotativo       | Lee, deduce, **dicta por voz** instrucciones        |
| **OP-02 Técnico** | Solo paneles de acción, una terminal y un campo de código   | Ejecuta acciones, **introduce el código que oye**   |

Ambos están en la **misma sala (Room ID)**, comunicándose por voz fuera del juego, mientras el servidor degrada el sistema cada segundo.

---

## 2 · Stack y arquitectura

```
┌──────────────────────────────┐         ┌─────────────────────────────────┐
│  Frontend  (Vite · React 18) │  WS ⇄   │  Backend  (Node · Express · IO) │
│  ──────────────────────────  │ ──────► │  ─────────────────────────────  │
│  React Router 7   (rutas)    │  HTTP   │  REST  /api/*       (Swagger)   │
│  Zustand          (estado)   │         │  Socket.io          (rooms)     │
│  TailwindCSS      (HUD)      │         │  Tick loop          (1 Hz)      │
│  Socket.io-client (RT)       │         │  Code rotation      (45 s)      │
└──────────────────────────────┘         └─────────────────────────────────┘
                Demo-mode fallback (si el backend no responde en 3.5s)
```

### Estructura del repo

```
monitoreo-data-center/
├── src/                       # Frontend (React)
│   ├── routes/                # Lobby · Monitor · Bridge
│   ├── components/            # Frame · BarMeter · Navbar · Icon · LogPanel
│   ├── store/useGameStore.js  # Zustand + cliente socket
│   ├── router.jsx             # createBrowserRouter + RoleGuard
│   └── index.css              # HUD · scanlines · blueprint grid
├── server/                    # Backend (Node)
│   ├── src/
│   │   ├── game.js            # Métricas · degradación · códigos
│   │   ├── rooms.js           # Gestor de salas
│   │   ├── sockets.js         # Handlers Socket.io
│   │   └── swagger.js         # OpenAPI spec
│   └── server.js              # Entry · REST · Swagger UI
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## 3 · Quick Start

### Prerrequisitos

- Node.js **18+** (recomendado 20+) y **npm 9+**
- Dos pestañas / dos navegadores (uno por operador) o dos máquinas en red

### Instalación

```powershell
# 1) Frontend (en la raíz del repo)
npm install

# 2) Backend
cd server
npm install
copy .env.example .env       # ajusta puertos si es necesario
cd ..
```

### Ejecución (dos terminales)

```powershell
# Terminal A — backend
cd server ; npm run dev
#  ▣ NEXUS-7 // CRISIS CONSOLE · BACKEND
#  http://localhost:3001
#  Swagger:  http://localhost:3001/docs

# Terminal B — frontend
npm run dev
#  ➜  Local: http://localhost:5173
```

Abre **dos** ventanas en `http://localhost:5173`:
1. La primera elige **Monitor** y deja el campo *ID de Sala* vacío → recibe un `roomId` (ej. `KX73P`).
2. La segunda elige **Técnico** e introduce ese mismo `roomId`.

El backend emparejará a ambos jugadores y comenzará el ciclo de degradación.

> **Modo demo**: si arrancas solo el frontend (sin backend), tras 3.5 s entra automáticamente en *MODO DEMO* con telemetría sintética para que puedas explorar la UI.

---

## 4 · Endpoints REST  ·  `http://localhost:3001`

| Método | Ruta                  | Descripción                                            |
| ------ | --------------------- | ------------------------------------------------------ |
| GET    | `/api/health`         | Healthcheck (uptime, número de salas)                  |
| GET    | `/api/rooms`          | Lista de salas activas                                 |
| POST   | `/api/rooms`          | Crea sala (opcionalmente con `id` custom)              |
| GET    | `/api/rooms/:id`      | Snapshot completo de una sala (métricas, jugadores)    |
| GET    | `/docs`               | **Swagger UI interactivo**                             |
| GET    | `/openapi.json`       | Especificación OpenAPI 3.0                             |

Ejemplo:

```bash
curl http://localhost:3001/api/health
# { "ok": true, "uptime": 42, "rooms": 1, "timestamp": "..." }
```

---

## 5 · Contrato de eventos Socket.io

Conexión: `io("http://localhost:3001")`.

### Cliente → Servidor

| Evento         | Payload                                  | Restricción            |
| -------------- | ---------------------------------------- | ---------------------- |
| `join-room`    | `{ roomId?, name, role: 'monitor'\|'tecnico' }` | —               |
| `action`       | `{ action, payload }`                    | Solo el **Técnico**    |
| `code:submit`  | `{ code: string }`                       | Solo el **Técnico**    |
| `leave-room`   | —                                        | —                      |

**Acciones disponibles** (`action.action`):

| `action`           | `payload`              | Efecto                                      |
| ------------------ | ---------------------- | ------------------------------------------- |
| `cooling:set`      | `{ value: 0..100 }`    | Ajusta refrigeración (mitiga `rackTemp`)    |
| `server:reboot`    | `{ id: 'SRV-01' }`     | Reinicia: −25 % `bandwidth`, −4 °C          |
| `firewall:toggle`  | —                      | Activa/desactiva el firewall (mitiga DDoS)  |
| `code:rotate`      | —                      | Fuerza emisión de un nuevo código           |

### Servidor → Cliente

| Evento            | Payload                                                          |
| ----------------- | ---------------------------------------------------------------- |
| `room:joined`     | `{ roomId, role, snapshot: { metrics, status, securityCode?, logs } }` |
| `room:error`      | `{ code, message }` — ej. `ROLE_TAKEN`                           |
| `update-state`    | `{ metrics, status, securityCode? }` — `securityCode` solo al Monitor |
| `event:log`       | `{ ts, level, text }`                                            |
| `partner:status`  | `{ online, name? }`                                              |
| `code:result`     | `{ ok: boolean }`                                                |

> 🔒 **Asimetría intencional:** el campo `securityCode` se emite **únicamente al Monitor**. El Técnico nunca lo recibe — debe oírlo por voz.

---

## 6 · Probar los sockets

### Con `socket.io-client` desde la consola

```js
const s = io("http://localhost:3001");
s.emit("join-room", { name: "TEST", role: "tecnico", roomId: "KX73P" });
s.on("room:joined", console.log);
s.on("update-state", console.log);
s.emit("action", { action: "firewall:toggle" });
```

### Con **Postman** (Socket.IO Tester)

1. *New → Socket.IO →* URL `http://localhost:3001`
2. *Listeners*: añade `room:joined`, `update-state`, `event:log`, `code:result`
3. *Emit*: evento `join-room`, payload `{"name":"OPS","role":"tecnico","roomId":"KX73P"}`

### Con `curl` (REST)

```bash
curl -X POST http://localhost:3001/api/rooms -H "content-type: application/json" -d "{}"
curl http://localhost:3001/api/rooms
```

---

## 7 · Ciclo de degradación

Cada `TICK_MS` (default **1000 ms**) el servidor:

1. Recalcula `rackTemp` en función de `cooling` (más bajo → sube más rápido).
2. Oscila `bandwidth` y la presión de DDoS.
3. Si `firewall = false`, los `ddosAttempts` crecen (con ráfagas aleatorias).
4. Reevalúa `status`:

| Status     | Umbral                                                    |
| ---------- | --------------------------------------------------------- |
| `NOMINAL`  | todo bajo control                                         |
| `ALERTA`   | `temp ≥ 60` ó `ddos ≥ 20` ó `bw ≥ 80`                     |
| `CRITICO`  | `temp ≥ 78` ó `ddos ≥ 45` ó `bw ≥ 95`                     |

Cada `CODE_ROTATE_MS` (**45 s**) el código de seguridad se regenera y se invalida la última autorización.

---

## 8 · Variables de entorno

### Frontend — `.env` (raíz)

```env
VITE_SERVER_URL=http://localhost:3001
```

### Backend — `server/.env`

```env
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
TICK_MS=1000
CODE_ROTATE_MS=45000
```

---

## 9 · Scripts

### Raíz (frontend)

| Comando            | Descripción                                |
| ------------------ | ------------------------------------------ |
| `npm run dev`      | Vite en `http://localhost:5173`            |
| `npm run build`    | Build de producción → `dist/`              |
| `npm run preview`  | Sirve `dist/` para verificación            |

### `server/` (backend)

| Comando            | Descripción                                       |
| ------------------ | ------------------------------------------------- |
| `npm run dev`      | `node --watch server.js` (recarga al guardar)     |
| `npm start`        | Ejecución sin watcher                             |

---

## 10 · Diseño visual

El HUD evita el look genérico de "dashboard de IA" usando:

- **Marcos con corner-brackets** (`Frame.jsx`) y códigos de panel (`// SEC-CODE`, `// AUTH-7`).
- **Barras LED segmentadas** de 24 celdas (`BarMeter.jsx`) con tres niveles de color (cyan / ámbar táctico / coral).
- **Iconografía SVG custom** (`Icon.jsx`) — sin emojis ni librerías genéricas.
- **Tipografía dual**: `Space Grotesk` (display) + `JetBrains Mono` (datos).
- **Capas CRT**: `scanline`, `flicker`, `sweep-bar` y un *blueprint grid* de fondo.
- **Paleta**: `#070b11` fondo · `#ff7a1a` acento táctico · `#00e0d4` cyan datos · `#ff3b5c` peligro.

---

## 11 · Roadmap

- [ ] Modo "evento aleatorio" (apagones de rack, escalada de DDoS programada)
- [ ] Cuenta atrás visible y condición de victoria/derrota
- [ ] Persistencia de mejores tiempos
- [ ] Replay/timeline post-misión
- [ ] Test E2E (Playwright)

---

## 12 · Licencia

Proyecto académico · uso libre con atribución.

<div align="center">

`▣ NEXUS-7 // MISSION INTEGRITY · 100%`

</div>
