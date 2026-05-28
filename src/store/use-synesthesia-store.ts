
import { create } from 'zustand';

export type Mood = 
  | 'euphoric'
  | 'melancholic'
  | 'aggressive'
  | 'mysterious'
  | 'ambient'
  | 'romantic'
  | 'futuristic'
  | 'chaotic'
  | 'cinematic'
  | 'dreamy'
  | 'cyberpunk'
  | 'spiritual'
  | 'energetic'
  | 'dark';

interface SynesthesiaState {
  // Audio Data
  isProcessing: boolean;
  frequencies: Uint8Array;
  timeData: Uint8Array;
  rms: number;
  bass: number;
  mid: number;
  treble: number;
  energy: number;
  isBeat: boolean;
  bpm: number;

  // AI & Mood
  currentMood: Mood;
  moodConfidence: number;
  moodIntensity: number;
  
  // UI State
  isCinematic: boolean;
  isPerformanceMode: boolean;
  activeSource: 'mic' | 'file' | 'idle';
  
  // Actions
  setAudioData: (data: Partial<Pick<SynesthesiaState, 'frequencies' | 'timeData' | 'rms' | 'bass' | 'mid' | 'treble' | 'energy' | 'isBeat'>>) => void;
  setMood: (mood: Mood, confidence: number, intensity: number) => void;
  setCinematic: (isCinematic: boolean) => void;
  setPerformanceMode: (isPerformance: boolean) => void;
  setActiveSource: (source: 'mic' | 'file' | 'idle') => void;
  setBpm: (bpm: number) => void;
  setProcessing: (isProcessing: boolean) => void;
}

export const useSynesthesiaStore = create<SynesthesiaState>((set) => ({
  isProcessing: false,
  frequencies: new Uint8Array(256),
  timeData: new Uint8Array(256),
  rms: 0,
  bass: 0,
  mid: 0,
  treble: 0,
  energy: 0,
  isBeat: false,
  bpm: 120,

  currentMood: 'ambient',
  moodConfidence: 1,
  moodIntensity: 0.5,

  isCinematic: false,
  isPerformanceMode: false,
  activeSource: 'idle',

  setAudioData: (data) => set((state) => ({ ...state, ...data })),
  setMood: (mood, confidence, intensity) => set({ currentMood: mood, moodConfidence: confidence, moodIntensity: intensity }),
  setCinematic: (isCinematic) => set({ isCinematic }),
  setPerformanceMode: (isPerformance) => set({ isPerformanceMode: isPerformance }),
  setActiveSource: (activeSource) => set({ activeSource }),
  setBpm: (bpm) => set({ bpm }),
  setProcessing: (isProcessing) => set({ isProcessing }),
}));
