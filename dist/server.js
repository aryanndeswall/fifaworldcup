"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const websocket_1 = __importDefault(require("@fastify/websocket"));
const store_1 = require("./data/store");
const navigation_1 = require("./routes/navigation");
const coordinator_1 = require("./agents/coordinator");
const PORT = 3001;
async function startServer() {
    const fastify = (0, fastify_1.default)({ logger: true });
    // Register plugins
    await fastify.register(cors_1.default, {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
    });
    await fastify.register(websocket_1.default);
    // REST endpoints
    fastify.get('/api/v1/zones', async () => (0, store_1.getZones)());
    fastify.get('/api/v1/incidents', async () => (0, store_1.getIncidents)());
    fastify.get('/api/v1/staff', async () => store_1.staff);
    // Command console intake
    fastify.post('/api/v1/ops/command', async (request, reply) => {
        const { command } = request.body;
        if (!command) {
            return reply.code(400).send({ error: 'Command prompt is required' });
        }
        const response = await (0, coordinator_1.processOpsCommand)(command);
        // Broadcast actions and alerts to all connected WebSockets
        broadcastToWebSockets({
            type: 'OPS_COMMAND_PROCESSED',
            payload: response
        });
        return reply.send(response);
    });
    // Register navigation routes
    await fastify.register(navigation_1.navigationRoutes, { prefix: '/api/v1/navigation' });
    // WebSocket Server Setup
    const wsClients = new Set();
    fastify.register(async function (fastify) {
        fastify.get('/api/v1/ws/ops', { websocket: true }, (connection, req) => {
            wsClients.add(connection.socket);
            fastify.log.info('New WebSocket client connected.');
            // Send initial state
            connection.socket.send(JSON.stringify({
                type: 'INITIAL_STATE',
                payload: {
                    zones: (0, store_1.getZones)(),
                    staff: store_1.staff,
                    incidents: (0, store_1.getIncidents)()
                }
            }));
            connection.socket.on('message', (message) => {
                try {
                    const parsed = JSON.parse(message);
                    fastify.log.info(`Received WebSocket message of type: ${parsed.type}`);
                    if (parsed.type === 'HEARTBEAT') {
                        connection.socket.send(JSON.stringify({ type: 'HEARTBEAT_ACK' }));
                    }
                }
                catch (err) {
                    fastify.log.error(err, 'Error parsing WebSocket message');
                }
            });
            connection.socket.on('close', () => {
                wsClients.delete(connection.socket);
                fastify.log.info('WebSocket client disconnected.');
            });
        });
    });
    function broadcastToWebSockets(data) {
        const message = JSON.stringify(data);
        wsClients.forEach(client => {
            if (client.readyState === 1) { // OPEN
                client.send(message);
            }
        });
    }
    // Real-Time Stadium Telemetry Simulator Loop (Runs every 3 seconds)
    setInterval(() => {
        // 1. Simulate minor crowd fluctuations
        store_1.zones.forEach(zone => {
            const fluctuation = Math.floor(Math.random() * 81) - 40; // -40 to +40 fans
            (0, store_1.updateZoneOccupancy)(zone.id, fluctuation);
        });
        // 2. Simulate active volunteer movements (moving toward their targets)
        store_1.staff.forEach(member => {
            // If a staff is assigned to an incident and is traveling
            const assignedIncident = store_1.incidents.find(i => i.assignedStaffId === member.id && (i.status === 'dispatching' || i.status === 'active'));
            if (assignedIncident) {
                const targetZone = store_1.zones.find(z => z.id === assignedIncident.zoneId);
                if (targetZone) {
                    // Check distance
                    const latDiff = targetZone.latitude - member.latitude;
                    const lonDiff = targetZone.longitude - member.longitude;
                    const distance = Math.sqrt(latDiff * latDiff + lonDiff * lonDiff);
                    // If close enough (say within 0.0002 decimal degrees)
                    if (distance < 0.0002) {
                        member.latitude = targetZone.latitude;
                        member.longitude = targetZone.longitude;
                        member.currentZoneId = targetZone.id;
                        if (assignedIncident.status === 'dispatching') {
                            // Update incident to active
                            (0, store_1.updateIncidentStatus)(assignedIncident.id, 'active', member.id);
                            broadcastToWebSockets({
                                type: 'INCIDENT_STATE_CHANGE',
                                payload: { incidentId: assignedIncident.id, status: 'active', staffName: member.name }
                            });
                        }
                        else if (assignedIncident.status === 'active' && Math.random() < 0.25) {
                            // 25% chance of incident being resolved each cycle once staff is there
                            (0, store_1.updateIncidentStatus)(assignedIncident.id, 'resolved');
                            member.status = 'idle';
                            broadcastToWebSockets({
                                type: 'INCIDENT_STATE_CHANGE',
                                payload: { incidentId: assignedIncident.id, status: 'resolved', staffName: member.name }
                            });
                        }
                    }
                    else {
                        // Move staff member 30% closer to the target zone
                        member.latitude += latDiff * 0.3;
                        member.longitude += lonDiff * 0.3;
                    }
                }
            }
        });
        // Broadcast updated state to all connected screens
        broadcastToWebSockets({
            type: 'TELEMETRY_UPDATE',
            payload: {
                zones: (0, store_1.getZones)(),
                staff: store_1.staff,
                incidents: (0, store_1.getIncidents)()
            }
        });
    }, 3000);
    // Start fastify listening
    try {
        await fastify.listen({ port: PORT, host: '0.0.0.0' });
        console.log(`ArenaOS Backend server listening on port ${PORT}`);
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}
startServer();
