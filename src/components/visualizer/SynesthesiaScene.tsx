
'use client';

/**
 * @fileOverview SynesthesiaScene - Production-Grade React 19 WebGL Visualizer.
 * 
 * Technical Architecture:
 * - Strictly isolated from Server Components via Client Boundary.
 * - Forced React 19 Reconciler (0.31.0) compatibility via project overrides.
 * - Defensive lifecycle management for unmount/cleanup.
 */

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, Stars, Environment, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useSynesthesiaStore, Mood } from '@/store/use-synesthesia-store';
import { auditRendererRuntime } from '@/lib/debug-runtime';

const moodColorMap: Record<Mood, [string, string, string]> = {
  euphoric: ['#FFD700', '#FF4500', '#FFFF00'],
  melancholic: ['#4682B4', '#191970', '#000080'],
  aggressive: ['#FF0000', '#8B0000', '#000000'],
  mysterious: ['#4B0082', '#000000', '#800080'],
  ambient: ['#00FA9A', '#2F4F4F', '#20B2AA'],
  romantic: ['#FF69B4', '#C71585', '#FF1493'],
  futuristic: ['#00FFFF', '#4D5DFF', '#0000FF'],
  chaotic: ['#ADFF2F', '#FF00FF', '#00FF00'],
  cinematic: ['#708090', '#2F4F4F', '#C0C0C0'],
  dreamy: ['#E6E6FA', '#D8BFD8', '#B0C4DE'],
  cyberpunk: ['#FF00FF', '#00FFFF', '#FFD700'],
  spiritual: ['#FDF5E6', '#FFDAB9', '#FFFACD'],
  energetic: ['#FFA500', '#FF4500', '#FFD700'],
  dark: ['#2F4F4F', '#000000', '#1C1C1C'],
};

const ReactiveCore = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<any>(null);
  
  const bass = useSynesthesiaStore((state) => state.bass);
  const mid = useSynesthesiaStore((state) => state.mid);
  const treble = useSynesthesiaStore((state) => state.treble);
  const energy = useSynesthesiaStore((state) => state.energy);
  const currentMood = useSynesthesiaStore((state) => state.currentMood);
  
  const colors = useMemo(() => moodColorMap[currentMood] || moodColorMap['ambient'], [currentMood]);

  useFrame((_state, delta) => {
    if (!meshRef.current) return;
    
    // Target scale calculation with safety clamp
    const targetScaleValue = Math.max(1, 1 + (bass * 0.7) + (energy * 0.3));
    meshRef.current.scale.lerp(new THREE.Vector3(targetScaleValue, targetScaleValue, targetScaleValue), 0.1);
    
    meshRef.current.rotation.x += delta * (0.1 + mid);
    meshRef.current.rotation.y += delta * (0.05 + treble);

    if (materialRef.current) {
      materialRef.current.distort = THREE.MathUtils.lerp(materialRef.current.distort, 0.3 + energy * 0.5, 0.1);
      materialRef.current.speed = THREE.MathUtils.lerp(materialRef.current.speed, 2 + energy * 8, 0.1);
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[1, 128, 128]}>
        <MeshDistortMaterial
          ref={materialRef}
          color={colors[0]}
          emissive={colors[1]}
          emissiveIntensity={0.5 + energy * 4}
          roughness={0.2}
          metalness={0.8}
          distort={0.3}
          speed={2}
        />
      </Sphere>
    </Float>
  );
};

const BackgroundParticles = () => {
  const energy = useSynesthesiaStore((state) => state.energy);
  const treble = useSynesthesiaStore((state) => state.treble);
  const bass = useSynesthesiaStore((state) => state.bass);
  const currentMood = useSynesthesiaStore((state) => state.currentMood);
  
  const colors = useMemo(() => moodColorMap[currentMood] || moodColorMap['ambient'], [currentMood]);

  return (
    <>
      <Sparkles
        count={Math.min(1000, 200 + Math.floor(energy * 800))}
        scale={15}
        size={Math.max(0.1, 2 + treble * 5)}
        speed={0.2 + energy * 2}
        color={colors[2]}
      />
      <Stars 
        radius={100} 
        depth={50} 
        count={2000} 
        factor={4} 
        saturation={0} 
        fade 
        speed={0.5 + bass} 
      />
    </>
  );
};

export const SynesthesiaScene = () => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    auditRendererRuntime(); // Perform forensic audit on mount
  }, []);

  if (!isClient) return null;

  return (
    <div className="absolute inset-0 z-0 bg-[#050608]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ 
          antialias: true, 
          stencil: false, 
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping
        }}
      >
        <color attach="background" args={['#050608']} />
        <fog attach="fog" args={['#050608', 5, 15]} />
        
        <ambientLight intensity={0.4} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1.5} castShadow />
        <pointLight position={[-10, -10, -10]} color="#4d5dff" intensity={1} />
        
        <React.Suspense fallback={null}>
          <ReactiveCore />
          <BackgroundParticles />
          <Environment preset="night" />
        </React.Suspense>
      </Canvas>
    </div>
  );
};
