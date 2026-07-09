'use client';

import React, { useState } from 'react';

export default function FanPortal() {
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(5);
  const [sosDispatched, setSosDispatched] = useState(false);
  const [countdownTimer, setCountdownTimer] = useState<NodeJS.Timeout | null>(null);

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
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-8 h-16 bg-[#151b2d] border-b-4 border-[#22d3ee] shadow-[0_4px_0_0_#00f3ff] font-sans">
        <div className="text-xl font-black text-[#22d3ee] uppercase tracking-tighter">ArenaOS</div>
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
      <main className="pt-24 px-4 md:px-8 mx-auto max-w-7xl w-full grid grid-cols-4 md:grid-cols-12 gap-6 flex-grow">
        {/* Search Header */}
        <div className="col-span-4 md:col-span-12 mb-4">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#22d3ee]">
              search
            </span>
            <input
              className="w-full bg-[#191f31] border-2 border-[#22d3ee] rounded-none py-3 pl-10 pr-4 text-[#dce1fb] focus:outline-none focus:border-[#22d3ee] focus:ring-0 transition-all placeholder-[#bbc9cd] shadow-[4px_4px_0_0_#00f3ff] text-xs font-bold"
              placeholder="Search gates, concessions..."
              type="text"
            />
          </div>
        </div>

        {/* Dynamic Alerts Banner */}
        <div className="col-span-4 md:col-span-12 mb-4">
          <div className="bg-[#0f172a]/50 backdrop-blur-md border-2 border-[#f59e0b] rounded-none p-4 flex items-start gap-3 shadow-[4px_4px_0_0_#f59e0b]">
            <span className="material-symbols-outlined text-[#f59e0b] mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>
              warning
            </span>
            <div>
              <h3 className="text-xs text-[#f59e0b] mb-1 uppercase tracking-wider font-bold">Heavy Traffic Alert</h3>
              <p className="text-sm text-[#dce1fb] font-sans">Expect 15min delays at Gate C due to high volume. Consider using Gate A or D.</p>
            </div>
          </div>
        </div>

        {/* Match Ticket Card */}
        <div className="col-span-4 md:col-span-8 lg:col-span-6 mb-4">
          <div className="bg-[#23293c]/80 backdrop-blur-md border-4 border-[#22d3ee] rounded-none overflow-hidden flex flex-col h-full relative shadow-[8px_8px_0_0_#00f3ff]">
            {/* Ticket Header Image */}
            <div className="h-32 w-full relative border-b-4 border-[#22d3ee]">
              <img
                className="w-full h-full object-cover absolute inset-0"
                alt="Sports arena illuminated by cyan and deep blue floodlights."
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA3lBwurvBPIFD5XwKBIbaFO_xPIiRBT25J0AQckydHfO5VLBNCO96ND0gSNFhv-fkHi30CE5S0ONZhPUQcCN-TM16B04xW1HWvmLet5_lmtEJjzqzchicn8KyY_N4Jvi6egAgzTDBb_l4Hu1Gb97QEIpeiBNobtyVE7aaeg3YiaWU5mbWeISNrWAB_B1ARRJY4pHgYDNYi2Kk3_NpjtBLQRDaXzLFpWX5W5zYoOM-EQHKNpXi1rqazffy-cRJTFhyxDpXhG8-leuqa"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#23293c] to-transparent"></div>
              <div className="absolute bottom-4 left-4 z-10 font-sans">
                <span className="text-[10px] font-bold bg-[#22d3ee] text-[#070d1f] px-2 py-1 rounded-none border-2 border-[#070d1f] uppercase shadow-[2px_2px_0_0_#070d1f]">
                  Active Pass
                </span>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col font-sans">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-xl font-bold text-[#22d3ee] mb-1 uppercase tracking-tight font-mono">Championship Finals</h2>
                  <p className="text-xs text-[#bbc9cd]">Main Event • 20:00 Local</p>
                </div>
                <span className="material-symbols-outlined text-[#22d3ee]">confirmation_number</span>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-8 font-mono">
                <div>
                  <p className="text-[10px] font-bold text-[#22d3ee] mb-1 uppercase">Section</p>
                  <p className="text-base font-bold text-[#dce1fb]">102</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#22d3ee] mb-1 uppercase">Row</p>
                  <p className="text-base font-bold text-[#dce1fb]">B</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#22d3ee] mb-1 uppercase">Seat</p>
                  <p className="text-base font-bold text-[#22d3ee]">12</p>
                </div>
              </div>
              {/* Simulated Barcode/NFC */}
              <div className="mt-auto font-mono">
                <div className="bg-[#0c1324] p-4 border-2 border-[#22d3ee] rounded-none flex flex-col items-center justify-center cursor-pointer hover:bg-[#22d3ee]/10 transition-colors group shadow-[4px_4px_0_0_#00f3ff]">
                  <span className="material-symbols-outlined text-[#22d3ee] text-4xl mb-2">contactless</span>
                  <p className="text-[10px] text-[#22d3ee] text-center uppercase tracking-wider font-bold">Tap or Scan at Gate</p>
                  <div className="w-full h-12 flex gap-1 mt-3 opacity-80 justify-center">
                    <div className="w-1 bg-[#22d3ee] h-full"></div>
                    <div className="w-2 bg-[#22d3ee] h-full"></div>
                    <div className="w-1 bg-[#22d3ee] h-full"></div>
                    <div className="w-3 bg-[#22d3ee] h-full"></div>
                    <div className="w-1 bg-[#22d3ee] h-full"></div>
                    <div className="w-2 bg-[#22d3ee] h-full"></div>
                    <div className="w-1 bg-[#22d3ee] h-full"></div>
                    <div className="w-4 bg-[#22d3ee] h-full"></div>
                    <div className="w-1 bg-[#22d3ee] h-full"></div>
                    <div className="w-2 bg-[#22d3ee] h-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Widgets Column */}
        <div className="col-span-4 md:col-span-4 lg:col-span-6 grid grid-cols-2 gap-4 content-start">
          {/* Weather Widget */}
          <div className="col-span-2 sm:col-span-1 md:col-span-2 lg:col-span-1 bg-[#0f172a]/50 backdrop-blur-md border-2 border-[#22d3ee] rounded-none p-4 shadow-[4px_4px_0_0_#00f3ff]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold text-[#22d3ee] uppercase">Local Conditions</span>
              <span className="material-symbols-outlined text-[#22d3ee]">partly_cloudy_day</span>
            </div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-4xl font-extrabold text-[#dce1fb]">24°</span>
              <span className="text-[10px] text-[#bbc9cd] uppercase font-bold">Clear</span>
            </div>
            <div className="flex gap-4 text-xs font-bold text-[#dce1fb]">
              <div>
                <p className="text-[10px] text-[#22d3ee] uppercase">Wind</p>
                <p>12 km/h</p>
              </div>
              <div>
                <p className="text-[10px] text-[#22d3ee] uppercase">Humidity</p>
                <p>45%</p>
              </div>
            </div>
          </div>

          {/* Travel Widget */}
          <div className="col-span-2 sm:col-span-1 md:col-span-2 lg:col-span-1 bg-[#0f172a]/50 backdrop-blur-md border-2 border-[#22d3ee] rounded-none p-4 shadow-[4px_4px_0_0_#00f3ff]">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold text-[#22d3ee] uppercase">Transit</span>
              <span className="material-symbols-outlined text-[#22d3ee]">subway</span>
            </div>
            <div className="space-y-3 text-xs font-bold">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-none bg-[#34d399] border border-[#dce1fb]"></div>
                  <span className="uppercase">Line Red</span>
                </div>
                <span className="text-[#22d3ee]">5 min</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-none bg-[#f59e0b] border border-[#dce1fb]"></div>
                  <span className="uppercase">Line Blue</span>
                </div>
                <span className="text-[#22d3ee]">12 min</span>
              </div>
            </div>
            <a href="/overview" className="w-full block text-center mt-4 py-2 bg-transparent border-2 border-[#22d3ee] text-[#22d3ee] text-xs font-bold rounded-none hover:bg-[#22d3ee] hover:text-[#070d1f] transition-colors uppercase shadow-[2px_2px_0_0_#00f3ff]">
              View Map
            </a>
          </div>
        </div>
      </main>

      {/* Floating SOS Button Trigger */}
      <div className="fixed bottom-24 right-4 z-[60] md:bottom-8 md:right-8">
        <button
          onClick={triggerSOS}
          aria-label="Emergency SOS"
          className="w-16 h-16 bg-[#070d1f] text-[#ff00ff] rounded-none flex items-center justify-center shadow-[4px_4px_0_0_#ff00ff] border-4 border-[#ff00ff] hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all animate-pulse"
        >
          <span className="material-symbols-outlined text-3xl font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
            emergency
          </span>
        </button>
      </div>

      {/* SOS Modal Overlay */}
      {showSOSModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#070d1f] border-4 border-[#ff00ff] p-6 shadow-[8px_8px_0_#ff00ff] text-center space-y-6">
            <div className="mx-auto h-16 w-16 bg-[#ff00ff]/10 border-4 border-[#ff00ff] rounded-none flex items-center justify-center text-[#ff00ff] animate-ping">
              <span className="material-symbols-outlined text-3xl font-bold">phone_in_talk</span>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Emergency SOS Active</h3>
              <p className="text-xs text-[#bbc9cd] leading-relaxed">
                {!sosDispatched
                  ? `Transmitting your GPS location coordinates to Stadium Operations Command... (${sosCountdown}s)`
                  : 'Medical and Security teams have been dispatched to your location.'}
              </p>
            </div>

            {sosDispatched && (
              <div className="bg-[#ff00ff]/10 border-2 border-[#ff00ff] p-4 text-left space-y-2 font-mono">
                <div className="flex items-center space-x-2 text-[#ff00ff] font-bold text-xs">
                  <span className="material-symbols-outlined text-base">check</span>
                  <span>RESPONDER DISPATCHED</span>
                </div>
                <div className="text-[10px] text-[#dce1fb] leading-relaxed uppercase">
                  - Team: First Aid Medic Team #4<br />
                  - Est. Arrival: 2 minutes 45 seconds<br />
                  - Instructions: Remain where you are.
                </div>
              </div>
            )}

            <button
              onClick={cancelSOS}
              className="w-full py-3 bg-[#1e293b] border-2 border-[#ff00ff] text-xs font-bold text-[#dce1fb] hover:bg-[#ff00ff] hover:text-[#0c1324] transition-colors uppercase flex items-center justify-center gap-2 shadow-[4px_4px_0_#1e293b]"
            >
              <span className="material-symbols-outlined text-base">close</span>
              <span>Cancel SOS Alert</span>
            </button>
          </div>
        </div>
      )}

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 md:hidden bg-[#2e3447]/90 backdrop-blur-xl border-t-4 border-[#22d3ee] shadow-[0_-4px_0_0_#00f3ff] font-sans">
        <a href="/overview" className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase font-bold">
          <span className="material-symbols-outlined mb-1">map</span>
          Live Map
        </a>
        <a href="/volunteer" className="flex flex-col items-center justify-center bg-[#22d3ee] text-[#070d1f] border-2 border-[#070d1f] rounded-none py-2 px-4 transition-transform active:scale-90 shadow-[2px_2px_0_0_#00f3ff] text-[10px] uppercase font-bold">
          <span className="material-symbols-outlined mb-1">assignment</span>
          Tasks
        </a>
        <button onClick={triggerSOS} className="flex flex-col items-center justify-center text-[#ff00ff] hover:text-white transition-transform active:scale-90 text-[10px] uppercase font-bold">
          <span className="material-symbols-outlined mb-1">emergency</span>
          SOS
        </button>
        <a href="/" className="flex flex-col items-center justify-center text-[#bbc9cd] hover:text-[#22d3ee] transition-transform active:scale-90 text-[10px] uppercase font-bold">
          <span className="material-symbols-outlined mb-1">person</span>
          Profile
        </a>
      </nav>
    </div>
  );
}
