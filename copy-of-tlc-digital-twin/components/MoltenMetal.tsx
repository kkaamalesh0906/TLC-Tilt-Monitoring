import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MoltenMetalProps {
  isPouring: boolean;
  angle: number;
}

export const MoltenMetal: React.FC<MoltenMetalProps> = ({ isPouring, angle }) => {
  const streamMeshRef = useRef<THREE.Mesh>(null);
  
  // Particles for splash/smoke effect
  const count = 500;
  const geomRef = useRef<THREE.BufferGeometry>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] = -100;
      spd[i] = Math.random() * 0.4 + 0.1;
    }
    return { positions: pos, speeds: spd };
  }, []);

  useFrame(() => {
    const rad = THREE.MathUtils.degToRad(angle);
    // Spout kinematics
    const pivotRadius = 1.9; 
    const spoutY = pivotRadius * Math.cos(rad);
    const spoutZ = pivotRadius * Math.sin(rad);
    
    // 1. Update Solid Stream Mesh
    if (streamMeshRef.current) {
        if (isPouring) {
            streamMeshRef.current.visible = true;
            
            // Start Point: Spout (0, spoutY, spoutZ)
            // End Point: Ladle Bottom approx (0, -6, 2.5) -> Stream flows down, so Z is constant based on spout?
            // Gravity pulls straight down. So X=0, Z=spoutZ.
            // Stream goes from Y=spoutY to Y=-6 (inside ladle).
            
            const bottomY = -5.0; // Approx inside ladle
            const height = spoutY - bottomY;
            const midY = (spoutY + bottomY) / 2;
            
            streamMeshRef.current.position.set(0, midY, spoutZ);
            streamMeshRef.current.scale.set(1, height, 1);
        } else {
            streamMeshRef.current.visible = false;
        }
    }

    // 2. Update Splash Particles
    if (geomRef.current) {
        const posAttribute = geomRef.current.attributes.position as THREE.BufferAttribute;
        const posArray = posAttribute.array as Float32Array;
        
        const gravity = 0.05;

        for (let i = 0; i < count; i++) {
          if (isPouring) {
            let y = posArray[i * 3 + 1];
            
            // Reset if below floor
            if (y < -6) {
                // Reset to spout
                posArray[i * 3] = (Math.random() - 0.5) * 0.2; 
                posArray[i * 3 + 1] = spoutY - (Math.random() * 0.5);
                posArray[i * 3 + 2] = spoutZ + (Math.random() - 0.5) * 0.2;
                speeds[i] = 0.1;
            } else {
                speeds[i] += gravity;
                posArray[i * 3 + 1] -= speeds[i];
                
                // Keep X/Z relatively tight to stream
                const centerZ = spoutZ;
                const diffZ = posArray[i * 3 + 2] - centerZ;
                posArray[i * 3 + 2] -= diffZ * 0.05; // Converge
            }
          } else {
            posArray[i * 3 + 1] = -100;
          }
        }
        posAttribute.needsUpdate = true;
    }
  });

  return (
    <group>
        {/* Solid Stream Core */}
        <mesh ref={streamMeshRef} visible={false}>
            <cylinderGeometry args={[0.15, 0.12, 1, 16]} />
            <meshBasicMaterial color="#ffddaa" />
            
            {/* Outer Glow of stream */}
            <mesh scale={[1.5, 1.02, 1.5]}>
                 <cylinderGeometry args={[0.15, 0.12, 1, 16]} />
                 <meshBasicMaterial color="#ff4400" transparent opacity={0.4} side={THREE.BackSide} />
            </mesh>
        </mesh>

        {/* Splash Particles */}
        <points ref={pointsRef}>
          <bufferGeometry ref={geomRef}>
            <bufferAttribute
              attach="attributes-position"
              count={count}
              array={positions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#ffaa44" 
            size={0.4}
            transparent
            opacity={0.6}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
    </group>
  );
};