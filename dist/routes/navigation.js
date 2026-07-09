"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.navigationRoutes = navigationRoutes;
exports.calculateRoute = calculateRoute;
const store_1 = require("../data/store");
async function navigationRoutes(fastify) {
    fastify.post('/route', async (request, reply) => {
        const { originId, destinationId, accessibleOnly = false } = request.body;
        // Validate origin and destination
        const originNode = store_1.zones.find(z => z.id === originId);
        const destNode = store_1.zones.find(z => z.id === destinationId);
        if (!originNode || !destNode) {
            return reply.code(400).send({ error: 'Invalid origin or destination zone' });
        }
        const routeResult = calculateRoute(originId, destinationId, accessibleOnly);
        if (!routeResult) {
            return reply.code(404).send({ error: 'No route found' });
        }
        return reply.send(routeResult);
    });
}
// Calculate the route using Dijkstra's Algorithm
function calculateRoute(originId, destinationId, accessibleOnly) {
    // Build dynamic edge weights
    const graph = {};
    // Initialize adjacency list
    store_1.zones.forEach(zone => {
        graph[zone.id] = [];
    });
    // Populate adjacency list with dynamically adjusted weights
    store_1.edges.forEach(edge => {
        // Filter out standard-only pathways if wheelchair path is required
        if (accessibleOnly && edge.accessibilityLevel !== 'wheelchair') {
            return;
        }
        const targetZone = store_1.zones.find(z => z.id === edge.to);
        if (!targetZone)
            return;
        // Occupancy Multiplier formula:
        // density = occupancy / capacity
        // multiplier = 1 + (density^2) * 3
        const density = targetZone.currentOccupancy / targetZone.capacity;
        const occupancyMultiplier = 1 + (density * density * 3.0);
        const weight = edge.baseDistance * occupancyMultiplier;
        // Add bidirectional paths for simulation simplicity
        graph[edge.from].push({ to: edge.to, weight });
        // Reverse connection
        const sourceZone = store_1.zones.find(z => z.id === edge.from);
        if (sourceZone) {
            const sourceDensity = sourceZone.currentOccupancy / sourceZone.capacity;
            const sourceMultiplier = 1 + (sourceDensity * sourceDensity * 3.0);
            graph[edge.to].push({ to: edge.from, weight: edge.baseDistance * sourceMultiplier });
        }
    });
    // Run Dijkstra
    const distances = {};
    const previous = {};
    const unvisited = new Set();
    store_1.zones.forEach(zone => {
        distances[zone.id] = Infinity;
        previous[zone.id] = null;
        unvisited.add(zone.id);
    });
    distances[originId] = 0;
    while (unvisited.size > 0) {
        // Find node with minimum distance
        let minNode = null;
        unvisited.forEach(nodeId => {
            if (minNode === null || distances[nodeId] < distances[minNode]) {
                minNode = nodeId;
            }
        });
        if (minNode === null || distances[minNode] === Infinity) {
            break;
        }
        if (minNode === destinationId) {
            break;
        }
        unvisited.delete(minNode);
        const neighbors = graph[minNode] || [];
        for (const neighbor of neighbors) {
            if (!unvisited.has(neighbor.to))
                continue;
            const alt = distances[minNode] + neighbor.weight;
            if (alt < distances[neighbor.to]) {
                distances[neighbor.to] = alt;
                previous[neighbor.to] = minNode;
            }
        }
    }
    // Construct path
    const path = [];
    let current = destinationId;
    if (distances[destinationId] === Infinity) {
        return null; // Route not reachable
    }
    while (current !== null) {
        path.unshift(current);
        current = previous[current];
    }
    // Build route details
    const waypoints = [];
    let totalDistance = 0;
    const geometryCoordinates = [];
    for (let i = 0; i < path.length; i++) {
        const currentZone = store_1.zones.find(z => z.id === path[i]);
        geometryCoordinates.push([currentZone.longitude, currentZone.latitude]);
        if (i > 0) {
            const prevZone = store_1.zones.find(z => z.id === path[i - 1]);
            const edgeLink = store_1.edges.find(e => (e.from === prevZone.id && e.to === currentZone.id) ||
                (e.from === currentZone.id && e.to === prevZone.id));
            const distance = edgeLink ? edgeLink.baseDistance : 100;
            totalDistance += distance;
            waypoints.push({
                instruction: `Proceed from ${prevZone.name} to ${currentZone.name}`,
                distanceMeters: distance
            });
        }
    }
    // Average walking speed = 1.4 m/s (approx 84m / minute)
    const walkingSpeed = 1.4;
    const rawMinutes = totalDistance / (walkingSpeed * 60);
    // Adjust travel time based on congestion
    const congestionFactor = distances[destinationId] / (totalDistance || 1);
    const estimatedMinutes = Math.round(rawMinutes * congestionFactor);
    return {
        path,
        estimatedMinutes: Math.max(1, estimatedMinutes),
        totalDistanceMeters: totalDistance,
        waypoints,
        geometryCoordinates
    };
}
