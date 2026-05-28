
'use client';

import React from 'react';
import { useSynesthesiaStore } from '@/store/use-synesthesia-store';
import { cn } from '@/lib/utils';
import { Brain, Zap, Music2, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StatCard: React.FC<{ label: string; value: string | number; icon: React.ReactNode; color: string }> = ({ label, value, icon, color }) => (
  <div className="glass-panel p-4 rounded-xl flex flex-col gap-2 min-w-[140px] border-white/5">
    <div className="flex items-center gap-2 opacity-50">
      {icon}
      <span className="text-[10px] font-headline uppercase tracking-tighter">{label}</span>
    </div>
    <div className={cn("text-xl font-code font-bold tabular-nums", color)}>{value}</div>
  </div>
);

export const StatsOverlay: React.FC = () => {
  const { 
    rms, 
    energy, 
    currentMood, 
    moodConfidence, 
    isCinematic, 
    isBeat,
    bass,
    mid,
    treble
  } = useSynesthesiaStore();

  return (
    <div className={cn(
      "fixed top-8 left-8 right-8 flex justify-between items-start pointer-events-none transition-all duration-700 z-40",
      isCinematic && "opacity-0 -translate-y-10"
    )}>
      <div className="flex flex-col gap-4">
        <div className="glass-panel p-6 rounded-2xl max-w-xs border-white/10">
          <h1 className="text-3xl font-headline font-black tracking-tighter mb-1 text-glow bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            SYNESTHESIA OS
          </h1>
          <div className="flex items-center gap-2 opacity-60 text-xs font-code mb-4">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            NEURAL ENGINE V2.4 ONLINE
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <StatCard 
              label="Mood" 
              value={currentMood.toUpperCase()} 
              icon={<Brain className="w-3 h-3" />} 
              color="text-primary"
            />
            <StatCard 
              label="Confidence" 
              value={`${(moodConfidence * 100).toFixed(1)}%`} 
              icon={<Cpu className="w-3 h-3" />} 
              color="text-secondary"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <div className="glass-panel p-2 rounded-lg flex items-center gap-3 px-4">
            <div className="flex flex-col">
              <span className="text-[8px] uppercase opacity-40 font-bold">Bass</span>
              <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-primary" 
                  style={{ width: `${bass * 100}%` }}
                />
              </div>
            </div>
          </div>
          <div className="glass-panel p-2 rounded-lg flex items-center gap-3 px-4">
            <div className="flex flex-col">
              <span className="text-[8px] uppercase opacity-40 font-bold">Mid</span>
              <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-secondary" 
                  style={{ width: `${mid * 100}%` }}
                />
              </div>
            </div>
          </div>
          <div className="glass-panel p-2 rounded-lg flex items-center gap-3 px-4">
            <div className="flex flex-col">
              <span className="text-[8px] uppercase opacity-40 font-bold">High</span>
              <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-cyan-400" 
                  style={{ width: `${treble * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-4">
        <AnimatePresence>
          {isBeat && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 1.2, x: -20 }}
              className="glass-panel bg-primary px-6 py-2 rounded-full flex items-center gap-2 border-none shadow-[0_0_20px_hsla(var(--primary),0.5)]"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span className="font-headline font-bold text-sm text-white">BEAT DETECTED</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="glass-panel p-4 rounded-xl flex flex-col gap-4 border-white/10 min-w-[200px]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-headline uppercase opacity-40">System Intensity</span>
            <span className="text-[10px] font-code text-secondary">{(energy * 100).toFixed(0)}%</span>
          </div>
          <div className="h-24 w-full flex items-end justify-between gap-1">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="flex-1 bg-gradient-to-t from-primary/20 to-primary rounded-t-sm"
                animate={{ 
                  height: `${Math.random() * energy * 100 + 10}%` 
                }}
                transition={{ duration: 0.1 }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
