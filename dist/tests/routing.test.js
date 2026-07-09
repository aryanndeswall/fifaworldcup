"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const navigation_1 = require("../routes/navigation");
const coordinator_1 = require("../agents/coordinator");
const store_1 = require("../data/store");
describe('ArenaOS Routing Logic Tests', () => {
    test('Should calculate a valid route between Gate A and Section 101', () => {
        const route = (0, navigation_1.calculateRoute)('gate_1', 'section_101', false);
        expect(route).toBeDefined();
        expect(route?.path).toContain('gate_1');
        expect(route?.path).toContain('section_101');
        expect(route?.totalDistanceMeters).toBeGreaterThan(0);
        expect(route?.estimatedMinutes).toBeGreaterThanOrEqual(1);
    });
    test('Should filter out non-wheelchair routes when accessibleOnly is true', () => {
        // Standard edge: gate_1 to section_102 is standard-only.
        // Let's verify standard routing works for gate_1 to section_102.
        const standardRoute = (0, navigation_1.calculateRoute)('gate_1', 'section_102', false);
        expect(standardRoute).toBeDefined();
        // Wheelchair routing should fail or take a longer detour if no wheelchair path connects them directly.
        const accessibleRoute = (0, navigation_1.calculateRoute)('gate_1', 'section_102', true);
        // Since there's no direct wheelchair path from gate_1 to section_102, it should return null or navigate through section 101 -> 104 -> 103 -> 102
        // Let's verify that the paths are different or null.
        if (accessibleRoute) {
            expect(accessibleRoute.path).not.toEqual(standardRoute?.path);
        }
        else {
            expect(accessibleRoute).toBeNull();
        }
    });
});
describe('ArenaOS Agent Coordinator NLP Parser Tests', () => {
    test('Should parse redirect command and trigger dynamic routing update action', async () => {
        const response = await (0, coordinator_1.processOpsCommand)('Redirect fans from congested gates to less busy gate zones.');
        expect(response.success).toBe(true);
        expect(response.actionsTaken.some(action => action.type === 'ROUTING_UPDATE')).toBe(true);
        expect(response.actionsTaken.some(action => action.type === 'CONCESSION_DISCOUNT')).toBe(true);
        expect(response.suggestedBroadcast).toContain('Gate');
    });
    test('Should parse dispatch command and deploy nearest available volunteer staff', async () => {
        // Reset staff statuses
        store_1.staff.forEach(s => s.status = 'idle');
        const response = await (0, coordinator_1.processOpsCommand)('Send security staff to section 104 immediately');
        expect(response.success).toBe(true);
        expect(response.actionsTaken.some(action => action.type === 'STAFF_DISPATCH')).toBe(true);
        // Check that a staff member was set to busy
        const busyStaff = store_1.staff.filter(s => s.status === 'busy');
        expect(busyStaff.length).toBeGreaterThanOrEqual(1);
    });
});
