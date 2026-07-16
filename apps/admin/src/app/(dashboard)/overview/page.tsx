'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetry } from '@/hooks/useTelemetry';
import { DispatchDrawer } from '@/components/DispatchDrawer';
import { useIncidentStore } from '@/stores/useIncidentStore';
import { InteractiveMap } from '@/components/InteractiveMap';
import { ThroughputAreaChart } from '@/components/charts/ThroughputAreaChart';
import { CapacityBarChart } from '@/components/charts/CapacityBarChart';

const SEVERITY_COLORS: Record<string, string> = {
  normal: '#00f3ff',
  elevated: '#f59e0b',
  congested: '#ff00ff',
  critical: '#f43f5e',
};

const SEVERITY_LABELS: Record<string, string> = {
  normal: 'Normal',
  elevated: 'Elevated',
  congested: 'Congested',
  critical: 'Critical',
};

export default function OperationsCommandCenter() {
  const [command, setCommand] = useState('');
  const [commandLogs, setCommandLogs] = useState<string[]>([
    '> ArenaOS initialized.',
    '> Digital twin simulation running...',
    '> Telemetry stream active.',
  ]);
  const [suggestedAction, setSuggestedAction] = useState<string | null>(null);
  const [actionExecuted, setActionExecuted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedGateId, setSelectedGateId] = useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const [gateHistories, setGateHistories] = useState<Record<string, number[]>>({});

  const handleSelectGate = (gateId: string | null) => {
    startTransition(() => {
      setSelectedGateId(gateId);
    });
  };

  const [redirectionInfo, setRedirectionInfo] = useState<{ sourceGateId: string; targetGateId: string } | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const { snapshot, connected, error } = useTelemetry();
  const incidents = useIncidentStore((state) => state.incidents);
  const updateIncidentStatus = useIncidentStore((state) => state.updateIncidentStatus);

  // Auto-scroll command log
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [commandLogs]);

  const globalStats = snapshot?.globalStats;
  const zones = snapshot?.zones ?? [];
  const gates = snapshot?.gates ?? [];

  // Update gate histories dynamically, capping length at 10 ticks
  useEffect(() => {
    if (!gates || gates.length === 0) return;
    setGateHistories(prev => {
      const updated = { ...prev };
      gates.forEach(gate => {
        const existing = updated[gate.id] || [];
        const nextQueue = [...existing, gate.throughputRate];
        if (nextQueue.length > 10) {
          nextQueue.shift();
        }
        updated[gate.id] = nextQueue;
      });
      return updated;
    });
  }, [gates]);

  // Resolve gate coordinates for redirection line path animation
  const activeRedirection = useMemo(() => {
    if (!redirectionInfo) return null;
    const sourceGate = gates.find(g => g.id === redirectionInfo.sourceGateId);
    const targetGate = gates.find(g => g.id === redirectionInfo.targetGateId);
    if (sourceGate && targetGate) {
      return {
        sourceCoords: [sourceGate.longitude, sourceGate.latitude] as [number, number],
        targetCoords: [targetGate.longitude, targetGate.latitude] as [number, number],
      };
    }
    return null;
  }, [redirectionInfo, gates]);

  const selectedGate = useMemo(() => {
    if (!selectedGateId) return null;
    return gates.find(g => g.id === selectedGateId) || null;
  }, [selectedGateId, gates]);

  const executeCommandText = async (newCmd: string) => {
    if (!newCmd.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setActionExecuted(false);
    setSuggestedAction(null);
    setRedirectionInfo(null);

    setCommandLogs(prev => [
      ...prev,
      `> CMD: "${newCmd}"`,
      '> Dispatching to ArenaOS AI Engine...',
    ]);

    try {
      const res = await fetch('/api/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: newCmd }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'API error');
      }

      const logs: string[] = [];

      if (data.incident) {
        logs.push(`> Incident detected: [${data.incident.category.toUpperCase()}] ${data.incident.title}`);
        logs.push(`> Severity: ${data.incident.severity.toUpperCase()} | Zone: ${data.incident.zoneId}`);
        logs.push('> Incident recorded to database.');
        setSuggestedAction(`⚠ ${data.incident.severity.toUpperCase()}: ${data.incident.title} — ${data.incident.zoneId}`);
        
        // Add incident to our store
        useIncidentStore.getState().addIncident({
          id: data.incident.id || `INC-${Math.floor(1000 + Math.random() * 9000)}`,
          zoneId: data.incident.zoneId,
          title: data.incident.title,
          description: data.incident.description || 'Dispatched from Command Center',
          severity: data.incident.severity,
          status: 'active',
          location: {
            latitude: 34.0522,
            longitude: -118.2437
          },
          reportedAt: new Date().toISOString()
        });
      }

      if (data.redirection) {
        logs.push(`> Redirection plan: ${data.redirection.sourceGateId} → ${data.redirection.targetGateId}`);
        logs.push(`> ETA: ${data.redirection.estimatedTimeMinutes} min | Reason: ${data.redirection.reason.slice(0, 60)}...`);
        setSuggestedAction(`Redirect fans from ${data.redirection.sourceGateId} → ${data.redirection.targetGateId}`);
        setRedirectionInfo({
          sourceGateId: data.redirection.sourceGateId,
          targetGateId: data.redirection.targetGateId
        });
      }

      logs.push('> Status: Success.');
      setCommandLogs(prev => [...prev, ...logs]);
    } catch (err: any) {
      setCommandLogs(prev => [...prev, `> Error: ${err.message}`]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim()) return;
    const newCmd = command.trim();
    setCommand('');
    await executeCommandText(newCmd);
  };

  const handleExecuteAction = () => {
    setActionExecuted(true);
    setCommandLogs(prev => [
      ...prev,
      '> Executing action...',
      '> Signage updated. Security notified. Digital twin synced.',
      '> Status: Action Complete.',
    ]);
    setSuggestedAction('Action executed. Monitoring telemetry...');
  };

  return (
    <div className="h-screen w-full flex bg-[#0c1324] text-[#dce1fb] overflow-hidden font-mono select-none">
      {/* SideNavBar */}
      <nav className="bg-[#191f31]/60 backdrop-blur-md text-[#8aebff] font-sans docked fixed left-0 top-0 h-full w-64 border-r border-[#1e293b] hidden md:flex flex-col p-2 z-50 shadow-[-4px_0_0_rgba(15,23,42,0.6)]">
        <div className="mb-4 flex flex-col gap-1 p-2">
          <h1 className="text-2xl font-black text-[#00f3ff] drop-shadow-[0_0_10px_rgba(0,243,255,0.25)] tracking-tighter">ArenaOS</h1>
          {/* Connection indicator */}
          <div className="flex items-center gap-2 mt-1">
            <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-[#34d399] animate-pulse' : 'bg-[#f43f5e]'}`}></span>
            <span className="text-[9px] uppercase font-bold tracking-widest text-[#bbc9cd]">
              {connected ? 'Live Telemetry' : error ?? 'Connecting...'}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2 p-1.5 border border-[#1e293b] bg-[#0c1324]/80 glass-panel">
            <div className="w-6 h-6 rounded-none border border-[#00f3ff] bg-[#00f3ff]/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#00f3ff] text-xs">person</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[#dce1fb] text-[10px] font-semibold">Sector 7 Admin</span>
              <span className="text-[8px] uppercase font-bold tracking-widest text-[#34d399] flex items-center gap-1">
                <span className="w-1 h-1 rounded-none bg-[#34d399] animate-pulse"></span> ONLINE
              </span>
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-1.5 flex-grow text-xs uppercase font-bold p-1">
          <li>
            <motion.a 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff] shadow-[0_0_10px_rgba(0,243,255,0.15)] flex items-center gap-2.5 p-2 rounded" 
              href="#"
            >
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span>
              Command Center
            </motion.a>
          </li>
          <li>
            <motion.a 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="text-[#dce1fb] border border-transparent hover:border-[#00f3ff] hover:bg-[#191f31]/40 transition-all flex items-center gap-2.5 p-2 rounded" 
              href="/incidents"
            >
              <span className="material-symbols-outlined text-sm">warning</span>
              Incidents
              {(globalStats?.activeAlerts ?? 0) > 0 && (
                <span className="ml-auto bg-[#f43f5e] text-white px-1.5 py-0.5 border border-[#f43f5e] rounded-none text-[8px] font-bold shadow-[2px_2px_0_rgba(15,23,42,0.6)]">
                  {globalStats!.activeAlerts}
                </span>
              )}
            </motion.a>
          </li>
          <li>
            <motion.a 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="text-[#dce1fb] border border-transparent hover:border-[#00f3ff] hover:bg-[#191f31]/40 transition-all flex items-center gap-2.5 p-2 rounded" 
              href="/volunteers"
            >
              <span className="material-symbols-outlined text-sm">group</span>
              Roster
            </motion.a>
          </li>
          <li>
            <motion.a 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="text-[#dce1fb] border border-transparent hover:border-[#00f3ff] hover:bg-[#191f31]/40 transition-all flex items-center gap-2.5 p-2 rounded" 
              href="/infrastructure"
            >
              <span className="material-symbols-outlined text-sm">router</span>
              Infrastructure
            </motion.a>
          </li>
        </ul>

        <div className="mt-auto flex flex-col gap-2 p-1 border-t border-[#1e293b] pt-2">
          <ul className="flex flex-col gap-1 text-[10px]">
            <li>
              <motion.a 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="text-[#bbc9cd] hover:text-[#00f3ff] transition-colors flex items-center gap-2 p-1.5 border border-transparent hover:border-[#00f3ff] rounded" 
                href="#"
              >
                <span className="material-symbols-outlined text-xs">help</span> Support
              </motion.a>
            </li>
            <li>
              <motion.a 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="text-[#bbc9cd] hover:text-[#00f3ff] transition-colors flex items-center gap-2 p-1.5 border border-transparent hover:border-[#00f3ff] rounded" 
                href="/"
              >
                <span className="material-symbols-outlined text-xs">terminal</span> Exit Portal
              </motion.a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 ml-0 md:ml-64 h-full relative flex flex-col md:flex-row overflow-hidden bg-[#0c1324]/40">
        
        {/* Central Map + Zone Grid */}
        <div className="flex-1 relative w-full h-full flex flex-col overflow-hidden">
          
          {/* Connection Error Banner */}
          {!connected && (
            <div className="bg-[#f43f5e]/15 border-b border-[#f43f5e]/50 p-2 flex items-center justify-center gap-2 text-[10px] font-bold text-[#f43f5e] font-mono animate-pulse z-20">
              <span className="material-symbols-outlined text-[14px]">warning</span>
              <span>Connection lost. Attempting to reconnect to live telemetry stream...</span>
            </div>
          )}

          {/* HUD Stats Bar */}
          <div className="flex-shrink-0 p-2 flex gap-2 flex-wrap bg-[#0c1324]/60 border-b border-[#1e293b] z-10 glass-panel">
            <div className="glass-panel p-2 flex flex-col gap-0.5 rounded-none flex-grow">
              <span className="text-[9px] font-bold text-[#bbc9cd] uppercase tracking-wider">Global Capacity</span>
              <span className="text-lg font-bold drop-shadow-[1px_1px_0_#0c1324]"
                style={{ color: (globalStats?.percentFull ?? 0) >= 80 ? '#f43f5e' : (globalStats?.percentFull ?? 0) >= 60 ? '#f59e0b' : '#00f3ff' }}>
                {snapshot ? `${globalStats?.percentFull}%` : '—'}
              </span>
            </div>
            <div className="glass-panel p-2 flex flex-col gap-0.5 rounded-none flex-grow">
              <span className="text-[9px] font-bold text-[#bbc9cd] uppercase tracking-wider">Total Fans</span>
              <span className="text-lg font-bold text-[#00f3ff] drop-shadow-[1px_1px_0_#0c1324]">
                {snapshot ? globalStats?.totalOccupancy.toLocaleString() : '—'}
              </span>
            </div>
            <div className="glass-panel p-2 flex flex-col gap-0.5 rounded-none flex-grow">
              <span className="text-[9px] font-bold text-[#bbc9cd] uppercase tracking-wider">Active Alerts</span>
              <span className={`text-lg font-bold drop-shadow-[1px_1px_0_#0c1324] ${(globalStats?.activeAlerts ?? 0) > 0 ? 'text-[#f43f5e]' : 'text-[#34d399]'}`}>
                {snapshot ? globalStats?.activeAlerts : '—'}
              </span>
            </div>
            <div className="glass-panel p-2 flex flex-col gap-0.5 rounded-none ml-auto hidden sm:flex">
              <span className="text-[9px] font-bold text-[#bbc9cd] uppercase tracking-wider">Last Update</span>
              <span className="text-[10px] font-bold text-[#bbc9cd] font-mono">
                {snapshot ? new Date(snapshot.timestamp).toLocaleTimeString() : '—'}
              </span>
            </div>
          </div>

          {/* Central Interactive Map Container */}
          <div className="flex-grow relative min-h-0 w-full overflow-hidden">
            <InteractiveMap
              gates={gates}
              selectedGateId={selectedGateId}
              onSelectGate={(gate) => handleSelectGate(gate.id)}
              activeRedirection={activeRedirection}
            />

            {/* Floating HUD Panel: Zones Status */}
            {zones.length > 0 && (
              <div className="absolute top-2 left-2 w-64 glass-panel p-3 bg-[#0c1324]/85 backdrop-blur-md border-[#00f3ff]/20 rounded-none overflow-y-auto max-h-[50%] flex flex-col z-10 pointer-events-auto">
                <h2 className="text-[9px] font-bold text-[#00f3ff] uppercase tracking-widest mb-2 border-b border-[#00f3ff]/20 pb-1">Zone Status HUD</h2>
                <div className="flex flex-col gap-1.5 overflow-y-auto pr-1">
                  {zones.map(zone => (
                    <div
                      key={zone.id}
                      className="p-1.5 border border-cyan-500/10 hover:border-cyan-500/30 bg-[#0c1324]/40"
                      style={{ borderLeftWidth: '3px', borderLeftColor: SEVERITY_COLORS[zone.congestionLevel] }}
                    >
                      <div className="flex justify-between items-center mb-0.5 text-[8px] font-mono">
                        <span className="font-bold uppercase" style={{ color: SEVERITY_COLORS[zone.congestionLevel] }}>
                          {SEVERITY_LABELS[zone.congestionLevel]}
                        </span>
                        <span className="text-[#bbc9cd]">{zone.id}</span>
                      </div>
                      <div className="text-[10px] font-bold text-white uppercase truncate mb-1">{zone.name}</div>
                      <div className="w-full bg-[#1e293b] h-0.5 rounded-none mb-1">
                        <div
                          className="h-0.5 transition-all duration-1000 ease-out"
                          style={{
                            width: `${zone.percentFull}%`,
                            backgroundColor: SEVERITY_COLORS[zone.congestionLevel],
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[8px] text-[#bbc9cd]">
                        <span>{zone.occupancy.toLocaleString()} fans</span>
                        <span>{zone.percentFull}% full</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Collapsible Capacity Distribution HUD */}
            <div className="absolute bottom-2 left-2 z-10 pointer-events-auto">
              <CapacityBarChart zones={zones} />
            </div>

            {/* Floating Selected Gate Diagnostics Card */}
            <AnimatePresence>
              {selectedGate && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-2 right-2 w-64 glass-panel p-3 bg-[#0c1324]/90 backdrop-blur-md border-[#ff00ff]/50 rounded-none z-10 pointer-events-auto shadow-[0_0_15px_rgba(255,0,255,0.2)]"
                >
                  <div className="flex justify-between items-center border-b border-[#ff00ff]/20 pb-1.5 mb-2">
                    <span className="font-mono text-[10px] font-bold leading-3 text-[#ff00ff] uppercase tracking-wider">
                      GATE DIAGNOSTICS: {selectedGate.id}
                    </span>
                    <button 
                      onClick={() => handleSelectGate(null)}
                      className="text-[#bbc9cd] hover:text-white font-mono text-[9px] cursor-pointer"
                      aria-label="Close Diagnostics"
                    >
                      [CLOSE]
                    </button>
                  </div>
                  <h3 className="text-xs font-black text-white uppercase tracking-tight mb-0.5">{selectedGate.name}</h3>
                  <p className="text-[8px] text-[#bbc9cd] font-mono mb-2">ID: {selectedGate.id} | ZONE: {selectedGate.zoneId}</p>
                  
                  <div aria-live="polite" className="mb-2">
                    <span className="font-mono text-xs font-bold leading-[14px] text-white">
                      {selectedGate.throughputRate} PAX/MIN
                    </span>
                  </div>

                  <div className="mb-2">
                    <ThroughputAreaChart history={gateHistories[selectedGate.id] || []} />
                  </div>

                  <div className="text-[8px] font-normal leading-2.5 text-[#bbc9cd] font-mono mb-2 uppercase">
                    FLOW RATE TELEMETRY (10s WINDOW)
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[9px] font-mono border-t border-[#1e293b] pt-2 mb-3">
                    <div>
                      <span className="text-[#bbc9cd] text-[8px] block uppercase">Current Flow</span>
                      <span className="text-white font-bold text-[11px]">{selectedGate.occupancy.toLocaleString()} fans</span>
                    </div>
                    <div>
                      <span className="text-[#bbc9cd] text-[8px] block uppercase">Status</span>
                      <span className="font-bold text-[11px] uppercase"
                        style={{ color: selectedGate.status === 'congested' || selectedGate.status === 'critical' ? '#f43f5e' : '#34d399' }}>
                        {selectedGate.status}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setCommand(`Redirect fans from ${selectedGate.id} to Gate `);
                    }}
                    className="w-full bg-[#00f3ff]/20 border border-[#00f3ff] text-[#00f3ff] hover:bg-[#00f3ff] hover:text-[#001f25] text-[9px] font-bold uppercase py-1.5 transition-all text-center cursor-pointer"
                  >
                    Configure Redirection
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Command Console */}
          <div className="flex-shrink-0 border-t-2 border-[#00f3ff] bg-[#0c1324]/95 backdrop-blur-xl z-40 shadow-[0_-2px_0_#00f3ff]">
            <div className="bg-[#0c1324] px-3 py-1.5 border-b border-[#00f3ff] flex justify-between items-center">
              <span className="text-[9px] font-bold text-[#00f3ff] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">terminal</span> ARENA_CMD
              </span>
              {isSubmitting && <span className="text-[9px] text-[#f59e0b] animate-pulse">Processing...</span>}
            </div>

            <div className="p-2 max-h-32 overflow-y-auto">
              <div className="text-[#bbc9cd] border-l-2 border-[#1e293b] pl-2 flex flex-col gap-0.5 text-[11px] font-mono">
                {commandLogs.map((log, idx) => (
                  <div key={idx} className={log.startsWith('> Error') ? 'text-[#f43f5e]' : log.startsWith('> Status') ? 'text-[#34d399]' : ''}>{log}</div>
                ))}
                <div ref={logEndRef} />
              </div>

              {suggestedAction && !actionExecuted && (
                <div className="mt-2 p-2 border border-[#00f3ff] bg-[#00f3ff]/10 flex items-center gap-2">
                  <span className="text-[#00f3ff] animate-pulse flex-shrink-0">&gt;</span>
                  <span className="text-white font-bold text-xs flex-1">{suggestedAction}</span>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleExecuteAction}
                    className="bg-[#00f3ff] text-[#001f25] px-2.5 py-1 text-[9px] uppercase font-bold flex-shrink-0"
                  >
                    Execute
                  </motion.button>
                </div>
              )}
            </div>

            <form onSubmit={handleCommandSubmit} className="px-3 py-2 bg-[#0c1324] border-t border-[#1e293b]/60 flex items-center gap-2">
              <span className="text-[#00f3ff] font-bold animate-pulse">&gt;_</span>
              <input
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                disabled={isSubmitting}
                className="w-full bg-transparent border-none text-[#00f3ff] focus:ring-0 text-xs font-bold placeholder-[#00f3ff]/30 focus:outline-none"
                placeholder="Enter coordinator command or incident report..."
                type="text"
              />
            </form>
          </div>
        </div>

        {/* Right Sidebar: Real-time Incident Feed */}
        <div className="w-full md:w-80 h-full border-l border-[#1e293b] bg-[#0c1324]/80 backdrop-blur-md flex flex-col z-30 shadow-[-4px_0_0_rgba(15,23,42,0.6)] font-sans flex-shrink-0">
          <div className="p-3 border-b border-[#1e293b] flex justify-between items-center bg-[#191f31]/60">
            <h2 className="text-sm font-bold text-[#00f3ff] uppercase tracking-tight drop-shadow-[0_0_8px_rgba(0,243,255,0.2)]">Incident Feed</h2>
            <div className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-[#34d399] animate-pulse' : 'bg-[#f43f5e]'}`}></span>
              <span className="text-[10px] text-[#bbc9cd] font-mono">{connected ? 'LIVE' : 'OFFLINE'}</span>
            </div>
          </div>

          {/* Dispatch Operator CTA button */}
          <div className="p-2 border-b border-[#1e293b]/60">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsDrawerOpen(true)}
              className="w-full bg-[#00f3ff]/20 border border-[#00f3ff] text-[#00f3ff] py-2 px-3 text-xs uppercase font-bold tracking-wider hover:bg-[#00f3ff] hover:text-[#001f25] transition-all flex items-center justify-center gap-2 shadow-[0_0_10px_rgba(0,243,255,0.15)]"
            >
              <span className="material-symbols-outlined text-sm">send</span>
              Dispatch Operator
            </motion.button>
          </div>

          {/* Incident Feed List */}
          <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-2">
            {incidents.filter(inc => inc.status !== 'resolved').length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center p-4">
                <span className="material-symbols-outlined text-3xl text-cyan-500/50 mb-2">shield_check</span>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-1">No active incidents</h3>
                <p className="text-[10px] text-[#bbc9cd] leading-normal font-mono">
                  All turnstiles and zones are operating within safe occupancy limits. Use the AI Command Gateway to simulate new incidents.
                </p>
              </div>
            ) : (
              incidents.filter(inc => inc.status !== 'resolved').map(inc => (
                <motion.div
                  key={inc.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="p-3.5 border rounded-none cursor-pointer transition-all bg-[#0f172a]/60 border-[#1e293b] hover:border-[#00f3ff]/50 shadow-[0_0_10px_rgba(15,23,42,0.5)]"
                  style={{ borderLeftWidth: '3px', borderLeftColor: SEVERITY_COLORS[inc.severity] || '#bbc9cd' }}
                  onClick={async () => {
                    if (window.confirm("Resolve Incident: Are you sure you want to mark this incident as resolved and archive it?")) {
                      try {
                        const res = await fetch('/api/incidents/resolve', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json'
                          },
                          body: JSON.stringify({ incidentId: inc.id })
                        });
                        if (res.ok) {
                          updateIncidentStatus(inc.id, 'resolved');
                        } else {
                          alert("Failed to resolve incident on server.");
                        }
                      } catch (err) {
                        console.error("Error resolving incident:", err);
                        alert("Error resolving incident.");
                      }
                    }
                  }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-[9px] font-bold uppercase ${
                      inc.severity === 'critical' ? 'text-[#f43f5e]' : 
                      inc.severity === 'high' ? 'text-[#ff00ff]' : 
                      inc.severity === 'medium' ? 'text-[#f59e0b]' : 'text-[#34d399]'
                    }`}>
                      {inc.severity.toUpperCase()}
                    </span>
                    <span className="text-[9px] text-[#bbc9cd] font-mono">{inc.id}</span>
                  </div>
                  <div className="text-xs font-bold text-white uppercase truncate">{inc.title}</div>
                  <div className="text-[10px] text-[#bbc9cd] mt-1 line-clamp-2">{inc.description}</div>
                  <div className="flex justify-between items-center mt-2 text-[9px] text-slate-500 font-mono">
                    <span className="border border-slate-700/50 px-1 text-[8px]">{inc.zoneId}</span>
                    <span>{new Date(inc.reportedAt).toLocaleTimeString()}</span>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Global SOS */}
          <div className="flex-shrink-0 p-2 border-t border-[#1e293b]">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-[#f43f5e] text-white py-2 rounded-none flex items-center justify-center gap-2 border border-white/20 shadow-[0_0_15px_rgba(244,63,94,0.2)] hover:bg-[#f43f5e]/80 transition-all font-bold uppercase text-xs"
            >
              <span className="material-symbols-outlined text-sm">emergency</span>
              Emergency SOS
            </motion.button>
          </div>
        </div>
      </main>

      {/* DispatchDrawer overlay */}
      <DispatchDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        zones={zones}
        onSubmitCommand={executeCommandText}
      />

      {/* Mobile Bottom Nav */}
      <nav className="bg-[#0c1324] text-[#8aebff] font-sans fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 md:hidden border-t border-[#00f3ff]">
        <motion.a 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex flex-col items-center justify-center bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff] p-1.5 font-bold text-[10px]" 
          href="#"
        >
          <span className="material-symbols-outlined text-sm">map</span>
          Live Map
        </motion.a>
        <motion.a 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#00f3ff] transition-colors text-[10px] uppercase" 
          href="/volunteers"
        >
          <span className="material-symbols-outlined text-sm">assignment</span>
          Tasks
        </motion.a>
        <motion.a 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex flex-col items-center justify-center text-[#f43f5e] font-bold relative text-[10px] uppercase" 
          href="#"
        >
          <span className="material-symbols-outlined text-base">emergency</span>
          SOS
        </motion.a>
      </nav>
    </div>
  );
}
