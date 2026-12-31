import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshWobbleMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface TLCUnitProps {
  angle: number;
}

export const TLCUnit: React.FC<TLCUnitProps> = ({ angle }) => {
  const groupRef = useRef<THREE.Group>(null);
  const internalBathRef = useRef<THREE.Mesh>(null);
  
  useFrame(() => {
    if (groupRef.current) {
      const targetRad = THREE.MathUtils.degToRad(angle);
      groupRef.current.rotation.x = targetRad;

      // Counter-rotate the internal bath so the liquid surface stays level with the ground
      if (internalBathRef.current) {
        internalBathRef.current.rotation.x = -targetRad - (Math.PI / 2); 
      }
    }
  });

  const metalMaterial = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: 0x555555, 
    roughness: 0.6,
    metalness: 0.5
  }), []);

  const darkMetalMaterial = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: 0x222222,
    roughness: 0.9,
    metalness: 0.2,
  }), []);

  return (
    <group ref={groupRef}>
      {/* Main Cylinder Body */}
      <mesh castShadow rotation={[0, 0, Math.PI / 2]} material={metalMaterial}>
        <cylinderGeometry args={[1.8, 1.8, 6, 32]} />
      </mesh>

      {/* Left Cone */}
      <mesh castShadow position={[-4.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={metalMaterial}>
        <cylinderGeometry args={[0.6, 1.8, 3.5, 32]} />
      </mesh>

      {/* Right Cone */}
      <mesh castShadow position={[4.75, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={metalMaterial}>
        <cylinderGeometry args={[0.6, 1.8, 3.5, 32]} />
      </mesh>

      {/* Spout Group - Heavy Rim Style */}
      <group position={[0, 1.75, 0]}>
         {/* Thick Rounded Rim (Torus) */}
        <mesh rotation={[Math.PI/2, 0, 0]} material={darkMetalMaterial}>
            <torusGeometry args={[0.75, 0.25, 16, 48]} />
        </mesh>
        
        {/* Dark Interior / Lava Bath */}
        {/* Positioned slightly up to avoid z-fighting with main cylinder body which is at y=~1.8 max */}
        <group position={[0, 0.05, 0]}>
            <mesh ref={internalBathRef} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.7, 32]} />
                <MeshWobbleMaterial 
                    color="#ff4400"
                    emissive="#ff1100"
                    emissiveIntensity={2}
                    factor={0.1}
                    speed={2}
                />
            </mesh>
            <pointLight distance={4} intensity={4} color="#ff6600" decay={2} position={[0, 1, 0]} />
            <Sparkles 
                count={60}
                scale={[1.0, 1.5, 1.0]}
                position={[0, 0.5, 0]}
                size={8}
                speed={0.8}
                opacity={0.8}
                color="#ffaa00"
            />
        </group>
      </group>
    </group>
  );
};