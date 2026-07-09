'use client';

import React, { useState } from 'react';

export default function LogsPage() {
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const logs = [
    { time: '14:02:41.002', type: 'SYS', text: 'Node alpha-7 heartbeat verified. Latency: 12ms.', class: 'text-[#dce1fb]' },
    { time: '14:02:41.150', type: 'ERR', text: 'Connection refused on redundant uplink C. Retrying (1/3)...', class: 'text-[#ffb4ab]', isCritical: true },
    { time: '14:02:42.531', type: 'CMD', text: '{USER_ADMIN_88} Auth token generated for Sector 4 manual override.', class: 'text-[#a2eeff]' },
    { time: '14:02:42.890', type: 'AI', text: 'Evaluating spatial anomaly near Gate B... Crowd density mapping complete. Probability of crush event: 12% -> Below threshold. No autonomous action required.', class: 'text-[#bbc9cd] opacity-80' },
    { time: '14:02:43.011', type: 'STAFF', text: 'Radio Trx: "Medic requested at Concourse F, minor laceration."', class: 'text-[#4edea3]' },
    { time: '14:02:44.200', type: 'WARN', text: 'Temperature spike detected in Server Rack 4. Current: 42C. Cooling fans operating at 100%.', class: 'text-[#f59e0b]', isWarning: true },
    { time: '14:02:45.102', type: 'SYS', text: 'Database snapshot backup complete. Size: 1.4TB.', class: 'text-[#dce1fb]' },
    { time: '14:02:46.000', type: 'AI', text: 'Predictive logistics routing optimized for shift change. Estimated wait time reduction: 4.2 minutes. Executing parameter update...', class: 'text-[#bbc9cd] opacity-80' }
  ];

  const filteredLogs = logs.filter(log => {
    // Type Filter
    if (selectedFilter !== 'ALL') {
      if (selectedFilter === 'SYS' && log.type !== 'SYS' && log.type !== 'ERR' && log.type !== 'WARN') return false;
      if (selectedFilter === 'CMD' && log.type !== 'CMD') return false;
      if (selectedFilter === 'AI' && log.type !== 'AI') return false;
      if (selectedFilter === 'STAFF' && log.type !== 'STAFF') return false;
    }
    // Search Query Filter
    if (searchQuery) {
      return log.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
             log.type.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  return (
    <div className="bg-transparent text-[#dce1fb] font-mono min-h-screen flex">
      {/* SideNavBar (Desktop) */}
      <nav className="hidden md:flex flex-col p-4 bg-[#191f31] fixed left-0 top-0 h-full w-64 border-r-2 border-[#1e293b] z-40 font-sans">
        <div className="text-4xl font-black text-[#22d3ee] mb-8 uppercase tracking-tighter">ArenaOS</div>
        
        <div className="flex flex-col mb-8">
          <span className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-widest opacity-50 mb-2">Sector 7 Admin</span>
          <button className="w-full text-left py-2 px-3 border-2 border-[#1e293b] bg-[#23293c] hover:border-[#22d3ee] transition-colors flex items-center justify-between group">
            <span className="text-[10px] font-bold text-[#22d3ee] group-hover:text-[#a2eeff]">Generate Report</span>
            <span className="material-symbols-outlined text-[16px] text-[#22d3ee]">add</span>
          </button>
        </div>

        <div className="flex flex-col gap-2 flex-grow">
          <a className="flex items-center gap-3 px-4 py-3 rounded text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/overview">
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            <span className="text-sm">Command Center</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/incidents">
            <span className="material-symbols-outlined text-[20px]">warning</span>
            <span className="text-sm">Incidents</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/volunteers">
            <span className="material-symbols-outlined text-[20px]">group</span>
            <span className="text-sm">Roster</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/infrastructure">
            <span className="material-symbols-outlined text-[20px]">router</span>
            <span className="text-sm">Infrastructure</span>
          </a>
        </div>

        <div className="flex flex-col gap-1 mt-auto pt-4 border-t-2 border-[#1e293b]">
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] transition-colors" href="#">
            <span className="material-symbols-outlined text-[20px]">help</span>
            <span className="text-sm">Support</span>
          </a>
          {/* Active Tab */}
          <a className="flex items-center gap-3 px-4 py-3 bg-[#22d3ee] text-[#00363e] border-r-4 border-[#22d3ee] font-bold rounded" href="/logs">
            <span className="material-symbols-outlined text-[20px]">terminal</span>
            <span className="text-sm">Logs</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/configuration">
            <span className="material-symbols-outlined text-[20px]">settings</span>
            <span className="text-sm font-bold">Configuration</span>
          </a>
        </div>
      </nav>

      {/* TopAppBar (Mobile) */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-[#151b2d] border-b-2 border-[#1e293b] md:hidden font-sans">
        <div className="text-2xl font-black text-[#22d3ee] uppercase tracking-tighter">ArenaOS</div>
        <div className="flex gap-4 items-center">
          <span className="material-symbols-outlined text-[#22d3ee] cursor-pointer hover:bg-[#2e3447]/50 p-1 rounded-sm">notifications</span>
          <span className="material-symbols-outlined text-[#22d3ee] cursor-pointer hover:bg-[#2e3447]/50 p-1 rounded-sm">settings</span>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 md:ml-64 pt-20 md:pt-0 h-full flex flex-col p-6 md:p-8 gap-6 bg-[#070d1f] relative z-0">
        {/* Header & Metrics */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 pb-4 border-b-2 border-[#1e293b] shrink-0 font-sans">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">Global System Feed</h1>
            <p className="text-xs font-mono text-[#a2eeff] mt-1">STREAM: LIVE / ARCHIVE: OFF</p>
          </div>
          <div className="flex gap-4 w-full md:w-auto font-mono">
            <div className="bg-[#0f172a]/50 backdrop-blur-md border-2 border-[#1e293b] p-3 flex-1 md:flex-none flex flex-col justify-end min-w-[140px]">
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase mb-1">Events Per Minute</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-[#22d3ee]">2,841</span>
                <span className="material-symbols-outlined text-[16px] text-[#4edea3]">trending_up</span>
              </div>
            </div>
            <div className="bg-[#0f172a]/50 backdrop-blur-md border-2 border-[#1e293b] p-3 flex-1 md:flex-none flex flex-col justify-end min-w-[140px]">
              <span className="text-[10px] font-bold text-[#bbc9cd] uppercase mb-1">Active Alerts</span>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-[#f43f5e]">04</span>
                <span className="material-symbols-outlined text-[16px] text-[#f43f5e]">warning</span>
              </div>
            </div>
          </div>
        </div>

        {/* Terminal Output Container */}
        <div className="flex-1 bg-[#0f172a]/30 backdrop-blur-xl border-2 border-[#1e293b] flex flex-col overflow-hidden">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 border-b-2 border-[#1e293b] bg-[#2e3447]/50 gap-3 shrink-0">
            <div className="flex flex-wrap gap-2 font-mono">
              {['ALL', 'SYS', 'CMD', 'AI', 'STAFF'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className={`px-3 py-1 text-[10px] font-bold border-2 transition-colors ${
                    selectedFilter === filter
                      ? 'border-[#22d3ee] bg-[#22d3ee] text-[#00363e]'
                      : 'border-[#1e293b] text-[#bbc9cd] hover:border-[#859397]'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64 font-mono">
              <span className="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-[16px] text-[#859397]">search</span>
              <input
                className="w-full bg-[#070d1f] border-2 border-[#1e293b] text-[#dce1fb] text-xs py-1 pl-8 pr-2 focus:outline-none focus:border-[#22d3ee] transition-all placeholder-[#859397]/50"
                placeholder="grep 'ERROR'..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Feed Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 text-xs font-mono selection:bg-[#22d3ee]/30 selection:text-white flex flex-col justify-start">
            {filteredLogs.map((log, index) => (
              <div
                key={index}
                className={`flex flex-col md:flex-row gap-2 md:gap-4 hover:bg-[#2e3447]/20 px-2 py-1 transition-colors ${
                  log.isCritical ? 'bg-[#93000a]/10 border-l-2 border-[#f43f5e]' : 
                  log.isWarning ? 'bg-[#f59e0b]/10 border-l-2 border-[#f59e0b]' : ''
                }`}
              >
                <span className="text-[#859397] shrink-0 w-32">[{log.time}]</span>
                <span className={`shrink-0 w-16 font-bold ${
                  log.type === 'ERR' ? 'text-[#f43f5e]' :
                  log.type === 'WARN' ? 'text-[#f59e0b]' :
                  log.type === 'CMD' ? 'text-[#22d3ee]' :
                  log.type === 'STAFF' ? 'text-[#4edea3]' : 'text-[#bbc9cd]'
                }`}>[{log.type}]</span>
                <span className={`break-words ${log.class}`}>{log.text}</span>
              </div>
            ))}
            {/* Blinking cursor to simulate live terminal */}
            <div className="px-2 py-1 mt-2">
              <span className="inline-block w-2 h-4 bg-[#22d3ee] animate-pulse"></span>
            </div>
          </div>
        </div>
      </main>

      {/* BottomNavBar (Mobile) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 bg-[#2e3447]/80 backdrop-blur-xl rounded-t-xl border-t-2 border-[#1e293b] shadow-lg md:hidden font-sans">
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] opacity-70 hover:text-[#22d3ee]" href="/overview">
          <span className="material-symbols-outlined text-[24px]">map</span>
          <span className="text-[9px] font-bold uppercase tracking-wider mt-1">Live Map</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] opacity-70 hover:text-[#22d3ee]" href="/volunteer">
          <span className="material-symbols-outlined text-[24px]">assignment</span>
          <span className="text-[9px] font-bold uppercase tracking-wider mt-1">Tasks</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] opacity-70 hover:text-[#22d3ee]" href="/volunteers">
          <span className="material-symbols-outlined text-[24px]">group</span>
          <span className="text-[9px] font-bold uppercase tracking-wider mt-1">Roster</span>
        </a>
      </nav>
    </div>
  );
}
