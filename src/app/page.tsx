
'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { AudioProvider } from '@/components/audio/AudioProvider';
import { AudioControls } from '@/components/dashboard/AudioControls';
import { StatsOverlay } from '@/components/dashboard/StatsOverlay';
import { CinematicToggle } from '@/components/dashboard/CinematicToggle';

// Dynamic import for the 3D scene to prevent SSR issues with react-reconciler/fiber on React 19.
// This ensures the 3D engine only initializes in the browser environment.
const SynesthesiaScene = dynamic(
  () => import('@/components/visualizer/SynesthesiaScene').then((mod) => mod.SynesthesiaScene),
  { 
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-headline tracking-widest text-primary animate-pulse uppercase">Initializing Neural Core</span>
        </div>
      </div>
    )
  }
);

export default function HomePage() {
  return (
    <AudioProvider>
      <main className="relative w-screen h-screen overflow-hidden bg-black text-white selection:bg-primary/30">
        {/* Immersive Background Visualization - Client Only */}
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
