
'use client';

import React from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useSynesthesiaStore } from '@/store/use-synesthesia-store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const CinematicToggle: React.FC = () => {
  const { isCinematic, setCinematic } = useSynesthesiaStore();

  return (
    <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[60]">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setCinematic(!isCinematic)}
        className={cn(
          "rounded-full px-4 border border-white/10 backdrop-blur-md transition-all duration-500",
          isCinematic ? "bg-white/5 opacity-20 hover:opacity-100" : "bg-white/10"
        )}
      >
        {isCinematic ? (
          <div className="flex items-center gap-2">
            <Minimize2 className="w-4 h-4" />
            <span className="text-[10px] font-headline uppercase tracking-widest">Dashboard Mode</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Maximize2 className="w-4 h-4" />
            <span className="text-[10px] font-headline uppercase tracking-widest">Cinematic Mode</span>
          </div>
        )}
      </Button>
    </div>
  );
};
