'use client';

import React, { useState } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';

export default function VolunteersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [personnelList, setPersonnelList] = useState([
    {
      id: 'MED-492',
      name: 'Dr. Sarah Jenkins',
      role: 'MEDICAL',
      status: 'BUSY',
      location: 'SEC-A4',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAsGlrgHbtFXpGegUg0HUaKJd-xY4VVxUtYXicuGafpPodw9WH-Ph4MuMYjBZ1sZgaUXYi6S5VkQt30l5pD-D1LLqowbVM6VL9Z100yojB5E5IrNvD2GJfKDAqYO9tDqIR08pq86246x_cHESm5YXJRyjpHDTjdP63NpZJ-98hCIyDx6mUSNy994ot6Fs1corvZMytnx99tl5hxXanhcC5eeWJeVxJpU7aQWS2ehOihEZ-8BoPd5qCr_e3YYodI4Fi-1ruqq1-D6RMr'
    },
    {
      id: 'SEC-881',
      name: 'Marcus Vance',
      role: 'SECURITY',
      status: 'IDLE',
      location: 'SEC-B2',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBULY9Erui4IYi4-2Q0iTSoJVImZqnu-5HuXBGREfIYGXgusdkr9--SFGlU3oWzKzUpTVa13f8K037FlGeynkXVEczFbGmHdeLeDBUYagsSz8MGDhR0HdiVcsZGlFTbsXf_o04YIvGyzKqD370XBESpwZHAaI_IJSUjiw1ZoTRfyfgoX411hC2-s6YykNOJezdxzHfD-xv4SDuBV749g_RG2FoBukugePU_wN-7xuzyZ1Z67yU_27ScEjgG-TCEGI2_jY8IUBvBkAUJ'
    },
    {
      id: 'OPS-102',
      name: 'Elena Rostova',
      role: 'OPS',
      status: 'OFFLINE',
      location: 'UNK',
      avatar: ''
    }
  ]);

  useWebSocket('volunteers', {
    onMessage: (event) => {
      try {
        const payload = JSON.parse(event.data);
        const data = payload.data || payload;
        setPersonnelList((prev) =>
          prev.map((p) => {
            if (p.id === data.staff_id || p.name === data.name || p.role.toLowerCase() === data.role?.toLowerCase()) {
              return {
                ...p,
                status: data.status ? data.status.toUpperCase() : p.status,
                location: data.location || p.location
              };
            }
            return p;
          })
        );
      } catch (err) {
        console.error('Failed to parse WebSocket message for volunteers:', err);
      }
    }
  });

  const filteredPersonnel = personnelList.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-transparent text-[#dce1fb] font-mono min-h-screen flex">
      {/* SideNavBar (Desktop) */}
      <nav className="hidden md:flex flex-col p-4 bg-[#191f31] fixed left-0 top-0 h-full w-64 border-r-2 border-[#1e293b] z-40">
        <div className="font-sans text-4xl font-black text-[#22d3ee] mb-8 uppercase tracking-tighter">ArenaOS</div>
        
        <div className="flex flex-col mb-8">
          <span className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-widest opacity-50 mb-2">Sector 7 Admin</span>
          <button className="w-full text-left py-2 px-3 border-2 border-[#1e293b] bg-[#23293c] hover:border-[#22d3ee] transition-colors flex items-center justify-between group">
            <span className="text-[10px] font-bold text-[#22d3ee] group-hover:text-[#a2eeff]">Generate Report</span>
            <span className="material-symbols-outlined text-[16px] text-[#22d3ee]">add</span>
          </button>
        </div>

        <div className="flex flex-col gap-2 flex-grow font-sans">
          <a className="flex items-center gap-3 px-4 py-3 rounded text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/overview">
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            <span className="text-sm">Command Center</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/incidents">
            <span className="material-symbols-outlined text-[20px]">warning</span>
            <span className="text-sm">Incidents</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 bg-[#22d3ee] text-[#00363e] border-r-4 border-[#22d3ee] font-bold rounded" href="/volunteers">
            <span className="material-symbols-outlined text-[20px]">group</span>
            <span className="text-sm">Roster</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/infrastructure">
            <span className="material-symbols-outlined text-[20px]">router</span>
            <span className="text-sm">Infrastructure</span>
          </a>
        </div>

        <div className="flex flex-col gap-1 mt-auto pt-4 border-t-2 border-[#1e293b] font-sans">
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] transition-colors" href="#">
            <span className="material-symbols-outlined text-[20px]">help</span>
            <span className="text-sm">Support</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/logs">
            <span className="material-symbols-outlined text-[20px]">terminal</span>
            <span className="text-sm font-bold">Logs</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/configuration">
            <span className="material-symbols-outlined text-[20px]">settings</span>
            <span className="text-sm font-bold">Configuration</span>
          </a>
        </div>
      </nav>

      {/* TopAppBar (Mobile) */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-[#151b2d] border-b-2 border-[#1e293b] md:hidden">
        <div className="font-sans text-2xl font-black text-[#22d3ee] uppercase tracking-tighter">ArenaOS</div>
        <div className="flex items-center space-x-4 text-[#bbc9cd]">
          <button className="p-2 rounded-full hover:bg-[#2e3447]/50 active:scale-95 duration-100">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button className="p-2 rounded-full hover:bg-[#2e3447]/50 active:scale-95 duration-100">
            <span className="material-symbols-outlined">settings</span>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 ml-0 md:ml-64 pt-16 md:pt-0 h-full flex flex-col relative z-10 p-6 md:p-8">
        {/* Top Control Bar */}
        <div className="py-4 border-b-2 border-[#1e293b] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#070d1f]">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-sans text-white uppercase tracking-tight">Active Roster</h1>
            <p className="text-xs text-[#bbc9cd] mt-1 font-mono">Global Staffing Overview - 143 Active</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#859397]">search</span>
              <input
                className="w-full bg-[#0c1324] border-2 border-[#1e293b] rounded pl-10 pr-4 py-2 text-xs text-[#dce1fb] focus:border-[#22d3ee] focus:outline-none transition-colors placeholder-[#3c494c]"
                placeholder="Search staff, role, ID..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="bg-[#2e3447] border-2 border-[#1e293b] p-2 rounded hover:border-[#859397] transition-colors">
              <span className="material-symbols-outlined text-white">filter_list</span>
            </button>
          </div>
        </div>

        {/* Dashboard Layout */}
        <div className="flex-1 overflow-y-auto mt-6 flex flex-col lg:flex-row gap-6 font-sans">
          {/* Left Column: Staff List */}
          <div className="flex-1 flex flex-col gap-1">
            {/* Quick Stats Bento */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              <div className="glass-panel p-4 border-2 border-[#1e293b] bg-[#0f172a]/50 backdrop-blur-md">
                <div className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider mb-2">Total Active</div>
                <div className="text-xl font-bold text-[#22d3ee] font-mono">143</div>
              </div>
              <div className="glass-panel p-4 border-2 border-[#1e293b] border-l-[#4edea3] bg-[#0f172a]/50 backdrop-blur-md">
                <div className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider mb-2">Medical</div>
                <div className="text-xl font-bold text-white font-mono">32</div>
              </div>
              <div className="glass-panel p-4 border-2 border-[#1e293b] border-l-[#f59e0b] bg-[#0f172a]/50 backdrop-blur-md">
                <div className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider mb-2">Security</div>
                <div className="text-xl font-bold text-white font-mono">45</div>
              </div>
              <div className="glass-panel p-4 border-2 border-[#1e293b] border-l-[#6ffbbe] bg-[#0f172a]/50 backdrop-blur-md">
                <div className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider mb-2">Ops</div>
                <div className="text-xl font-bold text-white font-mono">66</div>
              </div>
            </div>

            {/* List Header */}
            <div className="flex justify-between items-center py-2 px-4 bg-[#23293c] border-y-2 border-[#1e293b] text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider">
              <div className="flex-1">Personnel</div>
              <div className="w-24 text-center hidden sm:block">Role</div>
              <div className="w-24 text-center">Status</div>
              <div className="w-24 text-right">Location</div>
            </div>

            {/* Staff Items */}
            <div className="space-y-1 mt-2">
              {filteredPersonnel.map((person) => (
                <div
                  key={person.id}
                  className={`glass-panel p-3 border-2 border-[#1e293b] flex items-center justify-between hover:bg-[#2e3447]/30 cursor-pointer transition-colors group ${
                    person.role === 'OPS' ? 'border-l-4 border-l-[#f43f5e]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 bg-[#2e3447] flex items-center justify-center font-bold text-white border-2 border-[#1e293b] group-hover:border-[#22d3ee] transition-colors overflow-hidden">
                      {person.avatar ? (
                        <img className="w-full h-full object-cover opacity-80 mix-blend-luminosity" src={person.avatar} alt={person.name} />
                      ) : (
                        <span className="material-symbols-outlined text-[#859397]">person</span>
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white font-mono">{person.name}</div>
                      <div className="text-[10px] font-bold text-[#bbc9cd] font-mono mt-1">ID: {person.id}</div>
                    </div>
                  </div>
                  <div className="w-24 text-center hidden sm:flex justify-center">
                    <span className={`px-2 py-0.5 text-[9px] font-bold font-mono border rounded uppercase ${
                      person.role === 'MEDICAL' ? 'bg-[#00a572]/20 text-[#4edea3] border-[#00a572]/30' :
                      person.role === 'SECURITY' ? 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30' :
                      'bg-[#22d3ee]/20 text-[#22d3ee] border-[#22d3ee]/30'
                    }`}>
                      {person.role}
                    </span>
                  </div>
                  <div className="w-24 text-center flex justify-center">
                    <span className={`px-2 py-0.5 text-[9px] font-bold font-mono border rounded uppercase ${
                      person.status === 'BUSY' ? 'bg-[#34d399]/20 text-[#34d399] border-[#34d399]/30' :
                      person.status === 'IDLE' ? 'bg-[#bbc9cd]/20 text-[#bbc9cd] border-[#bbc9cd]/30' :
                      'bg-[#f43f5e]/20 text-[#f43f5e] border-[#f43f5e]/30'
                    }`}>
                      {person.status}
                    </span>
                  </div>
                  <div className="w-24 text-right text-xs font-mono text-[#859397]">{person.location}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Map & Context */}
          <div className="w-full lg:w-[400px] flex flex-col gap-6 shrink-0">
            {/* Mini Map Card */}
            <div className="glass-panel border-2 border-[#1e293b] rounded flex flex-col h-[300px] lg:h-[400px] relative overflow-hidden bg-[#0c1324]">
              <div className="absolute inset-0 z-0">
                <img
                  className="w-full h-full object-cover mix-blend-screen opacity-60"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1CuVg6TfpvRXspF1ZHJR_9BkKtBlxzX4RzmXsYYX2AVAM3796RvubbBqjWCNmGOUlojQ3txvHgTHKuxBGWlRTkaShviCvnTlGbYgthdD3L1Vgs6Bkm0ice4Y6halFmx2yz6zKdd7ldWeXbIizuHXK5T4o8gE7TsYF3clMzrdTYjn9S-cLI1jgbLIUmXqTei4N_7UUDZamlgaKAcN9KEcEOwm1F3S3_Mp0UkFEZitC40zpsAiFJGwBdzB-c-5fYZhC-yE9dKSWO22_"
                  alt="Sector Map"
                />
              </div>
              
              {/* Overlays on Map */}
              <div className="absolute top-4 right-4 z-10 flex gap-2">
                <button className="w-8 h-8 rounded bg-[#2e3447]/80 backdrop-blur border border-[#1e293b] flex items-center justify-center text-white hover:text-[#22d3ee]">
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
                <button className="w-8 h-8 rounded bg-[#2e3447]/80 backdrop-blur border border-[#1e293b] flex items-center justify-center text-white hover:text-[#22d3ee]">
                  <span className="material-symbols-outlined text-[18px]">remove</span>
                </button>
              </div>

              {/* Map Markers (Simulated) */}
              <div className="absolute top-1/3 left-1/4 w-3 h-3 rounded-full bg-[#34d399] shadow-[0_0_10px_rgba(52,211,153,0.8)] z-10 animate-pulse"></div>
              <div className="absolute top-1/2 left-1/2 w-3 h-3 rounded-full bg-[#f59e0b] shadow-[0_0_10px_rgba(245,158,11,0.8)] z-10"></div>
              <div className="absolute bottom-1/4 right-1/3 w-3 h-3 rounded-full bg-[#22d3ee] shadow-[0_0_10px_rgba(34,211,238,0.8)] z-10"></div>

              {/* Map Footer Data */}
              <div className="mt-auto p-4 z-10 bg-gradient-to-t from-[#070d1f] to-transparent">
                <div className="text-xs font-mono text-white mb-1">Clustering Alpha</div>
                <div className="text-[10px] font-bold font-mono text-[#22d3ee] uppercase tracking-wider">High density in Sector B</div>
              </div>
            </div>

            {/* Selected Unit Details (Placeholder for context) */}
            <div className="glass-panel p-4 border-2 border-[#1e293b] border-dashed rounded flex-grow flex flex-col justify-center items-center text-center text-[#859397] bg-[#0c1324]/30">
              <span className="material-symbols-outlined text-[48px] mb-2">policy</span>
              <div className="text-xs font-mono">Select personnel from roster<br />to view detailed telemetry.</div>
            </div>
          </div>
        </div>
      </main>

      {/* BottomNavBar (Mobile) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 bg-[#2e3447]/80 backdrop-blur-xl rounded-t-xl border-t-2 border-[#1e293b] shadow-lg md:hidden font-sans">
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] opacity-70 hover:text-[#22d3ee]" href="/overview">
          <span className="material-symbols-outlined mb-1">map</span>
          <span className="text-[9px] font-bold uppercase tracking-wider">Live Map</span>
        </a>
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] opacity-70 hover:text-[#22d3ee]" href="/volunteer">
          <span className="material-symbols-outlined mb-1">assignment</span>
          <span className="text-[9px] font-bold uppercase tracking-wider">Tasks</span>
        </a>
        <a className="flex flex-col items-center justify-center bg-[#22d3ee] text-[#00363e] rounded-xl py-2 px-4" href="/volunteers">
          <span className="material-symbols-outlined mb-1">group</span>
          <span className="text-[9px] font-bold uppercase tracking-wider">Roster</span>
        </a>
      </nav>
    </div>
  );
}
