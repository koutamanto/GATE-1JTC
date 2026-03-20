import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, BakeShadows } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping, DepthOfField, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { ReactorModel } from './ReactorModel';
import { ReactorState } from '../types';
import * as THREE from 'three';

interface ReactorSceneProps {
  state: ReactorState;
  timeDilation: number;
}

export const ReactorScene: React.FC<ReactorSceneProps> = ({ state, timeDilation }) => {
  return (
    <div className="w-full h-full bg-black">
      <Canvas shadows gl={{ antialias: false, powerPreference: "high-performance" }}>
        <PerspectiveCamera makeDefault position={[0, 1.5, 5]} fov={50} />
        <OrbitControls 
          enableDamping 
          dampingFactor={0.05} 
          target={[0, 0, 0]}
          maxPolarAngle={Math.PI / 2 + 0.2}
          minDistance={1.5}
          maxDistance={10}
          autoRotate={state.isOperational}
          autoRotateSpeed={0.5}
        />
        
        {/* Cinematic Lighting Setup */}
        <ambientLight intensity={0.2} color="#ffffff" />
        
        {/* Main Key Light (Warm) */}
        <spotLight 
          position={[4, 6, 4]} 
          angle={0.8} 
          penumbra={0.8} 
          intensity={4} 
          color="#ffedd5" 
          castShadow 
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0001}
        />
        
        {/* Fill Light (Cool) */}
        <pointLight position={[-4, 2, 4]} intensity={2.5} color="#bae6fd" />
        
        {/* Rim Light (Intense Warm) */}
        <pointLight position={[0, 3, -5]} intensity={5} color="#fb923c" />
        
        {/* Internal Core Glow (Blue/Purple) */}
        <pointLight position={[0, 0, 0]} intensity={state.isOperational ? 2 : 0.5} color="#8b5cf6" distance={4} />

        <Suspense fallback={null}>
          <Environment preset="warehouse" environmentIntensity={1.5} />
          <BakeShadows />
          <ReactorModel state={state} timeDilation={timeDilation} />
        </Suspense>
        
        <ContactShadows 
          position={[0, -2.0, 0]} 
          opacity={0.9} 
          scale={20} 
          blur={2} 
          far={5} 
          color="#000000"
          resolution={1024}
        />

        <EffectComposer multisampling={4}>
          <DepthOfField focusDistance={0.02} focalLength={0.05} bokehScale={3} height={480} />
          <Bloom luminanceThreshold={0.4} luminanceSmoothing={0.9} height={300} intensity={2.5} />
          <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={new THREE.Vector2(0.002, 0.002)} />
          <Noise opacity={0.03} blendFunction={BlendFunction.OVERLAY} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
          <ToneMapping adaptive />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
