
'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { audioAnalyzer } from '@/lib/audio/audio-analyzer';
import { useSynesthesiaStore } from '@/store/use-synesthesia-store';
import { detectAudioMood } from '@/ai/flows/ai-mood-detection-flow';

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setAudioData, setMood, activeSource, isProcessing, setProcessing } = useSynesthesiaStore();
  const requestRef = useRef<number>();
  const lastAiUpdateRef = useRef<number>(0);

  const loop = useCallback(() => {
    const analysis = audioAnalyzer.getAnalysis();
    if (analysis) {
      setAudioData(analysis);
      
      // AI Mood Detection Debounced
      const now = Date.now();
      if (now - lastAiUpdateRef.current > 10000 && analysis.energy > 0.05) {
        lastAiUpdateRef.current = now;
        
        // Prepare input for AI
        const input = {
          spectralCentroid: analysis.treble * 0.8 + analysis.mid * 0.2, // pseudo spectral centroid
          rmsEnergy: analysis.rms,
          bpm: 120, // default, would need better estimator
          beatConfidence: 0.5,
          lowFrequencyEnergy: analysis.bass,
          midFrequencyEnergy: analysis.mid,
          highFrequencyEnergy: analysis.treble,
        };

        detectAudioMood(input).then(result => {
          if (result) {
            setMood(result.mood, result.confidence, result.intensity);
          }
        }).catch(err => console.error("AI Mood Error:", err));
      }
    }
    requestRef.current = requestAnimationFrame(loop);
  }, [setAudioData, setMood]);

  useEffect(() => {
    if (isProcessing) {
      requestRef.current = requestAnimationFrame(loop);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isProcessing, loop]);

  return <>{children}</>;
};
