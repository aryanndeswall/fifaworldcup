'use client';

import React, { useState } from 'react';

export default function ConfigurationPage() {
  const [commandInput, setCommandInput] = useState('');
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    '> CONNECTING TO ARENA_DB... [OK]',
    '> AUTHENTICATED AS SECTOR_7_ADMIN',
    '> INITIALIZING SPATIAL MAPPING ENGINE... [OK]',
    '// Executing automated reasoning chain for ZN-112',
    '// Detected capacity overflow (310/300)',
    '// Checking adjacent sector ZN-113 for spillover capacity... available.',
    '// Suggesting temporary boundary redefinition.',
    '> ALTER ZONE ZN-112 SET MAX_CAPACITY = 320 WHERE STATUS = \'OVER_CAP\';'
  ]);

  const [zones, setZones] = useState([
    { id: 'ZN-001', name: 'GATE A - NORTH', category: 'Turnstiles', count: '4,500 / 5,000', percent: 90, status: 'ONLINE', statusColor: 'text-[#34d399]', barColor: 'bg-[#34d399]' },
    { id: 'ZN-042', name: 'CONCESSION C', category: 'POS Terminals', count: '850 / 1,000', percent: 85, status: 'DEGRADED', statusColor: 'text-[#f59e0b]', barColor: 'bg-[#f59e0b]' },
    { id: 'ZN-112', name: 'SECTION 112', category: 'Seating', count: '310 / 300', percent: 103, status: 'OVER CAP', statusColor: 'text-[#f43f5e]', barColor: 'bg-[#f43f5e]', isCritical: true },
    { id: 'ZN-002', name: 'GATE B - SOUTH', category: 'Turnstiles', count: '2,100 / 5,000', percent: 42, status: 'ONLINE', statusColor: 'text-[#34d399]', barColor: 'bg-[#34d399]' }
  ]);

  const handleCommandExecute = () => {
    if (!commandInput.trim()) return;

    const newLogs = [...consoleLogs, `> ${commandInput}`];
    
    // Simple command interpreter simulation
    const cmd = commandInput.toUpperCase();
    if (cmd.includes('ALTER ZONE') && cmd.includes('ZN-112')) {
      newLogs.push('// Parsing SQL DDL command...');
      newLogs.push('// Redefining boundary topology for Sector 7...');
      newLogs.push('UPDATE SUCCESS: ZN-112 capacity increased to 320.');
      
      // Update zone state
      setZones(prevZones => prevZones.map(z => 
        z.id === 'ZN-112' 
          ? { ...z, count: '310 / 320', percent: 96, status: 'ONLINE', statusColor: 'text-[#34d399]', barColor: 'bg-[#34d399]', isCritical: false } 
          : z
      ));
    } else {
      newLogs.push(`Command execution failed: Unknown token "${commandInput.split(' ')[0]}"`);
    }

    setConsoleLogs(newLogs);
    setCommandInput('');
  };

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
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/logs">
            <span className="material-symbols-outlined text-[20px]">terminal</span>
            <span className="text-sm font-bold">Logs</span>
          </a>
          {/* Active Tab */}
          <a className="flex items-center gap-3 px-4 py-3 bg-[#22d3ee] text-[#00363e] border-r-4 border-[#22d3ee] font-bold rounded" href="/configuration">
            <span className="material-symbols-outlined text-[20px]">settings</span>
            <span className="text-sm">Configuration</span>
          </a>
        </div>
      </nav>

      {/* TopAppBar (Mobile) */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-[#151b2d] border-b-2 border-[#1e293b] md:hidden font-sans">
        <div className="text-2xl font-black text-[#22d3ee] uppercase tracking-tighter">ArenaOS</div>
        <div className="flex gap-4 text-[#22d3ee]">
          <span className="material-symbols-outlined cursor-pointer hover:bg-[#2e3447]/50 rounded p-1">notifications</span>
          <span className="material-symbols-outlined cursor-pointer hover:bg-[#2e3447]/50 rounded p-1">settings</span>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 md:ml-64 pt-20 md:pt-8 p-6 md:p-8 bg-[#070d1f] min-h-screen grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-min">
        {/* Header Section */}
        <header className="col-span-1 md:col-span-12 mb-4 font-sans">
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">Stadium Configuration</h2>
          <p className="text-xs text-[#bbc9cd] mt-2 font-mono">Manage zone capacities, IoT device health, and spatial layouts.</p>
        </header>

        {/* KPI Summary Cards */}
        <div className="col-span-1 md:col-span-12 grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="glass-panel p-4 border-2 border-[#1e293b] bg-[#0c1324]/50 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[9px] font-bold text-[#bbc9cd] uppercase">TOTAL OCCUPANCY</span>
              <span className="material-symbols-outlined text-[#22d3ee] text-sm">groups</span>
            </div>
            <div className="text-lg font-bold text-white font-mono">42,850</div>
            <div className="text-[10px] text-[#34d399] font-mono mt-1">82% Cap.</div>
          </div>
          <div className="glass-panel p-4 border-2 border-[#1e293b] bg-[#0c1324]/50 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[9px] font-bold text-[#bbc9cd] uppercase">ACTIVE NODES</span>
              <span className="material-symbols-outlined text-[#22d3ee] text-sm">router</span>
            </div>
            <div className="text-lg font-bold text-white font-mono">1,204</div>
            <div className="text-[10px] text-[#f59e0b] font-mono mt-1">12 Offline</div>
          </div>
          <div className="glass-panel p-4 border-2 border-[#1e293b] bg-[#0c1324]/50 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[9px] font-bold text-[#bbc9cd] uppercase">NETWORK LOAD</span>
              <span className="material-symbols-outlined text-[#22d3ee] text-sm">speed</span>
            </div>
            <div className="text-lg font-bold text-white font-mono">4.2 TB/s</div>
            <div className="text-[10px] text-[#bbc9cd] font-mono mt-1">Nominal</div>
          </div>
          <div className="glass-panel p-4 border-2 border-[#f43f5e]/50 bg-[#f43f5e]/10 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[9px] font-bold text-[#f43f5e] uppercase">SYSTEM ALERTS</span>
              <span className="material-symbols-outlined text-[#f43f5e] text-sm">warning</span>
            </div>
            <div className="text-lg font-bold text-[#f43f5e] font-mono">3</div>
            <div className="text-[10px] text-[#f43f5e] font-mono mt-1">Action Required</div>
          </div>
        </div>

        {/* Zone List Panel */}
        <div className="col-span-1 md:col-span-8 glass-panel border-2 border-[#1e293b] rounded flex flex-col h-[500px] bg-[#0f172a]/20">
          <div className="p-4 border-b-2 border-[#1e293b] flex justify-between items-center bg-[#23293c] font-sans">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Sector Telemetry</h3>
            <button className="p-2 border-2 border-[#1e293b] rounded hover:border-[#22d3ee] text-[#22d3ee] transition-colors">
              <span className="material-symbols-outlined text-sm">filter_list</span>
            </button>
          </div>
          <div className="overflow-y-auto p-4 flex flex-col gap-2">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className={`bg-[#070d1f] border-2 border-[#1e293b] p-3 rounded flex items-center justify-between hover:border-[#22d3ee]/50 transition-colors group cursor-pointer ${
                  zone.isCritical ? 'border-l-4 border-l-[#f43f5e]' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-12 rounded-full ${zone.barColor}`}></div>
                  <div>
                    <div className="text-xs font-bold text-white font-mono">{zone.name}</div>
                    <div className="text-[10px] font-bold text-[#bbc9cd] font-mono mt-1">ID: {zone.id} | {zone.category}</div>
                  </div>
                </div>
                <div className="flex items-center gap-8 font-mono">
                  <div className="text-right hidden md:block">
                    <div className="text-xs text-white">{zone.count}</div>
                    <div className="w-32 h-1 bg-[#1e293b] mt-2 rounded-full overflow-hidden">
                      <div className={`h-full ${zone.barColor}`} style={{ width: `${Math.min(zone.percent, 100)}%` }}></div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">check_circle</span>
                    <span className={`text-[10px] font-bold ${zone.statusColor}`}>{zone.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Spatial DDL Console */}
        <div className="col-span-1 md:col-span-4 glass-panel border-2 border-[#1e293b] rounded flex flex-col h-[500px] bg-[#0c1324]/50">
          <div className="p-4 border-b-2 border-[#1e293b] flex justify-between items-center bg-[#2e3447]/50 font-sans">
            <h3 className="text-xs font-bold text-[#22d3ee] uppercase flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">terminal</span> Spatial DDL Console
            </h3>
          </div>
          <div className="flex-1 bg-[#070d1f] p-4 font-mono text-xs text-[#bbc9cd] overflow-y-auto flex flex-col justify-between">
            <div className="space-y-1">
              {consoleLogs.map((log, index) => (
                <div key={index} className={
                  log.startsWith('>') ? 'text-[#22d3ee]' : 
                  log.startsWith('UPDATE SUCCESS') ? 'text-[#34d399]' : 
                  log.startsWith('//') ? 'text-[#859397] opacity-60' : 'text-white'
                }>
                  {log}
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-2">
              <input
                className="bg-[#0c1324] border-2 border-[#1e293b] p-2 text-xs text-[#dce1fb] focus:border-[#22d3ee] focus:outline-none w-full placeholder-[#3c494c]"
                placeholder="Enter Spatial DDL command..."
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCommandExecute()}
              />
              <div className="flex gap-2 font-sans">
                <button
                  onClick={handleCommandExecute}
                  className="flex-1 bg-[#22d3ee] text-[#00363e] text-xs font-bold py-2 rounded border-2 border-[#22d3ee] hover:bg-[#2fd9f4] transition-colors"
                >
                  EXECUTE
                </button>
                <button 
                  onClick={() => setConsoleLogs([])}
                  className="px-4 border-2 border-[#1e293b] text-[#bbc9cd] hover:text-white rounded transition-colors text-xs uppercase"
                >
                  Clear
                </button>
              </div>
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
