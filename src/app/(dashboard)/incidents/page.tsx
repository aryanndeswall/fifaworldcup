'use client';

import React, { useState, useEffect } from 'react';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([
    {
      id: 'INC-8492',
      title: 'Severe Crowd Crush Risk',
      location: 'Zone 4 - Main Entrance Delta',
      time: 'Reported 2m ago',
      severity: 'Critical Severity',
      desc: 'Surge of fans overwhelming Gates 12-14. Density exceeds safe operational limits (4.2 pax/sqm). Immediate diversion required to prevent crush injuries.',
      resolved: false,
      mapImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDypvZ9HzjQl3QDCbitLr2hwa8SbyZ9vtUSLucsDKaVikzAxICI5fzc1KijXPSkXjlw_4mLOhzTbcjIiBlZZV6j0_wWrcYxZBmnp684q99wQgZ9hGfnuZdsfmIZGjhA9WwQYohHzu6VDRrcVCKqc2n7MUMdgpfuxd1z7sT6lf6piAhtatg8q1z8bp2r0RbV2oBBatUpjErrr4nl_Ivhs3t5gXd11PtwwZGw0tQlZis-U0rkC-HADSXZ4-eP7LtIDXLvXSd9uLDFS1Z7',
      protocols: [
        { label: 'Deploy Barricade Line Alpha', sub: 'Equip Heavy Barriers', checked: false },
        { label: 'Route Traffic to Gate 18', sub: 'Use Megaphone - High Volume', checked: false },
        { label: 'Establish Medical Triage Path', sub: 'Clear 5m Corridor', checked: false }
      ]
    }
  ]);

  const [activeIncidentId, setActiveIncidentId] = useState('INC-8492');
  const activeIncident = incidents.find(inc => inc.id === activeIncidentId) || incidents[0];

  const [aiAnalysis, setAiAnalysis] = useState('');
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  useEffect(() => {
    const fetchAnalysis = async () => {
      setLoadingAnalysis(true);
      setAiAnalysis('');
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${apiBase}/api/v1/ai/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ incident_id: activeIncidentId })
        });
        if (res.ok) {
          const data = await res.json();
          setAiAnalysis(data.summary);
        } else {
          setAiAnalysis('AI Analyzer: Failed to retrieve analysis summary.');
        }
      } catch (err) {
        setAiAnalysis('AI Analyzer: Connection to backend failed.');
      } finally {
        setLoadingAnalysis(false);
      }
    };

    fetchAnalysis();
  }, [activeIncidentId]);

  const handleResolveIncident = (id: string) => {
    setIncidents(prevIncidents => prevIncidents.map(inc => 
      inc.id === id ? { ...inc, resolved: true } : inc
    ));
  };

  const handleToggleProtocol = (incId: string, protIndex: number) => {
    setIncidents(prevIncidents => prevIncidents.map(inc => {
      if (inc.id === incId) {
        const updated = [...inc.protocols];
        updated[protIndex] = { ...updated[protIndex], checked: !updated[protIndex].checked };
        return { ...inc, protocols: updated };
      }
      return inc;
    }));
  };

  return (
    <div className="bg-transparent text-[#dce1fb] font-mono min-h-screen flex">
      {/* SideNavBar (Desktop Layout) */}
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
          {/* Active Tab */}
          <a className="flex items-center gap-3 px-4 py-3 bg-[#22d3ee] text-[#00363e] border-r-4 border-[#22d3ee] font-bold rounded" href="/incidents">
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
          <a className="flex items-center gap-3 px-4 py-3 text-[#bbc9cd] hover:text-[#dce1fb] hover:bg-[#2e3447]/30 transition-all duration-200" href="/configuration">
            <span className="material-symbols-outlined text-[20px]">settings</span>
            <span className="text-sm font-bold">Configuration</span>
          </a>
        </div>
      </nav>

      {/* TopAppBar (Mobile) */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 h-16 bg-[#151b2d] border-b-2 border-[#1e293b] md:hidden font-sans">
        <a className="text-[#bbc9cd] hover:text-[#22d3ee] p-2 rounded-lg" href="/overview">
          <span className="material-symbols-outlined">arrow_back</span>
        </a>
        <span className="text-sm font-bold text-[#22d3ee] font-mono">{activeIncident.id}</span>
        <div className="w-10"></div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow pt-20 md:pt-8 px-6 md:px-8 md:ml-64 pb-24 flex flex-col gap-6">
        <header className="border-b-2 border-[#1e293b] pb-4 hidden md:block font-sans">
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">Active Incidents Log</h2>
          <p className="text-xs text-[#bbc9cd] mt-2 font-mono">Incident Dispatch Controls & Security Status</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Incident List (Desktop only) */}
          <div className="lg:col-span-4 hidden lg:flex flex-col gap-2">
            <div className="text-[10px] font-bold text-[#bbc9cd] uppercase tracking-wider mb-2 font-mono">Incident Feed</div>
            {incidents.map(inc => (
              <div 
                key={inc.id}
                onClick={() => setActiveIncidentId(inc.id)}
                className={`p-4 border-2 rounded cursor-pointer transition-colors bg-[#0f172a]/30 ${
                  activeIncidentId === inc.id ? 'border-[#f43f5e]' : 'border-[#1e293b] hover:border-[#bbc9cd]'
                }`}
              >
                <div className="flex justify-between items-center mb-2 font-mono">
                  <span className="text-xs font-bold text-[#f43f5e] uppercase">{inc.severity}</span>
                  <span className="text-[10px] text-[#bbc9cd]">{inc.id}</span>
                </div>
                <h4 className="text-sm font-bold text-white uppercase font-sans">{inc.title}</h4>
                <p className="text-[10px] text-[#bbc9cd] mt-2 font-mono">{inc.location}</p>
                {inc.resolved && (
                  <span className="mt-2 inline-block text-[9px] font-bold text-[#34d399] uppercase tracking-wide border border-[#34d399] px-2 py-0.5 rounded">RESOLVED</span>
                )}
              </div>
            ))}
          </div>

          {/* Active Incident Details Card */}
          <div className="lg:col-span-8 flex flex-col gap-6 w-full">
            {/* Severity Banner */}
            <div className="bg-[#0f172a]/50 backdrop-blur-md border-2 border-[#f43f5e] p-4 rounded-lg flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="bg-[#f43f5e] text-[#070d1f] font-mono text-[10px] font-bold px-2 py-1 rounded-sm uppercase tracking-widest">
                  {activeIncident.severity}
                </span>
                <span className="text-[#f43f5e] flex items-center">
                  <span className="material-symbols-outlined text-sm">warning</span>
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black text-white font-sans uppercase tracking-tight">{activeIncident.title}</h1>
              <p className="text-xs text-[#bbc9cd] font-mono">{activeIncident.location} • {activeIncident.time}</p>
            </div>

            {/* Map Snippet */}
            <div className="rounded-lg overflow-hidden border-2 border-[#1e293b] h-48 relative bg-[#0c1324]">
              <img className="w-full h-full object-cover" src={activeIncident.mapImage} alt="Incident Map Feed" />
              <div className="absolute bottom-2 right-2 bg-[#191f31]/80 backdrop-blur-sm border-2 border-[#1e293b] px-2 py-1 rounded">
                <span className="text-[9px] font-bold text-[#bbc9cd] font-mono uppercase tracking-wider">SAT FEED LIVE</span>
              </div>
            </div>

            {/* Situation Report */}
            <div className="bg-[#0f172a]/50 backdrop-blur-md border-2 border-[#1e293b] p-4 rounded-lg">
              <h2 className="text-[10px] font-bold text-[#bbc9cd] uppercase mb-2 border-b border-[#1e293b] pb-1">SITUATION REPORT</h2>
              <p className="text-xs md:text-sm text-white font-mono leading-relaxed mb-4">{activeIncident.desc}</p>
              
              <h2 className="text-[10px] font-bold text-[#22d3ee] uppercase mb-2 border-b border-[#1e293b] pb-1 mt-4">AI DIAGNOSTIC SUMMARY</h2>
              {loadingAnalysis ? (
                <p className="text-xs text-[#bbc9cd] font-mono animate-pulse">Running Gemini analysis model...</p>
              ) : (
                <p className="text-xs text-[#22d3ee] font-mono leading-relaxed">{aiAnalysis}</p>
              )}
            </div>

            {/* Action Checklist */}
            <div className="bg-[#0f172a]/50 backdrop-blur-md border-2 border-[#1e293b] p-4 rounded-lg flex flex-col gap-3">
              <h2 className="text-[10px] font-bold text-[#bbc9cd] uppercase mb-1 border-b border-[#1e293b] pb-1">REQUIRED PROTOCOLS</h2>
              {activeIncident.protocols.map((protocol, i) => (
                <label 
                  key={i} 
                  className={`flex items-start gap-3 p-3 bg-[#191f31] rounded border-2 border-[#1e293b] hover:border-[#22d3ee] cursor-pointer transition-colors group ${
                    protocol.checked ? 'border-[#34d399]/50' : ''
                  }`}
                >
                  <input
                    className="mt-1 w-5 h-5 rounded-sm border-2 border-[#859397] bg-[#0c1324] checked:bg-[#34d399] checked:border-[#34d399] focus:ring-0 text-[#34d399] transition-all"
                    type="checkbox"
                    checked={protocol.checked}
                    onChange={() => handleToggleProtocol(activeIncident.id, i)}
                  />
                  <div className="flex flex-col font-mono">
                    <span className="text-xs font-bold text-white group-hover:text-[#22d3ee] transition-colors">{protocol.label}</span>
                    <span className="text-[9px] text-[#bbc9cd] mt-1">{protocol.sub}</span>
                  </div>
                </label>
              ))}
            </div>

            {/* Resolve Action Button */}
            <div className="w-full">
              <button
                onClick={() => handleResolveIncident(activeIncident.id)}
                disabled={activeIncident.resolved}
                className={`w-full font-bold font-sans py-4 rounded-lg border-2 flex justify-center items-center gap-2 transition-all active:scale-95 text-sm uppercase ${
                  activeIncident.resolved 
                    ? 'bg-[#34d399]/20 border-[#34d399]/30 text-[#34d399] cursor-not-allowed'
                    : 'bg-[#f43f5e] hover:bg-rose-400 border-[#f43f5e] text-[#070d1f] shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                }`}
              >
                <span className="material-symbols-outlined">check_circle</span>
                {activeIncident.resolved ? 'INCIDENT RESOLVED' : 'RESOLVE INCIDENT'}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* BottomNavBar (Mobile Layout) */}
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
