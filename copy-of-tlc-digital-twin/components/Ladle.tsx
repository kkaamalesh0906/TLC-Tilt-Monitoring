import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

interface LadleProps {
  isPouring: boolean;
  onFillUpdate?: (fillPct: number) => void;
}

export const Ladle: React.FC<LadleProps> = ({ isPouring, onFillUpdate }) => {
  const fillProgress = useRef(0);
  const liquidGroupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    // Fill Logic
    const rate = isPouring ? 0.08 : 0.01; 
    
    if (isPouring && fillProgress.current < 1.0) {
        fillProgress.current += delta * rate;
    } else if (!isPouring && fillProgress.current > 0.0) {
         // Cool/drain slowly
         // In this demo, maybe we just keep it if it's full? 
         // But for replayability, let's drain slowly if not pouring
         // fillProgress.current -= delta * 0.01;
    }
    
    fillProgress.current = Math.max(0, Math.min(fillProgress.current, 1.0));

    // Update parent state for HUD
    if (onFillUpdate) {
        onFillUpdate(fillProgress.current);
    }

    if (liquidGroupRef.current) {
        // Calculate liquid height based on geometry
        // Bucket: Height 3.5. Positioned at y=-4.5.
        // Geometry center is 0. So top is 1.75, bottom is -1.75.
        // Local Y relative to Ladle Group center (which is at -4.5)
        
        const bottomY = -1.6;
        const topY = 1.6;
        const currentY = bottomY + (fillProgress.current * (topY - bottomY));
        
        liquidGroupRef.current.position.y = currentY;
        liquidGroupRef.current.visible = fillProgress.current > 0.01;
    }
  });

  const material = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: '#1a1a1a', 
    roughness: 0.8,
    metalness: 0.2,
    side: THREE.DoubleSide
  }), []);

  return (
    <group position={[0, -4.5, 2.5]}>
      {/* Simple Bucket Geometry - Open Ended to see inside */}
      <mesh material={material} castShadow receiveShadow>
        <cylinderGeometry args={[1.8, 1.6, 3.5, 32, 1, true]} />
      </mesh>
      
      {/* Bottom Cap */}
      <mesh position={[0, -1.75, 0]} rotation={[-Math.PI/2, 0, 0]} material={material} receiveShadow>
         <circleGeometry args={[1.6, 32]} />
      </mesh>
      
      {/* Black rim to hide thin edges */}
      <mesh position={[0, 1.75, 0]} material={material} rotation={[-Math.PI/2, 0, 0]}>
         <ringGeometry args={[1.6, 1.8, 32]} />
      </mesh>

      {/* Rising Liquid Surface */}
      <group ref={liquidGroupRef}>
         {/* Main Molten Surface - Bright flat disk */}
         <mesh rotation={[-Math.PI/2, 0, 0]}>
             <circleGeometry args={[1.55, 32]} />
             <meshBasicMaterial color="#ff5500" />
         </mesh>
         
         {/* Hot Center / Impact Zone */}
         <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
             <circleGeometry args={[0.8, 32]} />
             <meshBasicMaterial color="#ffaa88" transparent opacity={0.8} />
         </mesh>

         {/* Glow Sprite for volume feeling */}
         <pointLight color="#ff3300" intensity={1} distance={3} decay={2} position={[0, 0.5, 0]} />
         
         {/* Embers/Sparks rising from surface */}
         <Sparkles 
            count={50} 
            scale={[1.5, 2, 1.5]} 
            position={[0, 1, 0]} 
            color="#ffffaa" 
            size={4} 
            speed={2} 
            opacity={0.8}
         />
      </group>
    </group>
  );
};