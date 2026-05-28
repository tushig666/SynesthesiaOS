
'use client';

import React, { useRef, useState } from 'react';
import { Mic, Upload, Play, Pause, Square, Music, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSynesthesiaStore } from '@/store/use-synesthesia-store';
import { audioAnalyzer } from '@/lib/audio/audio-analyzer';
import { cn } from '@/lib/utils';

export const AudioControls: React.FC = () => {
  const { 
    activeSource, 
    setActiveSource, 
    setProcessing, 
    isProcessing,
    isCinematic,
    energy
  } = useSynesthesiaStore();
  
  const [fileName, setFileName] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMicStart = async () => {
    try {
      await audioAnalyzer.init('mic');
      setActiveSource('mic');
      setProcessing(true);
    } catch (err) {
      console.error("Mic Error:", err);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const url = URL.createObjectURL(file);
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.load();
      }
    }
  };

  const handleFileStart = async () => {
    if (audioRef.current) {
      await audioAnalyzer.init('file', audioRef.current);
      audioRef.current.play();
      setActiveSource('file');
      setProcessing(true);
    }
  };

  const handleStop = () => {
    audioAnalyzer.stop();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setActiveSource('idle');
    setProcessing(false);
  };

  return (
    <div className={cn(
      "fixed bottom-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-500",
      isCinematic && "opacity-0 translate-y-10 pointer-events-none"
    )}>
      <div className="glass-panel p-4 rounded-full flex items-center gap-4 border-white/20">
        <div className="flex items-center gap-2 px-4 border-r border-white/10 mr-2">
          <Activity className={cn("w-5 h-5 transition-colors", isProcessing ? "text-primary animate-pulse" : "text-muted-foreground")} />
          <span className="text-xs font-headline tracking-widest uppercase opacity-60">
            {activeSource === 'idle' ? 'Ready' : activeSource === 'mic' ? 'Live Stream' : 'File Playback'}
          </span>
        </div>

        {activeSource === 'idle' ? (
          <>
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full w-12 h-12 hover:bg-primary/20 hover:text-primary transition-all group"
              onClick={handleMicStart}
            >
              <Mic className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </Button>
            
            <div className="relative">
              <input 
                type="file" 
                className="hidden" 
                ref={fileInputRef} 
                accept="audio/*" 
                onChange={handleFileUpload}
              />
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-full w-12 h-12 hover:bg-secondary/20 hover:text-secondary transition-all group"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </Button>
            </div>

            {fileName && (
              <Button 
                variant="default" 
                className="rounded-full px-6 bg-primary hover:bg-primary/80 transition-all font-headline font-bold flex items-center gap-2"
                onClick={handleFileStart}
              >
                <Play className="w-4 h-4 fill-current" />
                Start {fileName.slice(0, 10)}...
              </Button>
            )}
          </>
        ) : (
          <Button 
            variant="destructive" 
            className="rounded-full px-8 flex items-center gap-2 font-headline font-bold shadow-lg shadow-destructive/20"
            onClick={handleStop}
          >
            <Square className="w-4 h-4 fill-current" />
            End Session
          </Button>
        )}

        <audio ref={audioRef} className="hidden" onEnded={handleStop} />
      </div>
    </div>
  );
};
