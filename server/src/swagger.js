import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'NEXUS-7 Crisis Console API',
      version: '0.1.0',
      description:
        'Backend de tiempo real para el sistema asimétrico de gestión de crisis ' +
        '*Data Center*. La mayoría de la interacción ocurre por **Socket.io**; ' +
        'estos endpoints REST sirven para inspección, healthcheck y testing.\n\n' +
        '### Eventos Socket.io\n' +
        '**Cliente → Servidor:** `join-room`, `action`, `code:submit`, `leave-room`.\n\n' +
        '**Servidor → Cliente:** `room:joined`, `room:error`, `update-state`, `event:log`, `partner:status`, `code:result`.'
    },
    servers: [{ url: '/', description: 'current host' }],
    tags: [
      { name: 'health', description: 'Estado del servicio' },
      { name: 'rooms',  description: 'Inspección de salas activas' }
    ],
    components: {
      schemas: {
        Health: {
          type: 'object',
          properties: {
            ok: { type: 'boolean' },
            uptime: { type: 'number', description: 'segundos' },
            rooms: { type: 'integer' },
            timestamp: { type: 'string', format: 'date-time' }
          }
        },
        RoomSummary: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'KX73P' },
            createdAt: { type: 'integer' },
            status: { type: 'string', enum: ['NOMINAL', 'ALERTA', 'CRITICO'] },
            full: { type: 'boolean' },
            players: {
              type: 'object',
              properties: {
                monitor: { type: 'object', nullable: true, properties: { name: { type: 'string' } } },
                tecnico: { type: 'object', nullable: true, properties: { name: { type: 'string' } } }
              }
            }
          }
        },
        RoomDetail: {
          allOf: [
            { $ref: '#/components/schemas/RoomSummary' },
            {
              type: 'object',
              properties: {
                metrics: {
                  type: 'object',
                  properties: {
                    rackTemp: { type: 'number' },
                    bandwidth: { type: 'number' },
                    ddosAttempts: { type: 'number' },
                    cooling: { type: 'number' },
                    firewall: { type: 'boolean' }
                  }
                },
                logs: { type: 'array', items: { type: 'object' } }
              }
            }
          ]
        }
      }
    }
  },
  apis: ['./server.js'] // anotaciones JSDoc en server.js
});
