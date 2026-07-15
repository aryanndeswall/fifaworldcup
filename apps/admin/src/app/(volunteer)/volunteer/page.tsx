'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useVolunteerStore } from '@/stores/useVolunteerStore';

const CHECKLISTS: Record<string, string[]> = {
  medical: [
    'Retrieve responder kit (AED/First Aid)',
    'Locate casualty in designated zone',
    'Perform primary check (Airway/Circulation)',
    'Stabilize patient & await ambulance handoff'
  ],
  security: [
    'Establish perimeter & isolate incident zone',
    'De-escalate physical or verbal conflict',
    'Request backup if situation is critical',
    'Escort disruptive fans to closest exit'
  ],
  crowd: [
    'Deploy yellow barrier tape at gate queue lanes',
    'Activate megaphone alerts for spectator direction',
    'Redirect incoming spectators to alternate Gate C',
    'Confirm ingress flow normalization'
  ],
  infrastructure: [
    'Check power supply of gate terminal nodes',
    'Reboot turnstile node server & network switch',
    'Perform latency loopback ping verification',
    'Confirm sensor data transmission in syslogs'
  ]
};

export default function VolunteerClient() {
  const [isOnline, setIsOnline] = useState(false);
  const [acceptedIncidentId, setAcceptedIncidentId] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [isResolving, setIsResolving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const { role, setRole } = useVolunteerStore();
  const { snapshot, connected, error, reconnectLogs } = useTelemetry(isOnline);

  const [logs, setLogs] = useState<Array<{ time: string; type: 'SYS' | 'CMD' | 'VOL' | 'ERR'; message: string }>>([
    { time: '14:22:01', type: 'CMD', message: 'All units be advised, congestion at Gate A increasing.' },
    { time: '14:23:40', type: 'SYS', message: 'Automated dispatch system online.' }
  ]);

  const logEndRef = useRef<HTMLDivElement | null>(null);

  const addLog = (type: 'SYS' | 'CMD' | 'VOL' | 'ERR', message: string) => {
    const time = new Date().toTimeString().split(' ')[0];
    setLogs((prev) => [...prev, { time, type, message }]);
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Handle Online/Offline logging
  const handleToggleOnline = () => {
    setIsOnline((prev) => {
      const next = !prev;
      if (next) {
        addLog('VOL', 'SHIFT STATUS: GO ONLINE');
      } else {
        addLog('VOL', 'SHIFT STATUS: GO OFFLINE');
        setAcceptedIncidentId(null);
        setCheckedItems({});
      }
      return next;
    });
  };

  // Log role changes
  const handleRoleChange = (newRole: typeof role) => {
    setRole(newRole);
    addLog('VOL', `ROLE CHANGED TO ${newRole.toUpperCase()}`);
    setAcceptedIncidentId(null);
    setCheckedItems({});
  };

  // Sync backoff reconnect logs to screen
  useEffect(() => {
    if (reconnectLogs.length > 0) {
      const latest = reconnectLogs[reconnectLogs.length - 1];
      addLog('ERR', latest);
    }
  }, [reconnectLogs]);

  // Sync connection status change logs
  const prevConnectedRef = useRef(connected);
  useEffect(() => {
    if (isOnline) {
      if (connected && !prevConnectedRef.current) {
        addLog('SYS', 'Mesh connection established.');
      } else if (!connected && prevConnectedRef.current) {
        addLog('ERR', 'Mesh connection lost.');
      }
    } else {
      if (prevConnectedRef.current) {
        addLog('SYS', 'Mesh connection terminated.');
      }
    }
    prevConnectedRef.current = connected;
  }, [connected, isOnline]);

  // Filter streamed active incidents matching selected role
  const activeIncidents = snapshot?.incidents || [];
  const matchedIncidents = activeIncidents.filter((inc) => {
    if (role === 'medical') return inc.category === 'medical';
    if (role === 'security') return inc.category === 'security' || inc.category === 'crowd';
    if (role === 'ops') return inc.category === 'infrastructure';
    return true; // general staff matches all
  });

  // Pick the first matched incident as target
  const currentIncident = matchedIncidents[0] || null;

  // Track new incident arrival logs
  const prevIncidentIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (isOnline && currentIncident && currentIncident.id !== prevIncidentIdRef.current) {
      addLog('SYS', `New dispatch alert: ${currentIncident.title}`);
      prevIncidentIdRef.current = currentIncident.id;
    } else if (!currentIncident) {
      prevIncidentIdRef.current = null;
    }
  }, [currentIncident, isOnline]);

  // Auto-cancellation monitor
  useEffect(() => {
    if (acceptedIncidentId && isOnline) {
      const stillActive = activeIncidents.some((inc) => inc.id === acceptedIncidentId);
      if (!stillActive) {
        alert('Your current task was resolved or cancelled by the Command Center.');
        setAcceptedIncidentId(null);
        setCheckedItems({});
        addLog('CMD', 'Active task resolved or cancelled by command center.');
      }
    }
  }, [activeIncidents, acceptedIncidentId, isOnline]);

  const categoryChecklist = currentIncident
    ? (CHECKLISTS[currentIncident.category] || CHECKLISTS.crowd)
    : [];

  const isItemChecked = (index: number) => {
    if (!currentIncident) return false;
    return !!checkedItems[`${currentIncident.id}-${index}`];
  };

  const handleCheckboxToggle = (index: number) => {
    if (!currentIncident || !acceptedIncidentId) return;
    const key = `${currentIncident.id}-${index}`;
    setCheckedItems((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const allItemsChecked = currentIncident
    ? categoryChecklist.every((_, idx) => !!checkedItems[`${currentIncident.id}-${idx}`])
    : false;

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleAcceptDispatch = () => {
    if (!currentIncident) return;
    setAcceptedIncidentId(currentIncident.id);
    addLog('VOL', `Accepted dispatch for ${currentIncident.title}`);
  };

  const handleCompleteTask = async () => {
    if (!currentIncident) return;
    setIsResolving(true);
    addLog('VOL', `Completed dispatch for ${currentIncident.title}. Syncing...`);
    try {
      const res = await fetch('/api/incidents/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ incidentId: currentIncident.id })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Server error');
      }

      showToast('TASK SYNC SUCCESSFUL. Status reported: RESOLVED.', 'success');
      addLog('SYS', 'Task resolution synchronized successfully.');
      setAcceptedIncidentId(null);
      setCheckedItems({});
    } catch (err: any) {
      console.error('Failed to resolve task:', err);
      showToast('DISPATCH RESOLUTION FAILED. Retrying synchronization...', 'error');
      addLog('ERR', `Resolution sync failed: ${err.message || err}`);
    } finally {
      setIsResolving(false);
    }
  };

  // Determine current status state
  let statusState: 'online' | 'offline' | 'reconnecting' = 'offline';
  if (isOnline) {
    if (connected) {
      statusState = 'online';
    } else {
      statusState = 'reconnecting';
    }
  }

  // Active Task Card State Renderer
  const renderActiveTaskCard = () => {
    if (statusState === 'offline') {
      return (
        <div className="bg-[#070d1f] border-2 border-dashed border-[#1e293b] p-5 flex flex-col gap-4">
          <p className="text-xs text-[#bbc9cd] font-mono leading-relaxed">
            AWAITING VOLUNTEER LOGIN. Toggle shift status online to subscribe to telemetry dispatches.
          </p>
        </div>
      );
    }

    if (!currentIncident) {
      return (
        <div className="bg-[#070d1f] border-2 border-[#1e293b] p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#34d399] animate-pulse"></span>
            <span className="text-[10px] text-[#34d399] uppercase tracking-wider font-mono font-bold font-sans">System Status</span>
          </div>
          <p className="text-xs text-[#bbc9cd] font-mono leading-relaxed">
            STANDBY ACTIVE. Awaiting command center dispatches. Mesh connection healthy.
          </p>
        </div>
      );
    }

    const isAccepted = acceptedIncidentId === currentIncident.id;
    const severityTheme = {
      critical: 'bg-[#f43f5e] text-white',
      high: 'bg-[#ff00ff] text-white',
      medium: 'bg-[#f59e0b] text-[#070d1f]',
      low: 'bg-[#00f3ff] text-[#070d1f]'
    }[currentIncident.severity || 'low'];

    return (
      <div
        aria-live="assertive"
        className={`bg-[#070d1f] border-4 p-5 flex flex-col gap-4 transition-all duration-300 relative ${
          isAccepted
            ? 'border-[#00f3ff] shadow-[6px_6px_0_#00f3ff]'
            : 'border-[#ff00ff] shadow-[6px_6px_0_#ff00ff]'
        }`}
      >
        {isResolving && (
          <div className="absolute inset-0 bg-[#0c1324]/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-4 text-center">
            <div className="w-8 h-8 border-4 border-[#00f3ff] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-[10px] font-bold text-[#00f3ff] tracking-widest font-mono uppercase">
              SYNCHRONIZING RESOLUTION TO COORDINATOR CORE...
            </p>
          </div>
        )}

        <div className="flex justify-between items-start">
          <span className={`px-2 py-0.5 text-[10px] uppercase font-bold shadow-[2px_2px_0_#1e293b] font-sans ${severityTheme}`}>
            {currentIncident.severity || 'low'}
          </span>
          <span className="text-[10px] text-[#bbc9cd] font-mono uppercase">
            {currentIncident.zoneId || 'Stad-Core'}
          </span>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-tight font-sans">
            {currentIncident.title}
          </h3>
          {currentIncident.description && (
            <p className="text-xs text-[#bbc9cd] mt-2 font-sans leading-relaxed">
              {currentIncident.description}
            </p>
          )}
        </div>

        {/* Dynamic Checklist */}
        <div className="flex flex-col gap-3 border-t-2 border-dashed border-[#1e293b] pt-4 font-mono">
          <span className="text-[10px] text-[#bbc9cd] uppercase tracking-wider font-sans font-bold">
            Assigned Checklist:
          </span>

          {categoryChecklist.map((item, idx) => {
            const checked = isItemChecked(idx);
            return (
              <label
                key={idx}
                className={`flex items-center gap-4 cursor-pointer group min-h-[44px] px-2 active:bg-[#151b2d]/40 rounded ${
                  !isAccepted ? 'pointer-events-none opacity-50' : ''
                }`}
              >
                <div className="relative flex items-center justify-center w-11 h-11 shrink-0">
                  <input
                    checked={checked}
                    onChange={() => handleCheckboxToggle(idx)}
                    className="peer sr-only"
                    type="checkbox"
                    disabled={!isAccepted}
                    role="checkbox"
                    aria-checked={checked ? "true" : "false"}
                    aria-label={item}
                  />
                  <div
                    className={`w-8 h-8 border-2 transition-colors flex items-center justify-center ${
                      checked
                        ? 'bg-[#00f3ff] border-[#00f3ff]'
                        : 'bg-[#0c1324] border-[#22d3ee] group-hover:border-[#00f3ff]'
                    }`}
                  >
                    {checked && (
                      <span className="material-symbols-outlined text-[#0c1324] text-xl font-bold">
                        check
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={`text-xs uppercase tracking-widest transition-colors font-sans ${
                    checked
                      ? 'line-through text-[#bbc9cd] opacity-60'
                      : 'text-[#dce1fb] group-hover:text-[#00f3ff]'
                  }`}
                >
                  {item}
                </span>
              </label>
            );
          })}
        </div>

        {/* Action Button */}
        {!isAccepted ? (
          <button
            onClick={handleAcceptDispatch}
            className="w-full mt-2 bg-transparent text-[#ff00ff] py-4 px-4 border-4 border-[#ff00ff] hover:bg-[#ff00ff] hover:text-[#070d1f] transition-all uppercase tracking-widest flex items-center justify-center gap-3 text-xs font-bold font-sans shadow-[0_0_15px_rgba(255,0,255,0.1)_inset]"
          >
            <span className="material-symbols-outlined">check_circle</span>
            ACCEPT DISPATCH
          </button>
        ) : (
          <button
            onClick={handleCompleteTask}
            disabled={!allItemsChecked || isResolving}
            className="w-full mt-2 bg-[#34d399] text-[#070d1f] py-4 px-4 border-4 border-[#34d399] disabled:bg-transparent disabled:text-[#bbc9cd] disabled:border-[#1e293b] hover:bg-transparent hover:text-[#34d399] transition-all uppercase tracking-widest flex items-center justify-center gap-3 text-xs font-bold font-sans"
          >
            <span className="material-symbols-outlined">task_alt</span>
            COMPLETE TASK
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="bg-transparent text-[#dce1fb] font-mono min-h-screen antialiased pb-[100px] md:pb-8 flex flex-col relative select-none">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 p-4 border-2 shadow-lg font-sans text-xs font-bold transition-all ${
            toast.type === 'success'
              ? 'bg-[#34d399]/90 border-[#34d399] text-[#0c1324]'
              : 'bg-[#f43f5e]/90 border-[#f43f5e] text-white'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* TopAppBar */}
      <header className="bg-[#151b2d] border-b-4 border-[#22d3ee] fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-8 h-16 font-sans">
        <div className="text-xl font-black text-[#22d3ee] uppercase tracking-tighter drop-shadow-[0_0_8px_rgba(0,243,255,0.5)]">
          ArenaOS
        </div>
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-[#22d3ee] hover:bg-[#2e3447]/50 transition-colors active:scale-95 duration-100 cursor-pointer p-2 border-2 border-transparent hover:border-[#22d3ee]">
            notifications
          </span>
          <span className="material-symbols-outlined text-[#22d3ee] hover:bg-[#2e3447]/50 transition-colors active:scale-95 duration-100 cursor-pointer p-2 border-2 border-transparent hover:border-[#22d3ee]">
            settings
          </span>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="pt-24 px-4 md:px-8 mx-auto max-w-md w-full flex flex-col gap-6 flex-grow font-sans">
        {/* Connection Shift Status */}
        <section className="flex flex-col gap-3">
          <div
            aria-live="polite"
            className={`bg-[#191f31] border-2 p-4 flex items-center justify-between shadow-[4px_4px_0_#1e293b] transition-colors ${
              statusState === 'online'
                ? 'bg-[#34d399]/10 border-[#34d399] text-[#34d399]'
                : statusState === 'reconnecting'
                ? 'bg-[#f59e0b]/10 border-[#f59e0b] text-[#f59e0b]'
                : 'bg-[#0c1324] border-[#1e293b] text-[#bbc9cd]'
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`p-2 border-2 ${
                  statusState === 'online'
                    ? 'bg-[#34d399]/10 border-[#34d399] text-[#34d399]'
                    : statusState === 'reconnecting'
                    ? 'bg-[#f59e0b]/10 border-[#f59e0b] text-[#f59e0b]'
                    : 'bg-[#0c1324] border-[#1e293b] text-[#bbc9cd]'
                }`}
              >
                <span
                  className={`material-symbols-outlined ${statusState === 'online' ? 'animate-pulse' : ''}`}
                  style={{ fontSize: '20px' }}
                >
                  radio
                </span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Shift Network Status
                </h4>
                <p className="font-sans text-xs font-bold leading-4 mt-1 uppercase">
                  {statusState === 'online'
                    ? 'ACTIVE ON MESH COORDINATE CHANNEL'
                    : statusState === 'reconnecting'
                    ? 'CONNECTION INTERRUPTED. RETRYING...'
                    : 'SHIFT LOGGED OFFLINE'}
                </p>
              </div>
            </div>

            <button
              role="switch"
              aria-checked={isOnline}
              aria-label="Shift Connection Status"
              disabled={statusState === 'reconnecting'}
              onClick={handleToggleOnline}
              className={`relative w-28 h-8 border-2 cursor-pointer transition-colors font-sans text-[9px] font-bold ${
                statusState === 'online'
                  ? 'bg-[#34d399]/20 border-[#34d399] text-[#34d399]'
                  : statusState === 'reconnecting'
                  ? 'bg-transparent border-[#f59e0b] text-[#f59e0b] cursor-not-allowed'
                  : 'bg-[#0c1324] border-[#1e293b] text-[#bbc9cd]'
              }`}
            >
              {statusState === 'reconnecting' ? (
                <span className="w-full block text-center uppercase">RECONNECTING...</span>
              ) : (
                <div className="relative w-full h-full">
                  <div
                    className={`absolute top-0.5 bottom-0.5 w-[68px] bg-white border border-black flex items-center justify-center text-[#0c1324] transition-all duration-200 ${
                      isOnline ? 'translate-x-[38px]' : 'translate-x-0'
                    }`}
                  >
                    {isOnline ? 'GO OFFLINE' : 'GO ONLINE'}
                  </div>
                </div>
              )}
            </button>
          </div>
        </section>

        {/* Duty Role Selector */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold text-[#22d3ee] uppercase tracking-widest pl-1 border-b-2 border-[#22d3ee] pb-2">
            Select Duty Role
          </h4>
          <div role="radiogroup" aria-label="Select Duty Role" className="grid grid-cols-2 gap-3">
            <button
              role="radio"
              aria-checked={role === 'medical'}
              onClick={() => handleRoleChange('medical')}
              className={`flex items-center justify-center gap-2 p-3 border-2 transition-all font-sans text-xs font-semibold leading-[14px] ${
                role === 'medical'
                  ? 'bg-[#00f3ff] text-[#0c1324] border-[#00f3ff] shadow-[2px_2px_0_#0c1324] scale-[0.98]'
                  : 'bg-[#0c1324] text-[#bbc9cd] border-[#1e293b] hover:border-[#bbc9cd]'
              }`}
            >
              <span className="material-symbols-outlined text-lg">medical_services</span>
              Medical Team
            </button>

            <button
              role="radio"
              aria-checked={role === 'security'}
              onClick={() => handleRoleChange('security')}
              className={`flex items-center justify-center gap-2 p-3 border-2 transition-all font-sans text-xs font-semibold leading-[14px] ${
                role === 'security'
                  ? 'bg-[#00f3ff] text-[#0c1324] border-[#00f3ff] shadow-[2px_2px_0_#0c1324] scale-[0.98]'
                  : 'bg-[#0c1324] text-[#bbc9cd] border-[#1e293b] hover:border-[#bbc9cd]'
              }`}
            >
              <span className="material-symbols-outlined text-lg">security</span>
              Security Unit
            </button>

            <button
              role="radio"
              aria-checked={role === 'ops'}
              onClick={() => handleRoleChange('ops')}
              className={`flex items-center justify-center gap-2 p-3 border-2 transition-all font-sans text-xs font-semibold leading-[14px] ${
                role === 'ops'
                  ? 'bg-[#00f3ff] text-[#0c1324] border-[#00f3ff] shadow-[2px_2px_0_#0c1324] scale-[0.98]'
                  : 'bg-[#0c1324] text-[#bbc9cd] border-[#1e293b] hover:border-[#bbc9cd]'
              }`}
            >
              <span className="material-symbols-outlined text-lg">construction</span>
              Hardware/Ops
            </button>

            <button
              role="radio"
              aria-checked={role === 'volunteer'}
              onClick={() => handleRoleChange('volunteer')}
              className={`flex items-center justify-center gap-2 p-3 border-2 transition-all font-sans text-xs font-semibold leading-[14px] ${
                role === 'volunteer'
                  ? 'bg-[#00f3ff] text-[#0c1324] border-[#00f3ff] shadow-[2px_2px_0_#0c1324] scale-[0.98]'
                  : 'bg-[#0c1324] text-[#bbc9cd] border-[#1e293b] hover:border-[#bbc9cd]'
              }`}
            >
              <span className="material-symbols-outlined text-lg">person</span>
              General Staff
            </button>
          </div>
        </section>

        {/* Active Dispatch Card */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold text-[#22d3ee] uppercase tracking-widest pl-1 border-b-2 border-[#22d3ee] pb-2">
            Active Task
          </h4>
          {renderActiveTaskCard()}
        </section>

        {/* Nearby Responders */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold text-[#22d3ee] uppercase tracking-widest pl-1 border-b-2 border-[#22d3ee] pb-2">
            Nearby Units
          </h4>
          <div className="bg-[#0c1324] border-2 border-[#22d3ee] divide-y-2 divide-[#22d3ee] font-mono">
            <div className="flex justify-between items-center p-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#00a572] text-[#00311f] flex items-center justify-center border-2 border-[#00a572]">
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                    medical_services
                  </span>
                </div>
                <span className="text-xs uppercase tracking-widest text-[#dce1fb]">Medic Team 4</span>
              </div>
              <span className="text-[10px] font-bold text-[#22d3ee] uppercase">80m</span>
            </div>
            <div className="flex justify-between items-center p-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#2e3447] text-[#dce1fb] flex items-center justify-center border-2 border-[#bbc9cd]">
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                    security
                  </span>
                </div>
                <span className="text-xs uppercase tracking-widest text-[#dce1fb]">Patrol Unit Bravo</span>
              </div>
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase">120m</span>
            </div>
          </div>
        </section>

        {/* Radio Sync Log */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold text-[#34d399] uppercase tracking-widest pl-1 border-b-2 border-[#34d399] pb-2">
            Radio Sync Log
          </h4>
          <div className="bg-black border-2 border-[#34d399] p-4 font-mono text-[10px] flex flex-col gap-2 max-h-40 overflow-y-auto shadow-[inset_0_0_10px_rgba(52,211,153,0.1)]">
            {logs.map((log, index) => {
              let colorClass = 'text-[#34d399]';
              if (log.type === 'SYS') colorClass = 'text-[#34d399]/70';
              if (log.type === 'CMD') colorClass = 'text-[#34d399] font-bold';
              if (log.type === 'VOL') colorClass = 'text-[#00f3ff]';
              if (log.type === 'ERR') colorClass = 'text-[#f43f5e] font-bold';

              return (
                <div key={index} className="flex gap-3 items-start leading-4">
                  <span className="text-[#34d399]/50 shrink-0">[{log.time}]</span>
                  <span className={`${colorClass} shrink-0`}>{log.type}:</span>
                  <span className={`${colorClass} uppercase tracking-wide`}>{log.message}</span>
                </div>
              );
            })}
            <div className="flex gap-2 items-center mt-1 opacity-70">
              <span className="text-[#34d399] animate-pulse">█</span>
            </div>
            <div ref={logEndRef} />
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 md:hidden bg-[#0c1324] border-t-4 border-[#22d3ee] shadow-[0_-4px_0_0_#00f3ff] font-sans">
        <a
          href="/overview"
          className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase font-bold p-2"
        >
          <span className="material-symbols-outlined mb-1">map</span>
          MAP
        </a>
        <a
          href="#"
          className="flex flex-col items-center justify-center bg-[#22d3ee] text-[#070d1f] py-2 px-6 active:scale-95 transition-transform border-2 border-black shadow-[2px_2px_0_#22d3ee] text-[10px] uppercase font-bold"
        >
          <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>
            assignment
          </span>
          TASKS
        </a>
        <a
          href="/fan"
          className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase font-bold p-2"
        >
          <span className="material-symbols-outlined mb-1">emergency</span>
          SOS
        </a>
        <a
          href="/"
          className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase font-bold p-2"
        >
          <span className="material-symbols-outlined mb-1">person</span>
          USER
        </a>
      </nav>
    </div>
  );
}
