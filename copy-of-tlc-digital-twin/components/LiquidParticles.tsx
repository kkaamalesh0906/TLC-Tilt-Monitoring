import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface LiquidParticlesProps {
    isPouring: boolean;
    angle: number;
    maxParticles?: number;
}

interface ParticleData {
    active: boolean;
    velocity: THREE.Vector3;
    life: number;
}

export const LiquidParticles: React.FC<LiquidParticlesProps> = ({ 
    isPouring, 
    angle,
    maxParticles = 500 
}) => {
    const pointsRef = useRef<THREE.Points>(null);
    const particleDataRef = useRef<ParticleData[]>([]);

    // Initialize particle system
    const { geometry, positions, colors } = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(maxParticles * 3);
        const col = new Float32Array(maxParticles * 3);
        
        // Initialize all particles below view
        for (let i = 0; i < maxParticles; i++) {
            pos[i * 3] = 0;
            pos[i * 3 + 1] = -100;
            pos[i * 3 + 2] = 0;
            
            // Orange/yellow molten metal color
            col[i * 3] = 1.0;     // R
            col[i * 3 + 1] = 0.4 + Math.random() * 0.3; // G
            col[i * 3 + 2] = 0.0; // B
            
            particleDataRef.current[i] = {
                active: false,
                velocity: new THREE.Vector3(),
                life: 0
            };
        }
        
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        
        return { geometry: geo, positions: pos, colors: col };
    }, [maxParticles]);

    useFrame((state, delta) => {
        if (!pointsRef.current) return;
        
        const posAttr = geometry.attributes.position as THREE.BufferAttribute;
        const posArray = posAttr.array as Float32Array;
        
        const rad = THREE.MathUtils.degToRad(angle);
        const pivotRadius = 2.0;
        
        // Calculate spout position based on tilt angle
        const spoutY = pivotRadius * Math.cos(rad);
        const spoutZ = pivotRadius * Math.sin(rad);
        
        // Target ladle position
        const targetY = -4.5;
        const targetZ = 2.5;
        
        const gravity = 15.0;
        const spawnRate = isPouring ? 20 : 0; // Particles per frame
        
        let spawned = 0;
        
        for (let i = 0; i < maxParticles; i++) {
            const data = particleDataRef.current[i];
            
            if (data.active) {
                // Update active particle
                data.velocity.y -= gravity * delta;
                
                posArray[i * 3] += data.velocity.x * delta;
                posArray[i * 3 + 1] += data.velocity.y * delta;
                posArray[i * 3 + 2] += data.velocity.z * delta;
                
                data.life -= delta;
                
                // Check if particle should die (below ladle or expired)
                if (posArray[i * 3 + 1] < targetY - 2 || data.life <= 0) {
                    data.active = false;
                    posArray[i * 3 + 1] = -100;
                }
            } else if (isPouring && spawned < spawnRate) {
                // Spawn new particle at spout
                data.active = true;
                data.life = 2.0;
                
                // Position at spout with slight randomness
                posArray[i * 3] = (Math.random() - 0.5) * 0.3;
                posArray[i * 3 + 1] = spoutY;
                posArray[i * 3 + 2] = spoutZ + (Math.random() - 0.5) * 0.3;
                
                // Initial velocity - flowing towards target ladle
                const dirToTarget = new THREE.Vector3(
                    0,
                    -2,
                    (targetZ - spoutZ) * 0.3
                );
                dirToTarget.normalize();
                
                data.velocity.set(
                    (Math.random() - 0.5) * 0.5,
                    -1 - Math.random() * 2,
                    dirToTarget.z * 2 + (Math.random() - 0.5) * 0.5
                );
                
                spawned++;
            }
        }
        
        posAttr.needsUpdate = true;
    });

    const material = useMemo(() => new THREE.PointsMaterial({
        size: 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    }), []);

    return (
        <points ref={pointsRef} geometry={geometry} material={material} />
    );
};

// Solid stream component for the main pour
export const LiquidStream: React.FC<{ isPouring: boolean; angle: number }> = ({ isPouring, angle }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    
    useFrame(() => {
        if (!meshRef.current) return;
        
        if (isPouring) {
            meshRef.current.visible = true;
            
            const rad = THREE.MathUtils.degToRad(angle);
            const pivotRadius = 2.0;
            
            const spoutY = pivotRadius * Math.cos(rad);
            const spoutZ = pivotRadius * Math.sin(rad);
            
            const bottomY = -4.0;
            const height = Math.abs(spoutY - bottomY);
            const midY = (spoutY + bottomY) / 2;
            
            meshRef.current.position.set(0, midY, spoutZ + 0.5);
            meshRef.current.scale.set(1, height, 1);
            
            // Slight tilt towards target
            meshRef.current.rotation.x = -0.1;
        } else {
            meshRef.current.visible = false;
        }
    });
    
    return (
        <mesh ref={meshRef} visible={false}>
            <cylinderGeometry args={[0.12, 0.15, 1, 16]} />
            <meshBasicMaterial color="#ffaa44" transparent opacity={0.9} />
        </mesh>
    );
};
