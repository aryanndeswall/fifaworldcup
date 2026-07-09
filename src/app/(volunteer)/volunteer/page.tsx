'use client';

import React, { useState } from 'react';

export default function VolunteerClient() {
  const [isOnline, setIsOnline] = useState(false);
  const [taskAccepted, setTaskAccepted] = useState(false);
  const [checklist, setChecklist] = useState({
    gateStatus: false,
    deployBarriers: false
  });

  const handleToggleOnline = () => {
    setIsOnline((prev) => !prev);
  };

  const handleAcceptDispatch = () => {
    setTaskAccepted(true);
  };

  const handleChecklistToggle = (item: 'gateStatus' | 'deployBarriers') => {
    setChecklist((prev) => ({
      ...prev,
      [item]: !prev[item]
    }));
  };

  const handleCompleteTask = () => {
    alert('Task completed successfully!');
    setTaskAccepted(false);
    setChecklist({ gateStatus: false, deployBarriers: false });
  };

  return (
    <div className="bg-transparent text-[#dce1fb] font-mono min-h-screen antialiased pb-[100px] md:pb-8 flex flex-col relative select-none">
      {/* TopAppBar */}
      <header className="bg-[#151b2d] border-b-4 border-[#22d3ee] fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-8 h-16 font-sans">
        <div className="text-xl font-black text-[#22d3ee] uppercase tracking-tighter drop-shadow-[0_0_8px_rgba(0,243,255,0.5)]">ArenaOS</div>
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
          <div className="bg-[#191f31] border-2 border-[#1e293b] p-4 flex items-center justify-between shadow-[4px_4px_0_#1e293b]">
            <div className="flex items-center gap-4">
              <div className={`p-2 border-2 ${isOnline ? 'bg-[#34d399]/10 border-[#34d399] text-[#34d399]' : 'bg-[#0c1324] border-[#1e293b] text-[#bbc9cd]'}`}>
                <span className={`material-symbols-outlined ${isOnline ? 'animate-pulse' : ''}`} style={{ fontSize: '20px' }}>
                  radio
                </span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Shift Network Status</h4>
                <p className="text-[10px] text-[#bbc9cd] uppercase font-mono mt-1">
                  {isOnline ? 'Active on mesh coordinate channel' : 'Shift logged offline'}
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleOnline}
              className={`w-12 h-6 border-2 flex items-center p-0.5 cursor-pointer transition-colors ${isOnline ? 'bg-[#34d399] border-[#34d399]' : 'bg-[#0c1324] border-[#1e293b]'}`}
            >
              <div className={`w-4 h-4 bg-white border border-black transition-transform ${isOnline ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>
        </section>

        {/* Active Dispatch Card */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold text-[#22d3ee] uppercase tracking-widest pl-1 border-b-2 border-[#22d3ee] pb-2">Active Task</h4>
          <div className="bg-[#070d1f] border-4 border-[#22d3ee] p-5 flex flex-col gap-4 shadow-[6px_6px_0_#00f3ff] relative">
            <div className="flex justify-between items-start">
              <span className="bg-[#f43f5e] text-white border-2 border-white px-2 py-0.5 text-[10px] uppercase font-bold shadow-[2px_2px_0_#1e293b]">Critical</span>
              <span className="text-[10px] text-[#bbc9cd] font-mono">Sec-4 • Gate A</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-tight">Queue Overflow Check</h3>
              <p className="text-xs text-[#bbc9cd] mt-2 font-mono leading-relaxed">
                Check gate scanner status. Deploy queue barrier tapes and redirect incoming spectators to alternate Gate C.
              </p>
            </div>

            {/* Checklist */}
            <div className="flex flex-col gap-3 border-t-2 border-dashed border-[#1e293b] pt-4 font-mono">
              <span className="text-[10px] text-[#bbc9cd] uppercase tracking-wider font-sans font-bold">Assigned Checklist:</span>
              
              <label className="flex items-center gap-4 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input
                    checked={checklist.gateStatus}
                    onChange={() => handleChecklistToggle('gateStatus')}
                    className="peer sr-only"
                    type="checkbox"
                    disabled={!taskAccepted}
                  />
                  <div className={`w-8 h-8 border-2 border-[#22d3ee] bg-[#0c1324] transition-colors flex items-center justify-center ${checklist.gateStatus ? 'bg-[#22d3ee]' : ''}`}>
                    {checklist.gateStatus && <span className="material-symbols-outlined text-[#070d1f] text-xl font-bold">check</span>}
                  </div>
                </div>
                <span className={`text-xs uppercase tracking-widest ${checklist.gateStatus ? 'line-through text-[#bbc9cd]' : 'text-[#dce1fb] group-hover:text-[#22d3ee]'} transition-colors`}>
                  Check gate status
                </span>
              </label>

              <label className="flex items-center gap-4 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input
                    checked={checklist.deployBarriers}
                    onChange={() => handleChecklistToggle('deployBarriers')}
                    className="peer sr-only"
                    type="checkbox"
                    disabled={!taskAccepted}
                  />
                  <div className={`w-8 h-8 border-2 border-[#22d3ee] bg-[#0c1324] transition-colors flex items-center justify-center ${checklist.deployBarriers ? 'bg-[#22d3ee]' : ''}`}>
                    {checklist.deployBarriers && <span className="material-symbols-outlined text-[#070d1f] text-xl font-bold">check</span>}
                  </div>
                </div>
                <span className={`text-xs uppercase tracking-widest ${checklist.deployBarriers ? 'line-through text-[#bbc9cd]' : 'text-[#dce1fb] group-hover:text-[#22d3ee]'} transition-colors`}>
                  Deploy barriers
                </span>
              </label>
            </div>

            {/* Accept / Complete Buttons */}
            {!taskAccepted ? (
              <button
                onClick={handleAcceptDispatch}
                disabled={!isOnline}
                className="w-full mt-2 bg-transparent text-[#22d3ee] py-4 px-4 border-4 border-[#22d3ee] disabled:border-[#1e293b] disabled:text-[#bbc9cd] hover:bg-[#22d3ee] hover:text-[#070d1f] transition-all uppercase tracking-widest flex items-center justify-center gap-3 text-xs font-bold shadow-[0_0_15px_rgba(0,243,255,0.1)_inset]"
              >
                <span className="material-symbols-outlined">check_circle</span>
                ACCEPT DISPATCH
              </button>
            ) : (
              <button
                onClick={handleCompleteTask}
                disabled={!(checklist.gateStatus && checklist.deployBarriers)}
                className="w-full mt-2 bg-[#34d399] text-[#070d1f] py-4 px-4 border-4 border-[#34d399] disabled:bg-transparent disabled:text-[#bbc9cd] disabled:border-[#1e293b] hover:bg-transparent hover:text-[#34d399] transition-all uppercase tracking-widest flex items-center justify-center gap-3 text-xs font-bold"
              >
                <span className="material-symbols-outlined">task_alt</span>
                COMPLETE TASK
              </button>
            )}
          </div>
        </section>

        {/* Nearby Responders */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold text-[#22d3ee] uppercase tracking-widest pl-1 border-b-2 border-[#22d3ee] pb-2">Nearby Units</h4>
          <div className="bg-[#0c1324] border-2 border-[#22d3ee] divide-y-2 divide-[#22d3ee] font-mono">
            <div className="flex justify-between items-center p-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#00a572] text-[#00311f] flex items-center justify-center border-2 border-[#00a572]">
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>medical_services</span>
                </div>
                <span className="text-xs uppercase tracking-widest text-[#dce1fb]">Medic Team 4</span>
              </div>
              <span className="text-[10px] font-bold text-[#22d3ee] uppercase">80m</span>
            </div>
            <div className="flex justify-between items-center p-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#2e3447] text-[#dce1fb] flex items-center justify-center border-2 border-[#bbc9cd]">
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>security</span>
                </div>
                <span className="text-xs uppercase tracking-widest text-[#dce1fb]">Patrol Unit Bravo</span>
              </div>
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase">120m</span>
            </div>
          </div>
        </section>

        {/* Radio Sync Log */}
        <section className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold text-[#34d399] uppercase tracking-widest pl-1 border-b-2 border-[#34d399] pb-2">Radio Sync Log</h4>
          <div className="bg-black border-2 border-[#34d399] p-4 font-mono text-[10px] flex flex-col gap-3 overflow-y-auto max-h-40 shadow-[0_0_10px_rgba(52,211,153,0.1)_inset]">
            <div className="flex gap-3 items-start">
              <span className="text-[#34d399]/50 shrink-0">[14:22:01]</span>
              <span className="text-[#34d399] font-bold shrink-0">CMD:</span>
              <span className="text-[#34d399]/90 uppercase tracking-wide">All units be advised, congestion at Gate A increasing.</span>
            </div>
            <div className="flex gap-3 items-start">
              <span className="text-[#34d399]/50 shrink-0">[14:22:15]</span>
              <span className="text-[#22d3ee] font-bold shrink-0">U-Bravo:</span>
              <span className="text-[#34d399]/90 uppercase tracking-wide">Copy CMD, moving to intercept.</span>
            </div>
            <div className="flex gap-3 items-start">
              <span className="text-[#34d399]/50 shrink-0">[14:23:40]</span>
              <span className="text-[#f43f5e] font-bold shrink-0">SYS:</span>
              <span className="text-[#34d399]/70 uppercase tracking-wide">Automated dispatch sent to Sec-4.</span>
            </div>
            <div className="flex gap-2 items-center mt-2 opacity-70">
              <div className="w-2 h-4 bg-[#34d399] animate-pulse"></div>
            </div>
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 md:hidden bg-[#0c1324] border-t-4 border-[#22d3ee] shadow-[0_-4px_0_0_#00f3ff] font-sans">
        <a href="/overview" className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase font-bold p-2">
          <span className="material-symbols-outlined mb-1">map</span>
          MAP
        </a>
        <a href="#" className="flex flex-col items-center justify-center bg-[#22d3ee] text-[#070d1f] py-2 px-6 active:scale-95 transition-transform border-2 border-black shadow-[2px_2px_0_#22d3ee] text-[10px] uppercase font-bold">
          <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
          TASKS
        </a>
        <a href="/fan" className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase font-bold p-2">
          <span className="material-symbols-outlined mb-1">emergency</span>
          SOS
        </a>
        <a href="/" className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase font-bold p-2">
          <span className="material-symbols-outlined mb-1">person</span>
          USER
        </a>
      </nav>
    </div>
  );
}
