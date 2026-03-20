import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Box, Sphere, Cylinder, Torus, Tube, MeshTransmissionMaterial } from '@react-three/drei';
import { ReactorState } from '../types';

interface ReactorModelProps {
  state: ReactorState;
  timeDilation: number;
}

export const ReactorModel: React.FC<ReactorModelProps> = ({ state, timeDilation }) => {
  const groupRef = useRef<THREE.Group>(null);
  const lasersRef = useRef<THREE.Group>(null);
  const atomsRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);

  // --- High-Resolution Procedural Textures ---
  const noiseTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#888'; ctx.fillRect(0,0,1024,1024);
    for(let i=0; i<100000; i++) {
      const v = Math.floor(Math.random() * 255);
      ctx.fillStyle = `rgba(${v},${v},${v},0.05)`;
      ctx.beginPath();
      ctx.arc(Math.random()*1024, Math.random()*1024, Math.random()*2, 0, Math.PI*2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);

  const foilBumpTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#888'; ctx.fillRect(0,0,1024,1024);
    for(let i=0; i<5000; i++) {
      const v = Math.random() > 0.5 ? 255 : 0;
      ctx.strokeStyle = `rgba(${v},${v},${v},0.1)`;
      ctx.lineWidth = Math.random() * 4;
      ctx.beginPath();
      const x = Math.random()*1024; const y = Math.random()*1024;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random()-0.5)*100, y + (Math.random()-0.5)*100);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);

  const braidTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#333'; ctx.fillRect(0,0,512,512);
    ctx.strokeStyle = '#999'; ctx.lineWidth = 6;
    for(let i=-512; i<1024; i+=16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i+512, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i+512, 0); ctx.lineTo(i, 512); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(20, 2);
    return tex;
  }, []);

  // --- Photorealistic Materials ---
  const niobiumMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#e2e8f0', metalness: 1.0, roughness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.1, bumpMap: noiseTex, bumpScale: 0.001
  }), [noiseTex]);

  const goldFoilMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#fbbf24', metalness: 1.0, roughness: 0.35, bumpMap: foilBumpTex, bumpScale: 0.08, clearcoat: 0.2
  }), [foilBumpTex]);

  const copperMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#b87333', metalness: 1.0, roughness: 0.25, bumpMap: noiseTex, bumpScale: 0.005
  }), [noiseTex]);

  const stainlessSteelMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#9ca3af', metalness: 0.85, roughness: 0.4, bumpMap: noiseTex, bumpScale: 0.01
  }), [noiseTex]);

  const darkMetalMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#1f2937', metalness: 0.7, roughness: 0.6, bumpMap: noiseTex, bumpScale: 0.02
  }), [noiseTex]);

  const whitePipeMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#f3f4f6', metalness: 0.1, roughness: 0.7, bumpMap: noiseTex, bumpScale: 0.01
  }), [noiseTex]);

  const braidMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#9ca3af', metalness: 0.6, roughness: 0.5, map: braidTex, bumpMap: braidTex, bumpScale: 0.05
  }), [braidTex]);

  const laserRedMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#ff0033', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false
  }), []);

  const laserBlueMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#0066ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false
  }), []);

  // --- Geometry Helpers ---
  const Wire = ({ points, thickness = 0.015, material = stainlessSteelMat }: { points: number[][], thickness?: number, material?: THREE.Material }) => {
    const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), [points]);
    return (
      <Tube args={[curve, 64, thickness, 8, false]} castShadow receiveShadow>
        <primitive object={material} attach="material" />
      </Tube>
    );
  };

  // Generate random complex wiring
  const complexWires = useMemo(() => Array.from({length: 40}).map(() => {
    const x = (Math.random() - 0.5) * 2;
    const y = (Math.random() - 0.5) * 2;
    const z = (Math.random() - 0.5) * 2;
    return [
      [x*0.5, y*0.5, z*0.5],
      [x, y, z],
      [x * 1.5, y * 1.5, z * 1.5 - 1],
      [x * 2, y * 2 - 1, z * 2 - 2]
    ];
  }), []);

  const mainCableCurve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(2, -0.5, -1),
    new THREE.Vector3(3, -0.5, 0),
    new THREE.Vector3(2.5, -1.5, 1.5),
    new THREE.Vector3(1, -1.8, 2),
    new THREE.Vector3(-1, -1.8, 2),
  ]), []);

  useFrame((stateFrame) => {
    const t = stateFrame.clock.getElapsedTime();
    if (state.isOperational) {
      const intensity = state.rfPower / 1000;
      if (groupRef.current) {
        // Micro-vibrations
        groupRef.current.position.y = Math.sin(t * 120) * 0.0002 * intensity;
        groupRef.current.position.x = Math.cos(t * 130) * 0.0001 * intensity;
      }
      if (lasersRef.current) {
        lasersRef.current.rotation.z = t * 0.1 * (state.phaseDifference / Math.PI);
      }
      if (atomsRef.current) {
        atomsRef.current.rotation.x = t * 0.8;
        atomsRef.current.rotation.y = t * 0.6;
        atomsRef.current.scale.setScalar(1 + Math.sin(t * 30) * 0.15 * intensity);
      }
      if (coreRef.current) {
        coreRef.current.rotation.y = Math.sin(t * 0.5) * 0.05;
      }
    } else {
       if (groupRef.current) {
        groupRef.current.position.set(0,0,0);
      }
    }
  });

  return (
    <group>
      {/* Background Environment Walls (Dark, moody) */}
      <Box args={[30, 20, 20]} position={[0, 2, -8]}>
        <meshStandardMaterial color="#111" metalness={0.2} roughness={0.9} side={THREE.BackSide} />
      </Box>

      <group ref={groupRef}>
        {/* --- SRF Cavity (Left) --- */}
        <group position={[-2.5, 0, -1.5]}>
          {/* Niobium Hemispheres */}
          <Sphere args={[1.2, 64, 64]} castShadow receiveShadow>
            <primitive object={niobiumMat} attach="material" />
          </Sphere>
          {/* Flanges and Connectors */}
          <Cylinder args={[0.4, 0.4, 2.6, 64]} position={[0, 0, 0]} rotation={[0, 0, Math.PI/2]} castShadow receiveShadow>
            <primitive object={stainlessSteelMat} attach="material" />
          </Cylinder>
          <Torus args={[0.45, 0.1, 32, 64]} position={[1.3, 0, 0]} rotation={[0, Math.PI/2, 0]} castShadow>
            <primitive object={darkMetalMat} attach="material" />
          </Torus>
          <Torus args={[0.45, 0.1, 32, 64]} position={[-1.3, 0, 0]} rotation={[0, Math.PI/2, 0]} castShadow>
            <primitive object={darkMetalMat} attach="material" />
          </Torus>
          {/* Copper Waveguide */}
          <Box args={[0.4, 1.5, 0.2]} position={[0, 1.2, 0]} castShadow receiveShadow>
            <primitive object={copperMat} attach="material" />
          </Box>
        </group>

        {/* --- Cryostat / MLI Gold Foil Cylinder (Right) --- */}
        <group position={[2.5, 0, -1.5]} rotation={[0, 0, Math.PI/2]}>
          <Cylinder args={[1.4, 1.4, 4, 64]} castShadow receiveShadow>
            <primitive object={goldFoilMat} attach="material" />
          </Cylinder>
          {/* Structural Ribs */}
          {[-1.5, -0.5, 0.5, 1.5].map(y => (
            <Torus key={y} args={[1.42, 0.06, 32, 64]} position={[0, y, 0]} rotation={[Math.PI/2, 0, 0]} castShadow>
              <primitive object={stainlessSteelMat} attach="material" />
            </Torus>
          ))}
          {/* End Caps */}
          <Cylinder args={[1.45, 1.45, 0.2, 64]} position={[0, 2, 0]} castShadow receiveShadow>
            <primitive object={darkMetalMat} attach="material" />
          </Cylinder>
          <Cylinder args={[1.45, 1.45, 0.2, 64]} position={[0, -2, 0]} castShadow receiveShadow>
            <primitive object={darkMetalMat} attach="material" />
          </Cylinder>
        </group>

        {/* --- Central Core: Optical Lattice Clock --- */}
        <group ref={coreRef} position={[0, 0, 1]}>
          {/* Main Vacuum Chamber (Octagonal/Spherical hybrid) */}
          <Sphere args={[0.8, 64, 64]} castShadow receiveShadow>
            <primitive object={stainlessSteelMat} attach="material" />
          </Sphere>
          
          {/* Viewports (6 axes) */}
          {[
            [0, 0, 0.8], [0, 0, -0.8], 
            [0.8, 0, 0], [-0.8, 0, 0], 
            [0, 0.8, 0], [0, -0.8, 0]
          ].map((pos, i) => {
            const isZ = pos[2] !== 0;
            const isX = pos[0] !== 0;
            const isY = pos[1] !== 0;
            const rot: [number, number, number] = [
              isY ? Math.PI/2 : 0, 
              isX ? Math.PI/2 : 0, 
              0
            ];
            return (
              <group key={i} position={new THREE.Vector3(...pos)} rotation={rot}>
                {/* Flange */}
                <Cylinder args={[0.35, 0.35, 0.1, 64]} rotation={[Math.PI/2, 0, 0]} castShadow receiveShadow>
                  <primitive object={darkMetalMat} attach="material" />
                </Cylinder>
                {/* Bolts */}
                {Array.from({length: 8}).map((_, j) => {
                  const angle = (j / 8) * Math.PI * 2;
                  return (
                    <Cylinder key={j} args={[0.02, 0.02, 0.12, 16]} position={[Math.cos(angle)*0.28, Math.sin(angle)*0.28, 0]} rotation={[Math.PI/2, 0, 0]} castShadow>
                      <primitive object={stainlessSteelMat} attach="material" />
                    </Cylinder>
                  );
                })}
                {/* Glass Window */}
                <Cylinder args={[0.25, 0.25, 0.05, 64]} position={[0, 0, 0.02]} rotation={[Math.PI/2, 0, 0]}>
                  <MeshTransmissionMaterial 
                    backside
                    samples={4}
                    thickness={0.1}
                    chromaticAberration={0.05}
                    anisotropy={0.1}
                    distortion={0.1}
                    distortionScale={0.3}
                    temporalDistortion={0.1}
                    ior={1.5}
                    color="#e0f2fe"
                  />
                </Cylinder>
              </group>
            );
          })}

          {/* MOT Coils (Copper wire bundles around the chamber) */}
          <Torus args={[0.9, 0.05, 32, 64]} position={[0, 0.4, 0]} rotation={[Math.PI/2, 0, 0]} castShadow>
            <primitive object={copperMat} attach="material" />
          </Torus>
          <Torus args={[0.9, 0.05, 32, 64]} position={[0, -0.4, 0]} rotation={[Math.PI/2, 0, 0]} castShadow>
            <primitive object={copperMat} attach="material" />
          </Torus>

          {/* Internal Lasers and Atoms */}
          {state.isOperational && (
            <group ref={lasersRef}>
              {/* X-Axis Lasers (Red) */}
              <Cylinder args={[0.015, 0.015, 2, 16]} rotation={[0, 0, Math.PI/2]}>
                <primitive object={laserRedMat} attach="material" />
              </Cylinder>
              {/* Y-Axis Lasers (Red) */}
              <Cylinder args={[0.015, 0.015, 2, 16]} rotation={[0, 0, 0]}>
                <primitive object={laserRedMat} attach="material" />
              </Cylinder>
              {/* Z-Axis Lasers (Blue) */}
              <Cylinder args={[0.015, 0.015, 2, 16]} rotation={[Math.PI/2, 0, 0]}>
                <primitive object={laserBlueMat} attach="material" />
              </Cylinder>
              
              {/* Glowing Atomic Cloud */}
              <group ref={atomsRef}>
                <Sphere args={[0.05, 32, 32]}>
                  <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
                </Sphere>
                <Sphere args={[0.08, 32, 32]}>
                  <meshBasicMaterial color="#a855f7" transparent opacity={0.4} blending={THREE.AdditiveBlending} />
                </Sphere>
                {/* Individual Atoms */}
                {[...Array(50)].map((_, i) => (
                  <Sphere 
                    key={i} 
                    args={[0.005, 8, 8]} 
                    position={[
                      (Math.random() - 0.5) * 0.15,
                      (Math.random() - 0.5) * 0.15,
                      (Math.random() - 0.5) * 0.15
                    ]}
                  >
                    <meshBasicMaterial color="#ffffff" />
                  </Sphere>
                ))}
              </group>
            </group>
          )}
        </group>

        {/* --- Support Structure & Piping --- */}
        {/* Base Platform */}
        <Box args={[8, 0.2, 6]} position={[0, -2.2, -1]} castShadow receiveShadow>
          <primitive object={darkMetalMat} attach="material" />
        </Box>

        {/* Heavy Support Pillars */}
        {[-3, 3].map(x => (
          <group key={x}>
            <Cylinder args={[0.2, 0.2, 2.2, 32]} position={[x, -1.1, -1.5]} castShadow receiveShadow>
              <primitive object={stainlessSteelMat} attach="material" />
            </Cylinder>
            <Cylinder args={[0.3, 0.3, 0.1, 32]} position={[x, -2.1, -1.5]} castShadow receiveShadow>
              <primitive object={darkMetalMat} attach="material" />
            </Cylinder>
          </group>
        ))}

        {/* Cryogenic Pipes (White) */}
        <group position={[-1.5, -1, 1]}>
          <Cylinder args={[0.15, 0.15, 2]} position={[0, 0, 0]} rotation={[0, 0, Math.PI/2]} castShadow receiveShadow>
            <primitive object={whitePipeMat} attach="material" />
          </Cylinder>
          <Sphere args={[0.2, 32, 32]} position={[1, 0, 0]} castShadow receiveShadow>
            <primitive object={whitePipeMat} attach="material" />
          </Sphere>
          <Cylinder args={[0.15, 0.15, 1.5]} position={[1, -0.75, 0]} castShadow receiveShadow>
            <primitive object={whitePipeMat} attach="material" />
          </Cylinder>
        </group>

        {/* Braided Cables */}
        <Tube args={[mainCableCurve, 128, 0.2, 32, false]} castShadow receiveShadow>
          <primitive object={braidMat} attach="material" />
        </Tube>

        {/* Complex Wiring */}
        {complexWires.map((pts, i) => (
          <Wire key={i} points={pts} thickness={0.008 + Math.random() * 0.01} material={Math.random() > 0.5 ? stainlessSteelMat : copperMat} />
        ))}

      </group>
    </group>
  );
};
