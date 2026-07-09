"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.staff = exports.incidents = exports.edges = exports.zones = void 0;
exports.getZones = getZones;
exports.getEdges = getEdges;
exports.getIncidents = getIncidents;
exports.addIncident = addIncident;
exports.updateIncidentStatus = updateIncidentStatus;
exports.updateStaffLocation = updateStaffLocation;
exports.updateZoneOccupancy = updateZoneOccupancy;
const uuid_1 = require("uuid");
// Initial Mock Data
exports.zones = [
    { id: 'gate_1', name: 'Gate A (North)', type: 'gate', latitude: 32.7479, longitude: -96.8115, capacity: 15000, currentOccupancy: 8500 },
    { id: 'gate_2', name: 'Gate B (East)', type: 'gate', latitude: 32.7471, longitude: -96.8099, capacity: 15000, currentOccupancy: 14200 }, // High density
    { id: 'gate_3', name: 'Gate C (South)', type: 'gate', latitude: 32.7455, longitude: -96.8105, capacity: 15000, currentOccupancy: 6200 },
    { id: 'gate_4', name: 'Gate D (West)', type: 'gate', latitude: 32.7462, longitude: -96.8131, capacity: 15000, currentOccupancy: 3100 }, // Low density
    { id: 'section_101', name: 'Section 101', type: 'section', latitude: 32.7468, longitude: -96.8118, capacity: 5000, currentOccupancy: 4200 },
    { id: 'section_102', name: 'Section 102', type: 'section', latitude: 32.7465, longitude: -96.8109, capacity: 5000, currentOccupancy: 4900 },
    { id: 'section_103', name: 'Section 103', type: 'section', latitude: 32.7459, longitude: -96.8112, capacity: 5000, currentOccupancy: 2800 },
    { id: 'section_104', name: 'Section 104', type: 'section', latitude: 32.7461, longitude: -96.8122, capacity: 5000, currentOccupancy: 1500 },
    { id: 'concession_a', name: 'North Plaza Eats', type: 'concession', latitude: 32.7473, longitude: -96.8119, capacity: 1000, currentOccupancy: 950 }, // Heavy Queue
    { id: 'concession_b', name: 'South Food Hall', type: 'concession', latitude: 32.7457, longitude: -96.8114, capacity: 1000, currentOccupancy: 200 }, // Empty
    { id: 'transit_hub', name: 'Stadium Central Station', type: 'transit', latitude: 32.7491, longitude: -96.8108, capacity: 30000, currentOccupancy: 12000 }
];
exports.edges = [
    // Connect Transit Hub to Gates
    { from: 'transit_hub', to: 'gate_1', baseDistance: 150, accessibilityLevel: 'standard' },
    { from: 'transit_hub', to: 'gate_2', baseDistance: 280, accessibilityLevel: 'standard' },
    { from: 'transit_hub', to: 'gate_3', baseDistance: 420, accessibilityLevel: 'standard' },
    { from: 'transit_hub', to: 'gate_4', baseDistance: 350, accessibilityLevel: 'wheelchair' },
    // Connect Gates to Sections
    { from: 'gate_1', to: 'section_101', baseDistance: 80, accessibilityLevel: 'wheelchair' },
    { from: 'gate_1', to: 'section_102', baseDistance: 120, accessibilityLevel: 'standard' },
    { from: 'gate_2', to: 'section_102', baseDistance: 90, accessibilityLevel: 'standard' },
    { from: 'gate_3', to: 'section_103', baseDistance: 70, accessibilityLevel: 'wheelchair' },
    { from: 'gate_3', to: 'section_104', baseDistance: 140, accessibilityLevel: 'standard' },
    { from: 'gate_4', to: 'section_104', baseDistance: 60, accessibilityLevel: 'wheelchair' },
    { from: 'gate_4', to: 'section_101', baseDistance: 130, accessibilityLevel: 'standard' },
    // Connect Sections to Concessions
    { from: 'section_101', to: 'concession_a', baseDistance: 40, accessibilityLevel: 'wheelchair' },
    { from: 'section_102', to: 'concession_a', baseDistance: 60, accessibilityLevel: 'standard' },
    { from: 'section_103', to: 'concession_b', baseDistance: 50, accessibilityLevel: 'wheelchair' },
    { from: 'section_104', to: 'concession_b', baseDistance: 45, accessibilityLevel: 'standard' },
    // Cross connection between sections for detour options
    { from: 'section_101', to: 'section_104', baseDistance: 100, accessibilityLevel: 'wheelchair' },
    { from: 'section_102', to: 'section_103', baseDistance: 110, accessibilityLevel: 'standard' }
];
exports.incidents = [
    {
        id: 'inc_1',
        title: 'Ticket Scanner Malfunction',
        description: 'RFID scanners at Turnstile 4 & 5 are failing to read tickets. Crowd buildup is starting.',
        severity: 'medium',
        status: 'active',
        latitude: 32.7471,
        longitude: -96.8099,
        zoneId: 'gate_2',
        reportedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString() // 15 mins ago
    }
];
exports.staff = [
    { id: 'staff_1', name: 'Sarah Connor', role: 'security', status: 'idle', latitude: 32.7479, longitude: -96.8115, currentZoneId: 'gate_1' },
    { id: 'staff_2', name: 'John Doe', role: 'medical', status: 'idle', latitude: 32.7468, longitude: -96.8118, currentZoneId: 'section_101' },
    { id: 'staff_3', name: 'Alex Mercer', role: 'volunteer', status: 'idle', latitude: 32.7455, longitude: -96.8105, currentZoneId: 'gate_3' },
    { id: 'staff_4', name: 'Marcus Wright', role: 'security', status: 'idle', latitude: 32.7462, longitude: -96.8131, currentZoneId: 'gate_4' },
    { id: 'staff_5', name: 'Ellen Ripley', role: 'ops', status: 'idle', latitude: 32.7461, longitude: -96.8122, currentZoneId: 'section_104' }
];
// Helper Functions to interact with Mock Data
function getZones() {
    return exports.zones;
}
function getEdges() {
    return exports.edges;
}
function getIncidents() {
    return exports.incidents;
}
function addIncident(incident) {
    const newIncident = {
        ...incident,
        id: `inc_${(0, uuid_1.v4)().substring(0, 8)}`,
        reportedAt: new Date().toISOString()
    };
    exports.incidents.push(newIncident);
    return newIncident;
}
function updateIncidentStatus(id, status, assignedStaffId) {
    const incident = exports.incidents.find(i => i.id === id);
    if (incident) {
        incident.status = status;
        if (assignedStaffId) {
            incident.assignedStaffId = assignedStaffId;
            const staffMember = exports.staff.find(s => s.id === assignedStaffId);
            if (staffMember) {
                staffMember.status = 'busy';
            }
        }
    }
    return incident;
}
function updateStaffLocation(id, lat, lon, zoneId) {
    const staffMember = exports.staff.find(s => s.id === id);
    if (staffMember) {
        staffMember.latitude = lat;
        staffMember.longitude = lon;
        staffMember.currentZoneId = zoneId;
    }
    return staffMember;
}
function updateZoneOccupancy(id, change) {
    const zone = exports.zones.find(z => z.id === id);
    if (zone) {
        zone.currentOccupancy = Math.max(0, Math.min(zone.capacity, zone.currentOccupancy + change));
    }
    return zone;
}
