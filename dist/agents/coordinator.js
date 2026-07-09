"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processOpsCommand = processOpsCommand;
const store_1 = require("../data/store");
const navigation_1 = require("../routes/navigation");
// Mock RAG Knowledge Base (representing the Pinecone vector database)
const TOURNAMENT_SOP_KB = [
    {
        topic: 'gate ticket scanning issues',
        sop: 'SOP-104: In the event of ticket scanning failures exceeding 15% at any gate: (1) Re-route incoming pedestrian flows via dynamic digital boards to adjacent entry gates. (2) Dispatch customer-service volunteers to assist with manual barcode verification. (3) Release concession coupons to redirected zones.'
    },
    {
        topic: 'medical emergency',
        sop: 'SOP-201: Medical Incident Response: (1) Instantly dispatch the closest medical responder via volunteer dispatch. (2) Check for wheelchair-accessible routing pathways to ensure stretcher clearance. (3) Inform operations command of active triage status.'
    },
    {
        topic: 'crowd congestion bottleneck',
        sop: 'SOP-302: Crowd Congestion Mitigation: (1) Identify bottleneck zones. (2) Deploy security personnel to establish directional guide gates. (3) Push mobile alerts to fans nearby recommending alternative routes.'
    }
];
async function processOpsCommand(commandText) {
    const normalizedText = commandText.toLowerCase();
    const reasoningChain = [];
    const actionsTaken = [];
    let suggestedBroadcast = '';
    const retrievedSops = [];
    reasoningChain.push(`Received Command: "${commandText}"`);
    reasoningChain.push('Analyzing semantic intent and parsing stadium layout objects...');
    // 1. Vector RAG Simulation (Retrieving relevant SOP docs based on semantic context)
    let bestTopic = '';
    if (normalizedText.includes('scan') || normalizedText.includes('ticket') || normalizedText.includes('gate')) {
        bestTopic = 'gate ticket scanning issues';
    }
    else if (normalizedText.includes('medical') || normalizedText.includes('hurt') || normalizedText.includes('doctor')) {
        bestTopic = 'medical emergency';
    }
    else if (normalizedText.includes('crowd') || normalizedText.includes('congest') || normalizedText.includes('bottleneck')) {
        bestTopic = 'crowd congestion bottleneck';
    }
    if (bestTopic) {
        const matchedSop = TOURNAMENT_SOP_KB.find(kb => kb.topic === bestTopic);
        if (matchedSop) {
            retrievedSops.push(matchedSop.sop);
            reasoningChain.push(`RAG Match: Retrieved ${matchedSop.topic.toUpperCase()} guidelines from Vector Database.`);
        }
    }
    else {
        reasoningChain.push('RAG Match: No matching high-priority safety SOP found. Running default routing heuristics.');
    }
    // 2. Multi-Agent Negotiation Logic
    // Let's check which agents need to collaborate based on keywords
    // --- GATE & ROUTING REDIRECT ACTION ---
    if (normalizedText.includes('redirect') || normalizedText.includes('reroute') || normalizedText.includes('gate')) {
        reasoningChain.push('GateAgent: Checking gate capacities and active occupancy percentages...');
        // Identify congested gate
        const congestedGate = store_1.zones.find(z => z.type === 'gate' && z.currentOccupancy / z.capacity > 0.7);
        const lowOccupancyGate = store_1.zones.find(z => z.type === 'gate' && z.currentOccupancy / z.capacity < 0.5);
        if (congestedGate && lowOccupancyGate) {
            reasoningChain.push(`GateAgent: Found congestion at ${congestedGate.name} (${Math.round((congestedGate.currentOccupancy / congestedGate.capacity) * 100)}% cap).`);
            reasoningChain.push(`GateAgent: Coordinating with NavigationAgent to re-weigh graph paths toward ${lowOccupancyGate.name} (${Math.round((lowOccupancyGate.currentOccupancy / lowOccupancyGate.capacity) * 100)}% cap).`);
            // Perform routing update
            // We simulate Neo4j edge weigh updates
            actionsTaken.push({
                type: 'ROUTING_UPDATE',
                details: `Rerouted dynamic walk paths from ${congestedGate.name} to ${lowOccupancyGate.name} in spatial graph.`,
                payload: {
                    congestedGateId: congestedGate.id,
                    targetGateId: lowOccupancyGate.id
                }
            });
            // Concession Agent contribution: Dynamic Couponing to reward detouring fans
            reasoningChain.push(`ConcessionAgent: Congested queue at Concession A detected. Promoting discount coupons for South Food Hall to balance flow.`);
            actionsTaken.push({
                type: 'CONCESSION_DISCOUNT',
                details: 'Dynamic discount voucher generated for concessions near the target entry gate.',
                payload: {
                    concessionId: 'concession_b',
                    discount: '25%'
                }
            });
            suggestedBroadcast = `Gate A is highly congested. Please follow signs to ${lowOccupancyGate.name} for immediate entry. Tap this alert to claim a 25% discount voucher at South Food Hall!`;
        }
        else {
            reasoningChain.push('GateAgent: Capacities are balanced. Standard routing routes remain optimal.');
            suggestedBroadcast = 'Crowd routing paths are fully optimized. Proceed to your ticketed gates.';
        }
    }
    // --- VOLUNTEER DISPATCH ACTION ---
    if (normalizedText.includes('send') || normalizedText.includes('deploy') || normalizedText.includes('volunteer') || normalizedText.includes('medical') || normalizedText.includes('staff')) {
        reasoningChain.push('DispatchAgent: Querying available volunteers near target quadrants...');
        // Find a target zone in command (e.g. section 102)
        let targetZone = store_1.zones.find(z => normalizedText.includes(z.name.toLowerCase()) || normalizedText.includes(z.id.toLowerCase()));
        if (!targetZone) {
            // Default to section 102 if not mentioned
            targetZone = store_1.zones.find(z => z.id === 'section_102');
        }
        if (targetZone) {
            // Filter idle staff
            const idleStaff = store_1.staff.find(s => s.status === 'idle');
            if (idleStaff) {
                reasoningChain.push(`DispatchAgent: Found idle staff member ${idleStaff.name} (Role: ${idleStaff.role.toUpperCase()}) currently at ${idleStaff.currentZoneId}.`);
                reasoningChain.push(`DispatchAgent: Calculating routing distance to incident at ${targetZone.name}...`);
                const pathDetails = (0, navigation_1.calculateRoute)(idleStaff.currentZoneId, targetZone.id, false);
                const distanceStr = pathDetails ? `${pathDetails.totalDistanceMeters}m (${pathDetails.estimatedMinutes} mins away)` : 'immediate vicinity';
                reasoningChain.push(`DispatchAgent: Assigning task and generating turn-by-turn navigation instructions for ${idleStaff.name}.`);
                // Assign staff member in database
                idleStaff.status = 'busy';
                // Check if this is an incident update
                const activeIncident = (0, store_1.getIncidents)().find(i => i.zoneId === targetZone?.id && i.status === 'active');
                if (activeIncident) {
                    (0, store_1.updateIncidentStatus)(activeIncident.id, 'dispatching', idleStaff.id);
                }
                else {
                    // Create incident if none exists
                    (0, store_1.addIncident)({
                        title: `Operational Request at ${targetZone.name}`,
                        description: `Staff dispatch command: "${commandText}"`,
                        severity: normalizedText.includes('medical') ? 'high' : 'medium',
                        status: 'dispatching',
                        latitude: targetZone.latitude,
                        longitude: targetZone.longitude,
                        zoneId: targetZone.id,
                        assignedStaffId: idleStaff.id
                    });
                }
                actionsTaken.push({
                    type: 'STAFF_DISPATCH',
                    details: `Dispatched ${idleStaff.name} (${idleStaff.role}) to ${targetZone.name}. Estimated travel: ${distanceStr}.`,
                    payload: {
                        staffId: idleStaff.id,
                        staffName: idleStaff.name,
                        targetZoneId: targetZone.id,
                        targetZoneName: targetZone.name,
                        route: pathDetails
                    }
                });
            }
            else {
                reasoningChain.push('DispatchAgent: WARNING: All nearby staff are currently busy. Queueing task in operations backlog.');
            }
        }
    }
    // --- INCIDENT REPORT INTENTS ---
    if (normalizedText.includes('medical emergency') || normalizedText.includes('injured') || normalizedText.includes('fight') || normalizedText.includes('fire')) {
        reasoningChain.push('SafetyAgent: Emergency signals detected. Triggering high-priority incident triage protocols.');
        let targetZone = store_1.zones.find(z => normalizedText.includes(z.name.toLowerCase()) || normalizedText.includes(z.id.toLowerCase()));
        if (!targetZone) {
            targetZone = store_1.zones.find(z => z.id === 'section_102');
        }
        // Add Incident
        const newInc = (0, store_1.addIncident)({
            title: normalizedText.includes('medical') ? 'Medical Emergency' : 'Security Alert',
            description: commandText,
            severity: 'high',
            status: 'reported',
            latitude: targetZone.latitude,
            longitude: targetZone.longitude,
            zoneId: targetZone.id
        });
        actionsTaken.push({
            type: 'INCIDENT_CREATE',
            details: `Registered high-severity incident (${newInc.title}) in ${targetZone.name}.`,
            payload: newInc
        });
        suggestedBroadcast = `ALERT: Operations team is managing a report near ${targetZone.name}. Please keep access paths clear for emergency responders.`;
    }
    // Default fallback if no specific triggers matches
    if (actionsTaken.length === 0) {
        reasoningChain.push('AgentRouter: Command parsed successfully. No immediate emergency dispatch or routing modifications requested. System metrics healthy.');
        actionsTaken.push({
            type: 'SYSTEM_ALERT',
            details: 'System telemetry analyzed. All configurations running within standard operating limits.'
        });
    }
    reasoningChain.push('Compilation: Agent coordination round completed. Outputting actions...');
    return {
        success: true,
        reasoningChain,
        actionsTaken,
        suggestedBroadcast: suggestedBroadcast || 'Tournament operations fully stable. Monitor dashboards for live telemetry.',
        ragContext: retrievedSops
    };
}
