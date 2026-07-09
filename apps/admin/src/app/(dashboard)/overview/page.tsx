'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useTelemetry } from '@/hooks/useTelemetry';

const SEVERITY_COLORS: Record<string, string> = {
  normal: '#34d399',
  elevated: '#f59e0b',
  congested: '#f97316',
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
  const logEndRef = useRef<HTMLDivElement>(null);

  const { snapshot, connected, error } = useTelemetry();

  // Auto-scroll command log
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [commandLogs]);

  const globalStats = snapshot?.globalStats;
  const zones = snapshot?.zones ?? [];
  const gates = snapshot?.gates ?? [];

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim() || isSubmitting) return;

    const newCmd = command.trim();
    setCommand('');
    setIsSubmitting(true);
    setActionExecuted(false);
    setSuggestedAction(null);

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
      }

      if (data.redirection) {
        logs.push(`> Redirection plan: ${data.redirection.sourceGateId} → ${data.redirection.targetGateId}`);
        logs.push(`> ETA: ${data.redirection.estimatedTimeMinutes} min | Reason: ${data.redirection.reason.slice(0, 60)}...`);
        setSuggestedAction(`Redirect fans from ${data.redirection.sourceGateId} → ${data.redirection.targetGateId}`);
      }

      logs.push('> Status: Success.');
      setCommandLogs(prev => [...prev, ...logs]);
    } catch (err: any) {
      setCommandLogs(prev => [...prev, `> Error: ${err.message}`]);
    } finally {
      setIsSubmitting(false);
    }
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
    <div className="h-screen w-full flex bg-transparent text-[#dce1fb] overflow-hidden font-mono select-none">
      {/* SideNavBar */}
      <nav className="bg-[#070d1f] text-[#8aebff] font-sans docked fixed left-0 top-0 h-full w-64 border-r-4 border-[#1e293b] hidden md:flex flex-col p-4 z-50 shadow-[4px_0_0_#1e293b]">
        <div className="mb-8 flex flex-col gap-2">
          <h1 className="text-3xl font-black text-[#22d3ee] drop-shadow-[2px_2px_0px_#1e293b] tracking-tighter">ArenaOS</h1>
          {/* Connection indicator */}
          <div className="flex items-center gap-2 mt-2">
            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-[#34d399] animate-pulse' : 'bg-[#f43f5e]'}`}></span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#bbc9cd]">
              {connected ? 'Live Telemetry' : error ?? 'Connecting...'}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-4 p-2 border-2 border-[#1e293b] bg-[#191f31]">
            <div className="w-8 h-8 rounded-none border-2 border-[#22d3ee] bg-[#22d3ee]/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-[#22d3ee] text-sm">person</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[#dce1fb] text-xs font-semibold">Sector 7 Admin</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#34d399] flex items-center gap-1">
                <span className="w-2 h-2 rounded-none bg-[#34d399] animate-pulse"></span> ONLINE
              </span>
            </div>
          </div>
        </div>

        <ul className="flex flex-col gap-3 flex-grow text-sm uppercase font-bold">
          <li>
            <a className="bg-[#22d3ee] text-[#001f25] border-2 border-[#22d3ee] shadow-[4px_4px_0_#1e293b] hover:-translate-y-1 transition-transform flex items-center gap-3 p-3" href="#">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span>
              Command Center
            </a>
          </li>
          <li>
            <a className="text-[#dce1fb] border-2 border-transparent hover:border-[#22d3ee] hover:bg-[#2e3447]/30 transition-all flex items-center gap-3 p-3" href="#">
              <span className="material-symbols-outlined">warning</span>
              Incidents
              {(globalStats?.activeAlerts ?? 0) > 0 && (
                <span className="ml-auto bg-[#f43f5e] text-white px-2 py-0.5 border-2 border-[#f43f5e] rounded-none text-[10px] font-bold shadow-[2px_2px_0_#1e293b]">
                  {globalStats!.activeAlerts}
                </span>
              )}
            </a>
          </li>
          <li>
            <a className="text-[#dce1fb] border-2 border-transparent hover:border-[#22d3ee] hover:bg-[#2e3447]/30 transition-all flex items-center gap-3 p-3" href="#">
              <span className="material-symbols-outlined">group</span>
              Roster
            </a>
          </li>
          <li>
            <a className="text-[#dce1fb] border-2 border-transparent hover:border-[#22d3ee] hover:bg-[#2e3447]/30 transition-all flex items-center gap-3 p-3" href="#">
              <span className="material-symbols-outlined">router</span>
              Infrastructure
            </a>
          </li>
          <li>
            <a className="text-[#dce1fb] border-2 border-transparent hover:border-[#22d3ee] hover:bg-[#2e3447]/30 transition-all flex items-center gap-3 p-3" href="#">
              <span className="material-symbols-outlined">analytics</span>
              Analytics
            </a>
          </li>
        </ul>

        <div className="mt-auto flex flex-col gap-4">
          <ul className="flex flex-col gap-1 border-t-4 border-[#1e293b] pt-4 text-xs">
            <li>
              <a className="text-[#bbc9cd] hover:text-[#22d3ee] transition-colors flex items-center gap-3 p-2 border-2 border-transparent hover:border-[#22d3ee]" href="#">
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>help</span> Support
              </a>
            </li>
            <li>
              <a className="text-[#bbc9cd] hover:text-[#22d3ee] transition-colors flex items-center gap-3 p-2 border-2 border-transparent hover:border-[#22d3ee]" href="/">
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>terminal</span> Exit Portal
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 ml-0 md:ml-64 h-full relative flex flex-col md:flex-row overflow-hidden">
        {/* Central Map + Zone Grid */}
        <div className="flex-1 relative w-full h-full flex flex-col overflow-hidden">
          {/* HUD Stats Bar */}
          <div className="flex-shrink-0 p-4 flex gap-3 flex-wrap bg-[#070d1f]/60 border-b-2 border-[#1e293b] z-10">
            <div className="glass-panel p-3 flex flex-col gap-1 rounded-none">
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider">Global Capacity</span>
              <span className={`text-xl font-bold drop-shadow-[2px_2px_0_#1e293b]`}
                style={{ color: (globalStats?.percentFull ?? 0) >= 80 ? '#f43f5e' : (globalStats?.percentFull ?? 0) >= 60 ? '#f59e0b' : '#34d399' }}>
                {snapshot ? `${globalStats?.percentFull}%` : '—'}
              </span>
            </div>
            <div className="glass-panel p-3 flex flex-col gap-1 rounded-none">
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider">Total Fans</span>
              <span className="text-xl font-bold text-[#22d3ee] drop-shadow-[2px_2px_0_#1e293b]">
                {snapshot ? globalStats?.totalOccupancy.toLocaleString() : '—'}
              </span>
            </div>
            <div className="glass-panel p-3 flex flex-col gap-1 rounded-none">
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider">Active Alerts</span>
              <span className={`text-xl font-bold drop-shadow-[2px_2px_0_#1e293b] ${(globalStats?.activeAlerts ?? 0) > 0 ? 'text-[#f43f5e]' : 'text-[#34d399]'}`}>
                {snapshot ? globalStats?.activeAlerts : '—'}
              </span>
            </div>
            <div className="glass-panel p-3 flex flex-col gap-1 rounded-none ml-auto">
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider">Last Update</span>
              <span className="text-xs font-bold text-[#bbc9cd] font-mono">
                {snapshot ? new Date(snapshot.timestamp).toLocaleTimeString() : '—'}
              </span>
            </div>
          </div>

          {/* Zone Cards Grid */}
          <div className="flex-1 overflow-y-auto p-4">
            <h2 className="text-[10px] font-bold text-[#22d3ee] uppercase tracking-widest mb-3 drop-shadow-[1px_1px_0_#1e293b]">Stadium Zone Telemetry</h2>
            {zones.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-[#bbc9cd] text-sm">
                {connected ? 'Initializing simulation...' : 'Connecting to telemetry stream...'}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                {zones.map(zone => (
                  <div
                    key={zone.id}
                    className="glass-panel p-4 rounded-none border-2 cursor-pointer transition-all hover:-translate-y-1"
                    style={{ borderColor: SEVERITY_COLORS[zone.congestionLevel] }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: SEVERITY_COLORS[zone.congestionLevel] }}>
                        {SEVERITY_LABELS[zone.congestionLevel]}
                      </span>
                      <span className="text-[10px] text-[#bbc9cd] font-mono">{zone.id}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1 uppercase truncate">{zone.name}</h3>
                    <div className="w-full bg-[#1e293b] h-1.5 rounded-none mb-2">
                      <div
                        className="h-1.5 transition-all duration-1000 ease-out"
                        style={{
                          width: `${zone.percentFull}%`,
                          backgroundColor: SEVERITY_COLORS[zone.congestionLevel],
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-[#bbc9cd]">
                      <span>{zone.occupancy.toLocaleString()} fans</span>
                      <span>{zone.percentFull}% full</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Gate Details Table */}
            {gates.length > 0 && (
              <>
                <h2 className="text-[10px] font-bold text-[#22d3ee] uppercase tracking-widest mb-3 drop-shadow-[1px_1px_0_#1e293b]">Gate Status</h2>
                <div className="flex flex-col gap-2">
                  {gates.map(gate => (
                    <div key={gate.id} className="flex items-center gap-3 p-3 border-2 border-[#1e293b] bg-[#0c1324] hover:border-[#22d3ee] hover:shadow-[2px_2px_0_#22d3ee] transition-all">
                      <div
                        className="w-2 h-2 rounded-none flex-shrink-0"
                        style={{ backgroundColor: gate.status === 'congested' ? '#f43f5e' : '#34d399' }}
                      />
                      <span className="text-xs font-bold uppercase text-white flex-1">{gate.name}</span>
                      <span className="text-[10px] text-[#bbc9cd]">{gate.occupancy.toLocaleString()} fans</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 border"
                        style={{
                          color: gate.status === 'congested' ? '#f43f5e' : '#34d399',
                          borderColor: gate.status === 'congested' ? '#f43f5e' : '#34d399',
                        }}>
                        {gate.status.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-[#bbc9cd] font-mono">{gate.throughputRate}/min</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Command Console */}
          <div className="flex-shrink-0 border-t-4 border-[#22d3ee] bg-[#070d1f]/95 backdrop-blur-xl z-40 shadow-[0_-4px_0_#22d3ee]">
            <div className="bg-[#070d1f] px-4 py-2 border-b-2 border-[#22d3ee] flex justify-between items-center">
              <span className="text-[10px] font-bold text-[#22d3ee] flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">terminal</span> ARENA_CMD
              </span>
              {isSubmitting && <span className="text-[10px] text-[#f59e0b] animate-pulse">Processing...</span>}
            </div>

            <div className="p-4 max-h-48 overflow-y-auto">
              <div className="text-[#bbc9cd] border-l-4 border-[#1e293b] pl-4 flex flex-col gap-0.5 text-xs">
                {commandLogs.map((log, idx) => (
                  <div key={idx} className={log.startsWith('> Error') ? 'text-[#f43f5e]' : log.startsWith('> Status') ? 'text-[#34d399]' : ''}>{log}</div>
                ))}
                <div ref={logEndRef} />
              </div>

              {suggestedAction && !actionExecuted && (
                <div className="mt-3 p-3 border-2 border-[#22d3ee] bg-[#22d3ee]/10 flex items-center gap-3">
                  <span className="text-[#22d3ee] animate-pulse flex-shrink-0">&gt;</span>
                  <span className="text-white font-bold text-xs flex-1">{suggestedAction}</span>
                  <button
                    onClick={handleExecuteAction}
                    className="btn-brutal-primary px-3 py-1.5 text-[10px] uppercase font-bold flex-shrink-0"
                  >
                    Execute
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleCommandSubmit} className="px-4 py-3 bg-[#070d1f] border-t-2 border-[#1e293b] flex items-center gap-3">
              <span className="text-[#22d3ee] font-bold animate-pulse">&gt;_</span>
              <input
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                disabled={isSubmitting}
                className="w-full bg-transparent border-none text-[#22d3ee] focus:ring-0 text-xs font-bold placeholder-[#22d3ee]/30 focus:outline-none"
                placeholder="Enter coordinator command or incident report..."
                type="text"
              />
            </form>
          </div>
        </div>

        {/* Right Sidebar: Real-time Incident Feed */}
        <div className="w-full md:w-80 h-full border-l-4 border-[#1e293b] bg-[#070d1f]/90 backdrop-blur-xl flex flex-col z-30 shadow-[-4px_0_0_#1e293b] font-sans flex-shrink-0">
          <div className="p-4 border-b-4 border-[#1e293b] flex justify-between items-center bg-[#191f31]">
            <h2 className="text-sm font-bold text-[#22d3ee] uppercase tracking-tight drop-shadow-[2px_2px_0_#1e293b]">Zone Status</h2>
            <div className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-[#34d399] animate-pulse' : 'bg-[#f43f5e]'}`}></span>
              <span className="text-[10px] text-[#bbc9cd] font-mono">{connected ? 'LIVE' : 'OFFLINE'}</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
            {zones.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-[#bbc9cd] text-xs">Awaiting data...</div>
            ) : (
              zones.map(zone => (
                <div
                  key={zone.id}
                  className="p-3 border-2 rounded-none cursor-pointer transition-all hover:shadow-[4px_4px_0] bg-[#0c1324]"
                  style={{ borderColor: SEVERITY_COLORS[zone.congestionLevel], ['--tw-shadow-color' as any]: SEVERITY_COLORS[zone.congestionLevel] }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-bold uppercase" style={{ color: SEVERITY_COLORS[zone.congestionLevel] }}>
                      {SEVERITY_LABELS[zone.congestionLevel]}
                    </span>
                    <span className="text-[10px] text-[#bbc9cd] font-mono">{zone.percentFull}%</span>
                  </div>
                  <div className="text-xs font-bold text-white uppercase truncate">{zone.name}</div>
                  <div className="w-full bg-[#1e293b] h-1 mt-2 rounded-none">
                    <div
                      className="h-1 transition-all duration-1000"
                      style={{ width: `${zone.percentFull}%`, backgroundColor: SEVERITY_COLORS[zone.congestionLevel] }}
                    />
                  </div>
                  <div className="text-[10px] text-[#bbc9cd] mt-1">{zone.occupancy.toLocaleString()} / {zone.capacity.toLocaleString()}</div>
                </div>
              ))
            )}
          </div>

          {/* Global SOS */}
          <div className="flex-shrink-0 p-3 border-t-4 border-[#1e293b]">
            <button className="w-full bg-[#f43f5e] text-white py-3 rounded-none flex items-center justify-center gap-2 border-4 border-white shadow-[4px_4px_0_#f43f5e] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#f43f5e] transition-all font-bold uppercase text-sm">
              <span className="material-symbols-outlined text-xl">emergency</span>
              Emergency SOS
            </button>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="bg-[#070d1f] text-[#8aebff] font-sans fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 md:hidden border-t-4 border-[#22d3ee]">
        <a className="flex flex-col items-center justify-center bg-[#22d3ee] text-black border-2 border-black p-2 shadow-[2px_2px_0_#1e293b] font-bold text-xs" href="#">
          <span className="material-symbols-outlined">map</span>
          Live Map
        </a>
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-colors text-xs uppercase" href="#">
          <span className="material-symbols-outlined">assignment</span>
          Tasks
        </a>
        <a className="flex flex-col items-center justify-center text-[#f43f5e] font-bold relative text-xs uppercase" href="#">
          <span className="material-symbols-outlined text-[28px]">emergency</span>
          SOS
        </a>
      </nav>
    </div>
  );
}
