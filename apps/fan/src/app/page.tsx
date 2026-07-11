'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTelemetry } from '@/hooks/useTelemetry';

export default function FanPortal() {
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(5);
  const [sosDispatched, setSosDispatched] = useState(false);
  const [countdownTimer, setCountdownTimer] = useState<NodeJS.Timeout | null>(null);

  const { snapshot, connected, error } = useTelemetry();

  const triggerSOS = () => {
    setShowSOSModal(true);
    setSosCountdown(5);
    setSosDispatched(false);

    // Simulated countdown
    const timer = setInterval(() => {
      setSosCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setSosDispatched(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    setCountdownTimer(timer);
  };

  const cancelSOS = () => {
    if (countdownTimer) {
      clearInterval(countdownTimer);
    }
    setShowSOSModal(false);
    setSosDispatched(false);
  };

  return (
    <div className="bg-transparent text-[#dce1fb] font-mono min-h-screen antialiased pb-[100px] md:pb-8 flex flex-col relative select-none">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-6 h-16 bg-[#0c1324]/60 backdrop-blur-md border-b border-[#00f3ff]/30 shadow-neon-cyan font-sans glass-panel">
        <div className="flex flex-col">
          <div className="text-lg font-black text-[#00f3ff] uppercase tracking-tighter drop-shadow-[0_0_8px_rgba(0,243,255,0.3)]">
            ArenaOS
          </div>
          {/* Connection status */}
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-[#34d399] animate-pulse' : 'bg-[#f43f5e]'}`}></span>
            <span className="text-[9px] uppercase font-bold tracking-widest text-[#859397]">
              {connected ? 'Live Telemetry' : error ? 'Connection Lost' : 'Connecting...'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.025 }}
            whileTap={{ scale: 0.975 }}
            aria-label="Notifications"
            className="p-2 border border-transparent hover:border-[#00f3ff] hover:bg-[#00f3ff]/10 text-[#00f3ff] flex items-center justify-center glass-panel"
          >
            <span className="material-symbols-outlined text-lg">notifications</span>
            <span className="sr-only">Notifications</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.025 }}
            whileTap={{ scale: 0.975 }}
            aria-label="Settings"
            className="p-2 border border-transparent hover:border-[#00f3ff] hover:bg-[#00f3ff]/10 text-[#00f3ff] flex items-center justify-center glass-panel"
          >
            <span className="material-symbols-outlined text-lg">settings</span>
            <span className="sr-only">Settings</span>
          </motion.button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="pt-24 px-4 mx-auto max-w-lg w-full flex flex-col gap-4 flex-grow font-sans">
        
        {/* Search Header */}
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#00f3ff]">
            search
          </span>
          <input
            className="w-full bg-[#0c1324]/60 backdrop-blur-md border border-[#00f3ff]/50 rounded-none py-3 pl-10 pr-4 text-[#dce1fb] focus:outline-none focus:border-[#00f3ff] focus:ring-1 focus:ring-[#00f3ff] transition-all placeholder-[#859397] glass-panel shadow-neon-cyan text-xs font-bold"
            placeholder="Search gates, concessions..."
            type="text"
          />
        </div>

        {/* Telemetry Connection Error Banner */}
        {error && (
          <div className="bg-[#0c1324]/60 backdrop-blur-md border border-[#f43f5e] rounded-none p-4 flex items-start gap-3 shadow-neon-pink glass-panel animate-pulse">
            <span className="material-symbols-outlined text-[#f43f5e] mt-0.5">error</span>
            <div>
              <h3 className="text-xs text-[#f43f5e] mb-1 uppercase tracking-wider font-bold">System Connection Interrupted</h3>
              <p className="text-sm text-[#dce1fb] font-sans">{error}</p>
            </div>
          </div>
        )}

        {/* Dynamic Alerts Banner */}
        {snapshot?.globalStats.activeAlerts && snapshot.globalStats.activeAlerts > 0 ? (
          <div className="bg-[#0c1324]/60 backdrop-blur-md border border-[#ff00ff] rounded-none p-4 flex items-start gap-3 shadow-neon-pink glass-panel">
            <span className="material-symbols-outlined text-[#ff00ff] mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>
              warning
            </span>
            <div>
              <h3 className="text-xs text-[#ff00ff] mb-1 uppercase tracking-wider font-bold">Heavy Traffic Alert</h3>
              <p className="text-sm text-[#dce1fb] font-sans">
                Expect 15min delays at Gate C due to high volume. Consider using Gate A or D.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-[#0c1324]/60 backdrop-blur-md border border-[#34d399]/50 rounded-none p-4 flex items-start gap-3 shadow-neon-cyan glass-panel">
            <span className="material-symbols-outlined text-[#34d399] mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
            <div>
              <h3 className="text-xs text-[#34d399] mb-1 uppercase tracking-wider font-bold">All Routes Clear</h3>
              <p className="text-sm text-[#dce1fb] font-sans">Stadium turnstiles and sectors are flowing normally.</p>
            </div>
          </div>
        )}

        {/* Routing & Wayfinding Card */}
        <div className="bg-[#0c1324]/60 backdrop-blur-md border border-[#00f3ff]/50 rounded-none p-4 shadow-neon-cyan glass-panel space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-[#00f3ff] uppercase tracking-wider">Wayfinding & Routing</span>
            <span className="material-symbols-outlined text-[#00f3ff] text-lg">directions</span>
          </div>
          {snapshot?.globalStats.activeAlerts && snapshot.globalStats.activeAlerts > 0 ? (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-white uppercase font-sans">Active Redirections</h3>
              <ul className="space-y-1.5">
                {snapshot.zones
                  .filter(z => z.congestionLevel === 'congested' || z.congestionLevel === 'critical')
                  .map(z => (
                    <li key={z.id} className="flex justify-between items-center text-xs p-2 bg-[#0c1324]/80 border border-[#ff00ff]/30 glass-panel font-mono">
                      <span className="text-[#dce1fb]">{z.name}</span>
                      <span className="text-[#ff00ff] font-bold uppercase">{z.congestionLevel} ({z.percentFull}%)</span>
                    </li>
                  ))}
              </ul>
            </div>
          ) : (
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white uppercase font-sans font-sans">No active incidents</h3>
              <p className="text-xs text-[#859397] font-sans leading-relaxed">
                All turnstiles and zones are operating within safe occupancy limits. Use the AI Command Gateway to simulate new incidents.
              </p>
            </div>
          )}
        </div>

        {/* Match Ticket Card */}
        <div className="bg-[#0c1324]/60 backdrop-blur-md border border-[#00f3ff]/50 rounded-none overflow-hidden flex flex-col relative shadow-neon-cyan glass-panel">
          {/* Ticket Header Image */}
          <div className="h-32 w-full relative border-b border-[#00f3ff]/30">
            <img
              className="w-full h-full object-cover absolute inset-0"
              alt="Sports arena illuminated by cyan and deep blue floodlights."
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuA3lBwurvBPIFD5XwKBIbaFO_xPIiRBT25J0AQckydHfO5VLBNCO96ND0gSNFhv-fkHi30CE5S0ONZhPUQcCN-TM16B04xW1HWvmLet5_lmtEJjzqzchicn8KyY_N4Jvi6egAgzTDBb_l4Hu1Gb97QEIpeiBNobtyVE7aaeg3YiaWU5mbWeISNrWAB_B1ARRJY4pHgYDNYi2Kk3_NpjtBLQRDaXzLFpWX5W5zYoOM-EQHKNpXi1rqazffy-cRJTFhyxDpXhG8-leuqa"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c1324] to-transparent"></div>
            <div className="absolute bottom-4 left-4 z-10 font-sans">
              <span className="text-[10px] font-bold bg-[#00f3ff] text-[#070d1f] px-2 py-1 rounded-none border border-[#070d1f] uppercase shadow-neon-cyan">
                Active Pass
              </span>
            </div>
          </div>
          <div className="p-4 flex-1 flex flex-col font-sans space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-lg font-bold text-[#00f3ff] mb-0.5 uppercase tracking-tight font-mono">Championship Finals</h2>
                <p className="text-xs text-[#859397]">Main Event • 20:00 Local</p>
              </div>
              <span className="material-symbols-outlined text-[#00f3ff]">confirmation_number</span>
            </div>
            <div className="grid grid-cols-3 gap-4 font-mono">
              <div>
                <p className="text-[10px] font-bold text-[#00f3ff] mb-0.5 uppercase">Section</p>
                <p className="text-sm font-bold text-[#dce1fb]">102</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#00f3ff] mb-0.5 uppercase">Row</p>
                <p className="text-sm font-bold text-[#dce1fb]">B</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#00f3ff] mb-0.5 uppercase">Seat</p>
                <p className="text-sm font-bold text-[#00f3ff]">12</p>
              </div>
            </div>
            {/* Simulated Barcode/NFC */}
            <motion.div
              whileHover={{ scale: 1.025 }}
              whileTap={{ scale: 0.975 }}
              className="bg-[#0c1324]/80 p-4 border border-[#00f3ff]/50 rounded-none flex flex-col items-center justify-center cursor-pointer hover:bg-[#00f3ff]/10 transition-colors group shadow-neon-cyan glass-panel font-mono"
            >
              <span className="material-symbols-outlined text-[#00f3ff] text-3xl mb-1.5">contactless</span>
              <p className="text-[10px] text-[#00f3ff] text-center uppercase tracking-wider font-bold">Tap or Scan at Gate</p>
              <div className="w-full h-10 flex gap-1 mt-2.5 opacity-80 justify-center">
                <div className="w-1 bg-[#00f3ff] h-full"></div>
                <div className="w-2 bg-[#00f3ff] h-full"></div>
                <div className="w-1 bg-[#00f3ff] h-full"></div>
                <div className="w-3 bg-[#00f3ff] h-full"></div>
                <div className="w-1 bg-[#00f3ff] h-full"></div>
                <div className="w-2 bg-[#00f3ff] h-full"></div>
                <div className="w-1 bg-[#00f3ff] h-full"></div>
                <div className="w-4 bg-[#00f3ff] h-full"></div>
                <div className="w-1 bg-[#00f3ff] h-full"></div>
                <div className="w-2 bg-[#00f3ff] h-full"></div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Widgets Panel */}
        <div className="grid grid-cols-2 gap-4">
          {/* Weather Widget */}
          <div className="col-span-1 bg-[#0c1324]/60 backdrop-blur-md border border-[#00f3ff]/50 rounded-none p-4 shadow-neon-cyan glass-panel">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-bold text-[#00f3ff] uppercase tracking-wider">Conditions</span>
              <span className="material-symbols-outlined text-[#00f3ff] text-lg">partly_cloudy_day</span>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-3xl font-extrabold text-[#dce1fb]">24°</span>
              <span className="text-[10px] text-[#859397] uppercase font-bold">Clear</span>
            </div>
            <div className="flex gap-4 text-xs font-bold text-[#dce1fb]">
              <div>
                <p className="text-[10px] text-[#00f3ff] uppercase">Wind</p>
                <p className="text-[11px]">12 km/h</p>
              </div>
              <div>
                <p className="text-[10px] text-[#00f3ff] uppercase">Humid</p>
                <p className="text-[11px]">45%</p>
              </div>
            </div>
          </div>

          {/* Travel Widget */}
          <div className="col-span-1 bg-[#0c1324]/60 backdrop-blur-md border border-[#00f3ff]/50 rounded-none p-4 shadow-neon-cyan glass-panel">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-bold text-[#00f3ff] uppercase tracking-wider">Transit</span>
              <span className="material-symbols-outlined text-[#00f3ff] text-lg">subway</span>
            </div>
            <div className="space-y-2.5 text-xs font-bold">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 bg-[#34d399] border border-[#dce1fb]/30"></div>
                  <span className="uppercase text-[11px]">Red Line</span>
                </div>
                <span className="text-[#00f3ff] text-[11px]">5 min</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 bg-[#f59e0b] border border-[#dce1fb]/30"></div>
                  <span className="uppercase text-[11px]">Blue Line</span>
                </div>
                <span className="text-[#00f3ff] text-[11px]">12 min</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Floating SOS Button Trigger */}
      <div className="fixed bottom-24 right-4 z-[60] md:bottom-8 md:right-8">
        <motion.button
          whileHover={{ scale: 1.025 }}
          whileTap={{ scale: 0.975 }}
          onClick={triggerSOS}
          aria-label="Emergency SOS"
          className="w-16 h-16 bg-[#0c1324]/90 text-[#ff00ff] rounded-none flex items-center justify-center shadow-neon-pink border border-[#ff00ff] transition-all glass-panel animate-pulse"
        >
          <span className="material-symbols-outlined text-3xl font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
            emergency
          </span>
        </motion.button>
      </div>

      {/* SOS Modal Overlay */}
      <AnimatePresence>
        {showSOSModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="w-full max-w-md bg-[#0c1324]/90 border border-[#ff00ff] p-6 shadow-neon-pink text-center space-y-6 glass-panel"
            >
              <div className="mx-auto h-16 w-16 bg-[#ff00ff]/10 border border-[#ff00ff] rounded-none flex items-center justify-center text-[#ff00ff] animate-ping">
                <span className="material-symbols-outlined text-3xl font-bold">phone_in_talk</span>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-white uppercase tracking-tight font-sans">Emergency SOS Active</h3>
                <p className="text-xs text-[#859397] leading-relaxed font-sans">
                  {!sosDispatched
                    ? `Transmitting your GPS location coordinates to Stadium Operations Command... (${sosCountdown}s)`
                    : 'Medical and Security teams have been dispatched to your location.'}
                </p>
              </div>

              {sosDispatched && (
                <div className="bg-[#0c1324]/80 border border-[#ff00ff]/50 p-4 text-left space-y-2 font-mono glass-panel">
                  <div className="flex items-center space-x-2 text-[#ff00ff] font-bold text-xs">
                    <span className="material-symbols-outlined text-base">check</span>
                    <span>RESPONDER DISPATCHED</span>
                  </div>
                  <div className="text-[10px] text-[#dce1fb] leading-relaxed uppercase font-sans">
                    - Team: First Aid Medic Team #4<br />
                    - Est. Arrival: 2 minutes 45 seconds<br />
                    - Instructions: Remain where you are.
                  </div>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.975 }}
                onClick={cancelSOS}
                className="w-full py-3 bg-[#1e293b] border border-[#ff00ff] text-xs font-bold text-[#dce1fb] hover:bg-[#ff00ff] hover:text-[#0c1324] transition-colors uppercase flex items-center justify-center gap-2 shadow-neon-pink glass-panel font-sans"
              >
                <span className="material-symbols-outlined text-base">close</span>
                <span>Cancel SOS Alert</span>
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 md:hidden bg-[#0c1324]/80 backdrop-blur-md border-t border-[#00f3ff]/30 shadow-neon-cyan glass-panel font-sans">
        <motion.a
          whileHover={{ scale: 1.025 }}
          whileTap={{ scale: 0.975 }}
          href="/overview"
          className="flex flex-col items-center justify-center text-[#859397] hover:text-[#00f3ff] text-[10px] uppercase font-bold"
        >
          <span className="material-symbols-outlined mb-1">map</span>
          Live Map
        </motion.a>
        <motion.a
          whileHover={{ scale: 1.025 }}
          whileTap={{ scale: 0.975 }}
          href="/volunteer"
          className="flex flex-col items-center justify-center bg-[#00f3ff]/20 text-[#00f3ff] border border-[#00f3ff] rounded-none py-1.5 px-3 shadow-neon-cyan text-[10px] uppercase font-bold glass-panel"
        >
          <span className="material-symbols-outlined mb-0.5">assignment</span>
          Tasks
        </motion.a>
        <motion.button
          whileHover={{ scale: 1.025 }}
          whileTap={{ scale: 0.975 }}
          onClick={triggerSOS}
          className="flex flex-col items-center justify-center text-[#ff00ff] hover:text-white text-[10px] uppercase font-bold"
        >
          <span className="material-symbols-outlined mb-1">emergency</span>
          SOS
        </motion.button>
        <motion.a
          whileHover={{ scale: 1.025 }}
          whileTap={{ scale: 0.975 }}
          href="/"
          className="flex flex-col items-center justify-center text-[#859397] hover:text-[#00f3ff] text-[10px] uppercase font-bold"
        >
          <span className="material-symbols-outlined mb-1">person</span>
          Profile
        </motion.a>
      </nav>
    </div>
  );
}
