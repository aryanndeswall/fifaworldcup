'use client';

import React from 'react';

export default function InfrastructureTelemetry() {
  return (
    <div className="min-h-screen bg-transparent text-[#dce1fb] font-mono flex select-none">
      {/* SideNavBar (Desktop) */}
      <nav className="hidden md:flex flex-col h-screen p-4 bg-[#070d1f] border-r-4 border-[#1e293b] fixed left-0 top-0 w-64 z-40 shadow-[4px_0_0_#1e293b] font-sans">
        <div className="mb-8 border-b-4 border-[#22d3ee] pb-4">
          <h1 className="text-3xl font-black text-[#22d3ee] drop-shadow-[2px_2px_0px_#1e293b] tracking-tighter uppercase">ArenaOS</h1>
          <p className="text-[10px] font-bold text-[#bbc9cd] mt-2 uppercase tracking-widest bg-[#22d3ee] text-[#001f25] px-2 py-1 inline-block border-2 border-[#001f25]">Sector 7 Admin</p>
        </div>
        <ul className="flex flex-col gap-2 flex-grow uppercase font-bold text-sm">
          <li>
            <a className="flex items-center gap-3 p-3 text-[#dce1fb] hover:bg-[#2e3447] hover:text-[#22d3ee] border-2 border-transparent hover:border-[#22d3ee] transition-colors" href="/overview">
              <span className="material-symbols-outlined">dashboard</span>
              Command Center
            </a>
          </li>
          <li>
            <a className="flex items-center gap-3 p-3 text-[#dce1fb] hover:bg-[#2e3447] hover:text-[#22d3ee] border-2 border-transparent hover:border-[#22d3ee] transition-colors" href="#">
              <span className="material-symbols-outlined">warning</span>
              Incidents
            </a>
          </li>
          <li>
            <a className="flex items-center gap-3 p-3 text-[#dce1fb] hover:bg-[#2e3447] hover:text-[#22d3ee] border-2 border-transparent hover:border-[#22d3ee] transition-colors" href="/volunteer">
              <span className="material-symbols-outlined">group</span>
              Roster
            </a>
          </li>
          <li>
            <a className="flex items-center gap-3 p-3 bg-[#22d3ee] text-[#001f25] border-2 border-[#22d3ee] shadow-[4px_4px_0_#1e293b]" href="#">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>router</span>
              Infrastructure
            </a>
          </li>
          <li>
            <a className="flex items-center gap-3 p-3 text-[#dce1fb] hover:bg-[#2e3447] hover:text-[#22d3ee] border-2 border-transparent hover:border-[#22d3ee] transition-colors" href="#">
              <span className="material-symbols-outlined">analytics</span>
              Analytics
            </a>
          </li>
        </ul>
        <div className="mt-auto pt-4 border-t-4 border-[#1e293b] text-xs">
          <button className="w-full py-3 mb-4 bg-[#ffd2d3] text-[#67001b] font-bold uppercase tracking-wider border-4 border-[#67001b] shadow-[4px_4px_0px_0px_rgba(81,0,75,1)] hover:bg-[#67001b] hover:text-[#ffd2d3] transition-colors">
            Generate Report
          </button>
          <ul className="flex flex-col gap-1">
            <li>
              <a className="flex items-center gap-3 p-2 text-[#dce1fb] hover:text-[#22d3ee] transition-colors border-2 border-transparent hover:border-[#22d3ee]" href="#">
                <span className="material-symbols-outlined text-[16px]">help</span> Support
              </a>
            </li>
            <li>
              <a className="flex items-center gap-3 p-2 text-[#dce1fb] hover:text-[#22d3ee] transition-colors border-2 border-transparent hover:border-[#22d3ee]" href="/">
                <span className="material-symbols-outlined text-[16px]">terminal</span> Exit Portal
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* TopAppBar (Mobile) */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-[#0c1324] border-b-4 border-[#22d3ee] md:hidden shadow-[0_4px_0_0_#00f3ff]">
        <h1 className="text-xl font-black text-[#22d3ee] uppercase tracking-tighter text-shadow-neon">ArenaOS</h1>
        <div className="flex gap-4">
          <button className="text-[#dce1fb] hover:text-[#22d3ee] transition-colors active:scale-95 duration-100 p-2 border-2 border-transparent hover:border-[#22d3ee]">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button className="text-[#dce1fb] hover:text-[#22d3ee] transition-colors active:scale-95 duration-100 p-2 border-2 border-transparent hover:border-[#22d3ee]">
            <span className="material-symbols-outlined">settings</span>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow pt-20 md:pt-8 px-4 md:px-8 md:ml-64 pb-24 md:pb-8">
        <header className="mb-8 flex justify-between items-end border-b-4 border-[#22d3ee] pb-4">
          <div>
            <h2 className="text-2xl font-bold text-[#22d3ee] uppercase text-shadow-neon">Infrastructure</h2>
            <p className="text-[10px] text-[#dce1fb] mt-2 uppercase bg-[#2e3447] inline-block px-2 py-1 border-2 border-[#1e293b]">Live Device Telemetry</p>
          </div>
          <div className="hidden md:flex gap-4">
            <button className="px-4 py-2 bg-[#0c1324] border-4 border-[#22d3ee] text-[#22d3ee] font-bold uppercase hover:bg-[#22d3ee] hover:text-[#001f25] transition-colors shadow-[3px_3px_0_#22d3ee]">
              Refresh Sync
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Crowd Metrics (Span 8) */}
          <section className="md:col-span-8 brutal-card p-6 flex flex-col gap-4 border-4 border-[#1e293b] relative">
            <div className="absolute top-0 right-0 w-4 h-4 border-b-4 border-l-4 border-[#1e293b] bg-[#0c1324]"></div>
            <div className="flex justify-between items-start">
              <h3 className="text-xs text-[#dce1fb] uppercase tracking-wider bg-[#2e3447] px-2 py-1 border-2 border-[#1e293b]">Occupancy vs Capacity</h3>
              <div className="flex gap-2">
                <span className="px-2 py-1 bg-[#0c1324] text-[#34d399] text-[10px] font-bold border-2 border-[#34d399] shadow-[2px_2px_0_#34d399]">LIVE</span>
              </div>
            </div>
            <div className="flex-grow flex items-end justify-between border-b-4 border-[#1e293b] pb-2 mt-4 relative h-64">
              {/* Faux Chart Bars with Neon Gradients */}
              <div className="w-[8%] bg-gradient-to-t from-[#22d3ee]/20 to-[#22d3ee] h-[30%] hover:brightness-125 transition-all cursor-crosshair group relative border-2 border-[#22d3ee]">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-[#0c1324] p-2 text-[10px] text-[#22d3ee] pointer-events-none z-10 border-4 border-[#22d3ee] shadow-[2px_2px_0_#22d3ee] whitespace-nowrap">
                  SecA: 30%
                </div>
              </div>
              <div className="w-[8%] bg-gradient-to-t from-[#4edea3]/20 to-[#4edea3] h-[60%] hover:brightness-125 transition-all cursor-crosshair border-2 border-[#4edea3]"></div>
              <div className="w-[8%] bg-gradient-to-t from-[#f59e0b]/20 to-[#f59e0b] h-[85%] hover:brightness-125 transition-all cursor-crosshair border-2 border-[#f59e0b]"></div>
              <div className="w-[8%] bg-gradient-to-t from-[#f43f5e]/20 to-[#f43f5e] h-[95%] hover:brightness-125 transition-all cursor-crosshair border-2 border-[#f43f5e] shadow-[0_0_15px_rgba(244,63,94,0.5)]"></div>
              <div className="w-[8%] bg-gradient-to-t from-[#22d3ee]/20 to-[#22d3ee] h-[70%] hover:brightness-125 transition-all cursor-crosshair border-2 border-[#22d3ee]"></div>
              <div className="w-[8%] bg-gradient-to-t from-[#22d3ee]/20 to-[#22d3ee] h-[40%] hover:brightness-125 transition-all cursor-crosshair border-2 border-[#22d3ee]"></div>
              <div className="w-[8%] bg-gradient-to-t from-[#22d3ee]/20 to-[#22d3ee] h-[20%] hover:brightness-125 transition-all cursor-crosshair border-2 border-[#22d3ee]"></div>

              {/* Threshold Line */}
              <div className="absolute top-[15%] left-0 w-full border-t-4 border-dashed border-[#f43f5e] pointer-events-none"></div>
              <span className="absolute top-[15%] right-0 -translate-y-full text-[#f43f5e] text-[10px] font-bold bg-[#0c1324] border-2 border-[#f43f5e] px-2 py-1 shadow-[2px_2px_0_#f43f5e] uppercase">
                MAX CAP
              </span>
            </div>
            <div className="flex justify-between text-[#dce1fb] text-[10px] uppercase mt-2">
              <span className="border-2 border-[#1e293b] px-1 bg-[#2e3447]">Gate 1</span>
              <span className="border-2 border-[#1e293b] px-1 bg-[#2e3447]">Gate 2</span>
              <span className="border-2 border-[#1e293b] px-1 bg-[#2e3447]">Gate 3</span>
              <span className="border-2 border-[#1e293b] px-1 bg-[#2e3447]">Main</span>
              <span className="border-2 border-[#1e293b] px-1 bg-[#2e3447]">East</span>
              <span className="border-2 border-[#1e293b] px-1 bg-[#2e3447]">West</span>
              <span className="border-2 border-[#1e293b] px-1 bg-[#2e3447]">VIP</span>
            </div>
          </section>

          {/* Quick Stats (Span 4) */}
          <section className="md:col-span-4 flex flex-col gap-6 font-sans">
            <div className="brutal-card p-4 flex items-center justify-between border-4 border-[#22d3ee] shadow-[3px_3px_0_#22d3ee] relative overflow-hidden group hover:bg-[#22d3ee]/10 transition-colors">
              <div className="absolute top-0 right-0 w-8 h-8 bg-[#22d3ee] -rotate-45 translate-x-4 -translate-y-4"></div>
              <div>
                <p className="text-[10px] font-bold text-[#dce1fb] uppercase bg-[#0c1324] px-1 border-2 border-[#22d3ee] inline-block tracking-wider">TOTAL OCCUPANCY</p>
                <p className="text-lg font-bold text-[#22d3ee] mt-2 font-mono drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]">42,891 <span className="text-[#dce1fb] text-xs opacity-50">/ 50k</span></p>
              </div>
              <span className="material-symbols-outlined text-4xl text-[#22d3ee] drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">groups</span>
            </div>

            <div className="brutal-card p-4 flex items-center justify-between border-4 border-[#f43f5e] shadow-[3px_3px_0_#f43f5e] relative overflow-hidden group hover:bg-[#f43f5e]/10 transition-colors">
              <div className="absolute top-0 left-0 w-full h-1 bg-[#f43f5e]"></div>
              <div>
                <p className="text-[10px] font-bold text-[#dce1fb] uppercase bg-[#0c1324] px-1 border-2 border-[#f43f5e] inline-block tracking-wider">HARDWARE ALERTS</p>
                <p className="text-lg font-bold text-[#f43f5e] mt-2 font-mono drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]">3 CRITICAL</p>
              </div>
              <span className="material-symbols-outlined text-4xl text-[#f43f5e] drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]">warning</span>
            </div>

            <div className="brutal-card p-4 flex items-center justify-between border-4 border-[#34d399] shadow-[3px_3px_0_#34d399] relative overflow-hidden group hover:bg-[#34d399]/10 transition-colors">
              <div>
                <p className="text-[10px] font-bold text-[#dce1fb] uppercase bg-[#0c1324] px-1 border-2 border-[#34d399] inline-block tracking-wider">NETWORK STATUS</p>
                <p className="text-lg font-bold text-[#34d399] mt-2 font-mono drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]">NOMINAL</p>
              </div>
              <span className="material-symbols-outlined text-4xl text-[#34d399] drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]">wifi</span>
            </div>
          </section>

          {/* Hardware Grid (Span 12) */}
          <section className="md:col-span-12 mt-8">
            <h3 className="text-xs text-[#22d3ee] mb-4 uppercase tracking-widest border-b-4 border-[#22d3ee] pb-2 inline-block shadow-[4px_4px_0px_0px_rgba(77,251,255,0.2)]">
              Hardware Nodes
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-4">
              {/* Card 1 */}
              <div className="brutal-card p-4 border-4 border-[#34d399] shadow-[4px_4px_0_#34d399] hover:-translate-y-1 hover:shadow-[6px_6px_0_#34d399] transition-all cursor-pointer group bg-[#0c1324] relative">
                <div className="flex justify-between items-start mb-4">
                  <span className="material-symbols-outlined text-[#34d399] border-2 border-[#34d399] p-1">router</span>
                  <span className="px-2 py-1 bg-[#34d399] text-[#0c1324] text-[10px] font-bold">ONLINE</span>
                </div>
                <h4 className="text-sm font-bold text-[#dce1fb]">AP-Sector-Alpha</h4>
                <p className="text-[10px] text-[#bbc9cd] mt-1 uppercase">WiFi Access Point</p>
                <div className="mt-4 pt-4 border-t-2 border-dashed border-[#34d399] flex justify-between text-xs">
                  <span className="text-[#dce1fb]">CLIENTS:</span>
                  <span className="text-[#34d399] font-bold text-shadow-neon">1,204</span>
                </div>
              </div>

              {/* Card 2 */}
              <div className="brutal-card p-4 border-4 border-[#f59e0b] shadow-[4px_4px_0_#f59e0b] hover:-translate-y-1 hover:shadow-[6px_6px_0_#f59e0b] transition-all cursor-pointer group bg-[#0c1324] relative">
                <div className="flex justify-between items-start mb-4">
                  <span className="material-symbols-outlined text-[#f59e0b] border-2 border-[#f59e0b] p-1">nfc</span>
                  <span className="px-2 py-1 bg-[#f59e0b] text-[#0c1324] text-[10px] font-bold animate-pulse">WARN</span>
                </div>
                <h4 className="text-sm font-bold text-[#dce1fb]">Turnstile-Gate-3</h4>
                <p className="text-[10px] text-[#bbc9cd] mt-1 uppercase">RFID Scanner</p>
                <div className="mt-4 pt-4 border-t-2 border-dashed border-[#f59e0b] flex justify-between text-xs">
                  <span className="text-[#dce1fb]">LATENCY:</span>
                  <span className="text-[#f59e0b] font-bold">450ms</span>
                </div>
              </div>

              {/* Card 3 */}
              <div className="brutal-card p-4 border-4 border-[#34d399] shadow-[4px_4px_0_#34d399] hover:-translate-y-1 hover:shadow-[6px_6px_0_#34d399] transition-all cursor-pointer group bg-[#0c1324] relative">
                <div className="flex justify-between items-start mb-4">
                  <span className="material-symbols-outlined text-[#34d399] border-2 border-[#34d399] p-1">tv</span>
                  <span className="px-2 py-1 bg-[#34d399] text-[#0c1324] text-[10px] font-bold">ONLINE</span>
                </div>
                <h4 className="text-sm font-bold text-[#dce1fb]">Sign-Concourse-B</h4>
                <p className="text-[10px] text-[#bbc9cd] mt-1 uppercase">Digital Signage</p>
                <div className="mt-4 pt-4 border-t-2 border-dashed border-[#34d399] flex justify-between text-xs">
                  <span className="text-[#dce1fb]">SYNC:</span>
                  <span className="text-[#34d399] font-bold">IN-SYNC</span>
                </div>
              </div>

              {/* Card 4 (Offline) */}
              <div className="brutal-card p-4 border-4 border-[#f43f5e] shadow-[4px_4px_0_#f43f5e] bg-[#0c1324] hover:-translate-y-1 hover:shadow-[6px_6px_0_#f43f5e] transition-all cursor-pointer group relative overflow-hidden">
                <div
                  className="absolute inset-0 opacity-30 pointer-events-none"
                  style={{
                    backgroundImage: `url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMSI+PC9yZWN0Pgo8cGF0aCBkPSJNMCAwTDggOFpNOCAwTDAgOFoiIHN0cm9rZT0iI2ZmMDBmZiIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIj48L3BhdGg+Cjwvc3ZnPg==")`
                  }}
                ></div>
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <span className="material-symbols-outlined text-[#f43f5e] border-2 border-[#f43f5e] p-1 bg-[#0c1324]">videocam_off</span>
                  <span className="px-2 py-1 bg-[#f43f5e] text-[#0c1324] text-[10px] font-bold shadow-[0_0_10px_rgba(244,63,94,0.8)]">OFFLINE</span>
                </div>
                <h4 className="text-sm font-bold text-[#f43f5e] relative z-10 drop-shadow-[0_0_5px_rgba(244,63,94,0.5)]">Cam-VIP-Entrance</h4>
                <p className="text-[10px] text-[#bbc9cd] mt-1 uppercase relative z-10 bg-[#0c1324] inline-block px-1 border border-[#1e293b]">Security Camera</p>
                <div className="mt-4 pt-4 border-t-4 border-[#f43f5e] flex justify-between text-xs relative z-10">
                  <span className="text-[#dce1fb] bg-[#0c1324] px-1">STATUS:</span>
                  <span className="text-[#f43f5e] font-bold text-base drop-shadow-[0_0_5px_rgba(244,63,94,0.8)]">FAIL</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* BottomNavBar (Mobile) */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 md:hidden bg-[#070d1f] border-t-4 border-[#22d3ee] shadow-[0_-4px_0px_0px_rgba(77,251,255,0.5)] font-sans">
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase p-2 border-2 border-transparent" href="/overview">
          <span className="material-symbols-outlined mb-1">map</span>
          MAP
        </a>
        <a className="flex flex-col items-center justify-center bg-[#22d3ee] text-[#001f25] py-2 px-4 transition-transform active:scale-90 text-[10px] font-bold shadow-[2px_2px_0_#22d3ee] border-2 border-[#001f25] uppercase" href="#">
          <span className="material-symbols-outlined mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>router</span>
          INFRA
        </a>
        <a className="flex flex-col items-center justify-center text-[#f43f5e] hover:bg-[#f43f5e] hover:text-[#0c1324] transition-colors active:scale-90 text-[10px] uppercase p-2 border-2 border-transparent" href="#">
          <span className="material-symbols-outlined mb-1">emergency</span>
          SOS
        </a>
        <a className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase p-2 border-2 border-transparent" href="/">
          <span className="material-symbols-outlined mb-1">person</span>
          USER
        </a>
      </nav>
    </div>
  );
}
