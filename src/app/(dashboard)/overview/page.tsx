'use client';

import React, { useState } from 'react';

export default function OperationsCommandCenter() {
  const [command, setCommand] = useState('');
  const [commandLogs, setCommandLogs] = useState<string[]>([
    'Evaluating Gate C telemetry...',
    'AI Reasoning: Flow rate < 0.5m/s. Density > 4ppl/sqm. Crush risk critical.',
    'Resolution generated.'
  ]);
  const [suggestedRedirect, setSuggestedRedirect] = useState(
    'Identified crowd congestion at Gate C. Suggest redirecting influx to Gate D.'
  );
  const [redirectExecuted, setRedirectExecuted] = useState(false);

  const handleExecuteRedirect = () => {
    setRedirectExecuted(true);
    setCommandLogs((prev) => [
      ...prev,
      '> Executing Redirect command...',
      '> Event Broadcast: Gate C rerouted to Gate D.',
      '> Signage updated: "Gate C Congested. Use Gate D."',
      '> Status: Success.'
    ]);
    setSuggestedRedirect('Redirect successfully executed. Flow status re-evaluating.');
  };

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim()) return;

    const newCmd = command;
    setCommand('');
    setCommandLogs((prev) => [
      ...prev,
      `> User Command: "${newCmd}"`,
      '> Processing query in ArenaOS AI Engine...',
      '> Dispatching request to Gemini API...'
    ]);

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiBase}/api/v1/ai/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: newCmd })
      });

      if (!res.ok) {
        throw new Error('API server returned an error.');
      }

      const data = await res.json();
      setCommandLogs((prev) => [
        ...prev,
        ...data.reasoning.map((r: string) => `> ${r}`),
        `> Execution Status: ${data.success ? 'Success' : 'Failed'}`
      ]);
      if (data.suggested_broadcast) {
        setSuggestedRedirect(data.suggested_broadcast);
      }
    } catch (err: any) {
      setCommandLogs((prev) => [
        ...prev,
        `> Error: ${err.message || 'Connection failed.'}`
      ]);
    }
  };

  return (
    <div className="h-screen w-full flex bg-transparent text-[#dce1fb] overflow-hidden font-mono select-none">
      {/* SideNavBar */}
      <nav className="bg-[#070d1f] text-[#8aebff] font-sans docked fixed left-0 top-0 h-full w-64 border-r-4 border-[#1e293b] hidden md:flex flex-col p-4 z-50 shadow-[4px_0_0_#1e293b]">
        <div className="mb-8 flex flex-col gap-2">
          <h1 className="text-3xl font-black text-[#22d3ee] drop-shadow-[2px_2px_0px_#1e293b] tracking-tighter">ArenaOS</h1>
          <div className="flex items-center gap-2 mt-4 p-2 border-2 border-[#1e293b] bg-[#191f31]">
            <img
              alt="Admin Avatar"
              className="w-8 h-8 rounded-none border-2 border-[#22d3ee] object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAvAcxDC3jTpSkuE9wiJoEvct_VdX4jAOBTHcwXjVBFOWbQdf9MRcaigAMwzJ3pvarEXCHXGG2OJn-jyuSEnX8dHYIG-p0ML1d6f0zOdNFwTl-b2Cmh-JNEyxy1jYGa7L5A0SSmem8CWF8I6rKK-z4-ctAcGNh18v3ocEDlKDogznsJXzN8sqlYF869avYunOLa0jvkS-PHvyAHUe12Ah2Io52WywDjfEew16XGRoxFVy5dwrmCARU-NwgGLvQNpY7T1GreA5CcdFUh"
            />
            <div className="flex flex-col">
              <span className="text-[#dce1fb] text-xs font-semibold">Sector 7 Admin</span>
              <span className="text-[#bbc9cd] text-[10px] uppercase font-bold tracking-widest text-[#34d399] flex items-center gap-1">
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
              <span className="ml-auto bg-[#f43f5e] text-white px-2 py-0.5 border-2 border-[#f43f5e] rounded-none text-[10px] font-bold shadow-[2px_2px_0_#1e293b]">3</span>
            </a>
          </li>
          <li>
            <a className="text-[#dce1fb] border-2 border-transparent hover:border-[#22d3ee] hover:bg-[#2e3447]/30 transition-all flex items-center gap-3 p-3" href="/volunteer">
              <span className="material-symbols-outlined">group</span>
              Roster
            </a>
          </li>
          <li>
            <a className="text-[#dce1fb] border-2 border-transparent hover:border-[#22d3ee] hover:bg-[#2e3447]/30 transition-all flex items-center gap-3 p-3" href="/infrastructure">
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
          <button className="w-full btn-brutal border-2 border-[#22d3ee] text-[#22d3ee] hover:bg-[#22d3ee] hover:text-black transition-colors p-3 uppercase font-bold flex items-center justify-center gap-2">
            Generate Report
          </button>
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

      {/* Main Content Area */}
      <main className="flex-1 ml-0 md:ml-64 h-full relative map-bg flex flex-col md:flex-row overflow-hidden">
        {/* Central Map Canvas (Fluid) */}
        <div className="flex-1 relative w-full h-full p-6">
          {/* Placeholder Map Visual */}
          <div className="absolute inset-0 z-0 flex items-center justify-center opacity-30 pointer-events-none">
            <div
              className="w-full h-full bg-cover bg-center object-cover mix-blend-screen"
              style={{
                backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuA0x11RDSEtU2l-LijH1pU4n47TsJUbCTepuNiuUp_6Xe_ehNI7YfC3y69qhNB8243s5lLQ9B7X6kDCtnXvbJBAl0P0fHBgDszkijMq1LvtLkRDY1H3XgChUy7IZ96RxK7j25xbiVcthMCAe0PruE7ChWW3ll1sBq-yokQ4gOiChd8EkM-l0lEwvkYCPVUeNWn47aL-eGGIFpLD-Ggh6_kri-4fzrc85XbV6r8G9C6uKC0oIU25KI1_4VlByuvD5hAzwFmGqygCJTH0')"
              }}
            ></div>
          </div>

          {/* Map Overlays / HUD */}
          <div className="absolute top-8 left-8 z-10 flex gap-4 font-sans">
            <div className="glass-panel p-3 flex flex-col gap-1 rounded-none">
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider">Global Crowd Density</span>
              <span className="text-xl font-bold text-[#f59e0b] drop-shadow-[2px_2px_0_#1e293b]">84% CAPACITY</span>
            </div>
            <div className="glass-panel p-3 flex flex-col gap-1 rounded-none">
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider">Active Units</span>
              <span className="text-xl font-bold text-[#34d399] drop-shadow-[2px_2px_0_#1e293b]">142 ONLINE</span>
            </div>
          </div>

          {/* Incident Pins (Absolute Positioned on "Map") */}
          <div className="absolute top-1/3 left-1/2 z-20 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="w-4 h-4 bg-[#f43f5e] rounded-none animate-ping absolute opacity-75"></div>
            <div className="w-4 h-4 bg-[#f43f5e] rounded-none relative border-2 border-white shadow-[0_0_15px_#f43f5e]"></div>
            <div className="glass-panel mt-3 p-2 border-[#f43f5e] rounded-none shadow-[4px_4px_0_#f43f5e]">
              <span className="text-[10px] font-bold text-[#f43f5e] uppercase">Gate C Congestion</span>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Incident Feed & Roster (Fixed Grid) */}
        <div className="w-full md:w-96 h-full border-l-4 border-[#1e293b] bg-[#070d1f]/90 backdrop-blur-xl flex flex-col z-30 shadow-[-4px_0_0_#1e293b] font-sans">
          {/* Incidents Header */}
          <div className="p-4 border-b-4 border-[#1e293b] flex justify-between items-center bg-[#191f31]">
            <h2 className="text-lg font-bold text-[#22d3ee] uppercase tracking-tight drop-shadow-[2px_2px_0_#1e293b]">Incidents</h2>
            <button className="text-[#bbc9cd] hover:text-[#22d3ee] transition-colors btn-brutal p-1 bg-[#0c1324] border-[#1e293b] flex items-center">
              <span className="material-symbols-outlined">filter_list</span>
            </button>
          </div>

          {/* Incident Feed List */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
            {/* Incident Card: Critical */}
            <div className="glass-panel p-4 border-4 border-[#f43f5e] rounded-none cursor-pointer">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-[#f43f5e] text-white px-2 py-1 text-[10px] uppercase border-2 border-white shadow-[2px_2px_0_#1e293b] font-bold">Critical</span>
                <span className="text-xs text-[#bbc9cd] font-mono">14:02:44Z</span>
              </div>
              <h3 className="text-sm font-bold text-white mb-2 uppercase drop-shadow-[1px_1px_0_#1e293b]">Severe Crowd Crush Risk</h3>
              <p className="text-xs text-[#bbc9cd] mb-4 border-l-2 border-[#1e293b] pl-2 font-mono">Gate C density exceeding safety thresholds. Flow rate stalled.</p>
              <div className="flex gap-3">
                <button className="btn-brutal-primary px-3 py-2 text-[10px] uppercase font-bold">Dispatch Team</button>
                <button className="btn-brutal bg-[#0c1324] text-white px-3 py-2 text-[10px] uppercase hover:text-[#22d3ee] hover:border-[#22d3ee]">Details</button>
              </div>
            </div>

            {/* Incident Card: High */}
            <div className="glass-panel p-4 border-4 border-[#f59e0b] rounded-none cursor-pointer">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-[#f59e0b] text-black px-2 py-1 text-[10px] uppercase border-2 border-white shadow-[2px_2px_0_#1e293b] font-bold">High</span>
                <span className="text-xs text-[#bbc9cd] font-mono">13:45:10Z</span>
              </div>
              <h3 className="text-sm font-bold text-white mb-2 uppercase">Medical Emergency</h3>
              <p className="text-xs text-[#bbc9cd] mb-4 border-l-2 border-[#1e293b] pl-2 font-mono">Section 114, Row J. Heat exhaustion reported.</p>
              <div className="flex gap-2">
                <span className="text-[10px] text-[#34d399] border-2 border-[#34d399] px-3 py-1 bg-[#34d399]/10 shadow-[2px_2px_0_#1e293b] font-bold">Medic En Route</span>
              </div>
            </div>

            {/* Incident Card: Normal */}
            <div className="glass-panel p-4 border-4 border-[#34d399] rounded-none cursor-pointer">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-[#34d399] text-black px-2 py-1 text-[10px] uppercase border-2 border-white shadow-[2px_2px_0_#1e293b] font-bold">Normal</span>
                <span className="text-xs text-[#bbc9cd] font-mono">13:10:05Z</span>
              </div>
              <h3 className="text-sm font-bold text-white mb-2 uppercase">Spill on Concourse</h3>
              <p className="text-xs text-[#bbc9cd] border-l-2 border-[#1e293b] pl-2 font-mono">Level 2, North Wing.</p>
            </div>
          </div>

          {/* Roster Mini-View */}
          <div className="h-1/3 border-t-4 border-[#1e293b] flex flex-col bg-[#151b2d]">
            <div className="p-3 border-b-4 border-[#1e293b] bg-[#191f31]">
              <h3 className="text-[10px] font-bold text-[#22d3ee] uppercase tracking-widest drop-shadow-[1px_1px_0_#1e293b]">Active Units (Sector 7)</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 font-mono">
              <div className="flex items-center justify-between p-2 border-2 border-[#1e293b] hover:border-[#22d3ee] hover:shadow-[2px_2px_0_#00f3ff] bg-[#0c1324] transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-none bg-[#34d399] border border-white"></div>
                  <span className="text-xs text-white font-bold uppercase">Unit Alpha-1</span>
                </div>
                <span className="text-[10px] text-[#22d3ee] bg-[#22d3ee]/10 px-2 py-1 border border-[#22d3ee]">Gate C</span>
              </div>
              <div className="flex items-center justify-between p-2 border-2 border-[#1e293b] hover:border-[#22d3ee] hover:shadow-[2px_2px_0_#00f3ff] bg-[#0c1324] transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-none bg-[#34d399] border border-white"></div>
                  <span className="text-xs text-white font-bold uppercase">Unit Bravo-4</span>
                </div>
                <span className="text-[10px] text-[#22d3ee] bg-[#22d3ee]/10 px-2 py-1 border border-[#22d3ee]">Sec 114</span>
              </div>
              <div className="flex items-center justify-between p-2 border-2 border-[#1e293b] bg-[#0c1324] opacity-50 grayscale">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-none bg-[#1e293b] border border-[#2e3447]"></div>
                  <span className="text-xs text-[#bbc9cd] uppercase">Unit Delta-9</span>
                </div>
                <span className="text-[10px] text-[#bbc9cd] bg-[#2e3447] px-2 py-1 border border-[#1e293b]">Offline</span>
              </div>
            </div>
          </div>
        </div>

        {/* Command Console Overlay */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-full max-w-2xl z-40 glass-panel-active rounded-none shadow-[8px_8px_0_#00f3ff] flex flex-col font-mono">
          <div className="bg-[#070d1f] p-3 border-b-4 border-[#22d3ee] flex justify-between items-center">
            <span className="text-[10px] font-bold text-[#22d3ee] flex items-center gap-2 drop-shadow-[1px_1px_0_#1e293b]">
              <span className="material-symbols-outlined text-[16px]">terminal</span> SYSTEM_CMD
            </span>
            <span className="text-[10px] text-[#bbc9cd] border-2 border-[#1e293b] px-2 py-0.5 bg-[#0c1324]">CMD+K</span>
          </div>
          <div className="p-6 flex flex-col gap-3 text-xs">
            <div className="text-[#bbc9cd] border-l-4 border-[#1e293b] pl-4">
              {commandLogs.map((log, idx) => (
                <div key={idx}>{log}</div>
              ))}
            </div>
            <div className="text-white font-bold flex items-center gap-3 mt-2 bg-[#22d3ee]/10 p-3 border-2 border-[#22d3ee]">
              <span className="text-[#22d3ee] animate-pulse">&gt;</span> {suggestedRedirect}
            </div>
            {!redirectExecuted && (
              <div className="mt-4 flex gap-4">
                <button
                  onClick={handleExecuteRedirect}
                  className="btn-brutal-primary px-4 py-2 text-[10px] uppercase font-bold"
                >
                  Execute Redirect
                </button>
                <button className="btn-brutal bg-[#0c1324] text-[#22d3ee] px-4 py-2 text-[10px] uppercase font-bold hover:bg-[#2e3447]">
                  Dismiss
                </button>
              </div>
            )}
          </div>
          {/* Input simulation */}
          <form onSubmit={handleCommandSubmit} className="p-4 bg-[#070d1f] border-t-4 border-[#1e293b] flex items-center gap-3">
            <span className="text-[#22d3ee] font-bold animate-pulse">&gt;_</span>
            <input
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              className="w-full bg-transparent border-none text-[#22d3ee] focus:ring-0 text-xs font-bold placeholder-[#22d3ee]/30 focus:outline-none"
              placeholder="Enter command or query..."
              type="text"
            />
          </form>
        </div>

        {/* Global SOS Button (Bottom Right) */}
        <button className="absolute bottom-8 right-8 z-50 bg-[#f43f5e] text-white w-16 h-16 rounded-none flex items-center justify-center border-4 border-white shadow-[6px_6px_0_#f43f5e] hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0_#f43f5e] transition-all group">
          <span className="material-symbols-outlined text-[32px] font-bold group-hover:animate-pulse">emergency</span>
        </button>
      </main>

      {/* BottomNavBar (Mobile Only) */}
      <nav className="bg-[#070d1f] text-[#8aebff] font-sans docked full-width border-t-4 border-[#22d3ee] shadow-[0_-4px_0_#1e293b] fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 md:hidden">
        <a className="flex flex-col items-center justify-center bg-[#22d3ee] text-black border-2 border-black p-2 shadow-[2px_2px_0_#1e293b] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all font-bold text-xs" href="#">
          <span className="material-symbols-outlined">map</span>
          Live Map
        </a>
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-colors text-xs uppercase" href="/volunteer">
          <span className="material-symbols-outlined">assignment</span>
          Tasks
        </a>
        <a className="flex flex-col items-center justify-center text-[#f43f5e] font-bold relative text-xs uppercase" href="#">
          <span className="material-symbols-outlined text-[28px] drop-shadow-[2px_2px_0_#1e293b]">emergency</span>
          SOS
          <span className="absolute top-0 right-1 w-3 h-3 bg-[#f43f5e] border border-white rounded-none animate-ping"></span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-colors text-xs uppercase" href="/">
          <span className="material-symbols-outlined">person</span>
          Profile
        </a>
      </nav>
    </div>
  );
}
