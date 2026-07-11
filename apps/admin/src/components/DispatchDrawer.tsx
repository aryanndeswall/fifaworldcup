'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useIncidentStore, Incident } from '@/stores/useIncidentStore';

interface DispatchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitCommand?: (cmd: string) => Promise<void>;
  zones: Array<{ id: string; name: string }>;
}

export function DispatchDrawer({ isOpen, onClose, onSubmitCommand, zones }: DispatchDrawerProps) {
  const addIncident = useIncidentStore((state) => state.addIncident);
  
  // Custom manual incident dispatch fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'crowd' | 'security' | 'medical' | 'infrastructure'>('crowd');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [zoneId, setZoneId] = useState('');
  const [description, setDescription] = useState('');
  const [isDispatching, setIsDispatching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Command prompt input
  const [commandText, setCommandText] = useState('');
  const [isSubmittingCommand, setIsSubmittingCommand] = useState(false);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isDispatching) return;
    
    setIsDispatching(true);
    setMessage(null);

    try {
      const targetZoneId = zoneId || (zones[0]?.id ?? 'Zone A');
      const newIncident: Incident = {
        id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
        zoneId: targetZoneId,
        title: title.trim(),
        description: description.trim(),
        severity: severity,
        status: 'active',
        location: {
          latitude: 34.0522,
          longitude: -118.2437
        },
        reportedAt: new Date().toISOString(),
      };

      addIncident(newIncident);
      
      const simulatedPrompt = `Report a ${severity} ${category} incident titled "${title}" in ${targetZoneId}: ${description || 'No description provided.'}`;
      
      if (onSubmitCommand) {
        await onSubmitCommand(simulatedPrompt);
      } else {
        const res = await fetch('/api/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: simulatedPrompt }),
        });
        if (!res.ok) {
          throw new Error('Failed to dispatch to AI Command Gateway');
        }
      }

      // Reset form
      setTitle('');
      setDescription('');
      setMessage('Incident successfully dispatched!');
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      console.error(err);
      setMessage(`Error: ${err.message || 'Dispatch failed'}`);
    } finally {
      setIsDispatching(false);
    }
  };

  const handleCommandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandText.trim() || isSubmittingCommand) return;
    
    setIsSubmittingCommand(true);
    setMessage(null);

    try {
      if (onSubmitCommand) {
        await onSubmitCommand(commandText.trim());
      } else {
        const res = await fetch('/api/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: commandText.trim() }),
        });
        if (!res.ok) {
          throw new Error('Failed to submit command');
        }
      }
      setCommandText('');
      setMessage('Command executed successfully!');
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      console.error(err);
      setMessage(`Error: ${err.message || 'Command execution failed'}`);
    } finally {
      setIsSubmittingCommand(false);
    }
  };

  const selectPreset = (presetText: string) => {
    setCommandText(presetText);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-40"
          />

          {/* Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-96 bg-[#0c1324]/80 border-l border-cyan-500/50 p-6 shadow-neon-cyan glass-panel flex flex-col font-mono text-[#dce1fb] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#1e293b]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#00f3ff] animate-pulse"></span>
                <h2 className="text-lg font-bold text-white tracking-wider">DISPATCH OPERATOR</h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="text-[#bbc9cd] hover:text-[#00f3ff] transition-colors p-1"
                aria-label="Close Drawer"
              >
                <span className="material-symbols-outlined">close</span>
                <span className="sr-only">Close</span>
              </motion.button>
            </div>

            {message && (
              <div className={`p-3 mb-4 text-xs font-bold border-2 ${
                message.startsWith('Error') 
                  ? 'bg-rose-500/10 border-rose-500/50 text-[#f43f5e]' 
                  : 'bg-emerald-500/10 border-emerald-500/50 text-[#34d399]'
              }`}>
                {message}
              </div>
            )}

            {/* AI Command Input */}
            <div className="mb-6">
              <h3 className="text-xs font-bold text-[#00f3ff] mb-2 uppercase tracking-wider">AI Command Gateway</h3>
              <form onSubmit={handleCommandSubmit} className="space-y-2">
                <textarea
                  value={commandText}
                  onChange={(e) => setCommandText(e.target.value)}
                  placeholder="Enter natural language operator command (e.g. Redirect fans from Gate 1 to Gate 3)..."
                  className="w-full h-20 bg-[#191f31]/60 border border-[#1e293b] focus:border-[#00f3ff] text-xs p-2 text-white focus:outline-none focus:ring-1 focus:ring-[#00f3ff] resize-none"
                  disabled={isSubmittingCommand}
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmittingCommand || !commandText.trim()}
                  className="w-full bg-[#00f3ff] text-[#001f25] py-2 text-xs font-bold uppercase tracking-wider hover:bg-[#a2eeff] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
                >
                  {isSubmittingCommand ? 'Processing...' : 'Dispatch AI Command'}
                </motion.button>
              </form>
            </div>

            {/* Presets */}
            <div className="mb-6">
              <h4 className="text-[10px] font-bold text-[#bbc9cd] mb-2 uppercase tracking-wider">Operator Presets</h4>
              <div className="space-y-1.5">
                {[
                  'Report a critical crowd congestion at Gate 1.',
                  'Redirect fans from Gate 2 to Gate 4.',
                  'Medical emergency reported in South Stand (Zone B).',
                  'Suspicious object found near West gate 1 (Zone D).'
                ].map((preset, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.01, x: 2 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => selectPreset(preset)}
                    className="w-full text-left text-[10px] p-2 bg-[#191f31]/40 border border-[#1e293b]/60 hover:border-[#00f3ff]/40 text-[#bbc9cd] hover:text-white transition-all truncate"
                  >
                    &gt; {preset}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Manual Incident Dispatch Form */}
            <div className="border-t border-[#1e293b] pt-6">
              <h3 className="text-xs font-bold text-[#ff00ff] mb-3 uppercase tracking-wider">Manual Dispatch Form</h3>
              <form onSubmit={handleManualSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-[#bbc9cd] uppercase mb-1">Incident Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Turnstile Malfunction"
                    className="w-full bg-[#191f31]/60 border border-[#1e293b] focus:border-[#ff00ff] p-2 text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-[#bbc9cd] uppercase mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full bg-[#191f31] border border-[#1e293b] focus:border-[#ff00ff] p-2 text-white focus:outline-none"
                    >
                      <option value="crowd">Crowd</option>
                      <option value="security">Security</option>
                      <option value="medical">Medical</option>
                      <option value="infrastructure">Infrastructure</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#bbc9cd] uppercase mb-1">Severity</label>
                    <select
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value as any)}
                      className="w-full bg-[#191f31] border border-[#1e293b] focus:border-[#ff00ff] p-2 text-white focus:outline-none"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#bbc9cd] uppercase mb-1">Target Zone</label>
                  <select
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full bg-[#191f31] border border-[#1e293b] focus:border-[#ff00ff] p-2 text-white focus:outline-none"
                  >
                    <option value="">Select Zone</option>
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} ({z.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#bbc9cd] uppercase mb-1">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide critical telemetry details..."
                    className="w-full h-16 bg-[#191f31]/60 border border-[#1e293b] focus:border-[#ff00ff] p-2 text-white focus:outline-none resize-none"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isDispatching || !title.trim()}
                  className="w-full bg-[#ff00ff] text-white py-2 font-bold uppercase tracking-wider hover:bg-[#ff55ff] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1 shadow-[0_0_10px_rgba(255,0,255,0.2)]"
                >
                  {isDispatching ? 'Dispatching...' : 'Dispatch Incident'}
                </motion.button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
