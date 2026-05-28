
'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, Stars, Environment, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useSynesthesiaStore, Mood } from '@/store/use-synesthesia-store';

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
  const { bass, mid, treble, energy, currentMood } = useSynesthesiaStore();
  
  const colors = useMemo(() => moodColorMap[currentMood] || moodColorMap['ambient'], [currentMood]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // Scale based on bass and energy
    const targetScale = 1 + bass * 0.8 + energy * 0.4;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    
    // Rotation
    meshRef.current.rotation.x += delta * (0.2 + mid * 2);
    meshRef.current.rotation.y += delta * (0.1 + treble * 3);

    // Material updates - direct property check for React 19 safety
    const material = meshRef.current.material as any;
    if (material) {
      // Check for MeshDistortMaterial specific properties defensively
      if ('distort' in material) {
        material.distort = 0.3 + energy * 0.7;
      }
      if ('speed' in material) {
        material.speed = 2 + energy * 10;
      }
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[1, 128, 128]}>
        <MeshDistortMaterial
          color={colors[0]}
          emissive={colors[1]}
          emissiveIntensity={1 + energy * 5}
          roughness={0.1}
          metalness={0.9}
          distort={0.4}
          speed={5}
        />
      </Sphere>
    </Float>
  );
};

const BackgroundParticles = () => {
  const { energy, treble, bass, currentMood } = useSynesthesiaStore();
  const colors = useMemo(() => moodColorMap[currentMood] || moodColorMap['ambient'], [currentMood]);

  return (
    <>
      <Sparkles
        count={200 + Math.floor(energy * 1000)}
        scale={15}
        size={2 + treble * 10}
        speed={0.5 + energy * 5}
        color={colors[2]}
      />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1 + bass} />
    </>
  );
};

/**
 * SynesthesiaScene component.
 * Uses strict Client-Side rendering boundaries to prevent React 19 reconciler conflicts.
 */
export const SynesthesiaScene = () => {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas
        shadows
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ 
          antialias: true, 
          stencil: false, 
          alpha: false,
          powerPreference: 'high-performance'
        }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#08090d']} />
        <fog attach="fog" args={['#08090d', 5, 20]} />
        
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <pointLight position={[-10, -10, -10]} color="#4d5dff" intensity={2} />
        
        <ReactiveCore />
        <BackgroundParticles />
        
        <Environment preset="night" />
      </Canvas>
    </div>
  );
};
