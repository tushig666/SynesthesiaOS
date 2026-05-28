
import React from 'react';
import { SynesthesiaScene } from '@/components/visualizer/SynesthesiaScene';
import { AudioProvider } from '@/components/audio/AudioProvider';
import { AudioControls } from '@/components/dashboard/AudioControls';
import { StatsOverlay } from '@/components/dashboard/StatsOverlay';
import { CinematicToggle } from '@/components/dashboard/CinematicToggle';

export default function HomePage() {
  return (
    <AudioProvider>
      <main className="relative w-screen h-screen overflow-hidden bg-black text-white selection:bg-primary/30">
        {/* Immersive Background Visualization */}
        <SynesthesiaScene />

        {/* HUD UI Layer */}
        <div className="relative z-10 w-full h-full">
          <CinematicToggle />
          <StatsOverlay />
          <AudioControls />
        </div>

        {/* Decorative Effects */}
        <div className="absolute inset-0 pointer-events-none z-[1]">
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
        </div>

        {/* Global Ambient Glow based on dominant primary color */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vh] bg-primary/5 blur-[150px] rounded-full pointer-events-none z-0 mix-blend-screen animate-pulse-glow" />
      </main>
    </AudioProvider>
  );
}
