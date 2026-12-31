import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import * as THREE from 'three';

interface LADModelProps {
    angle: number;
    modelUrl?: string;
}

export const LADModel: React.FC<LADModelProps> = ({ angle, modelUrl = '/LADDLE.obj' }) => {
    const groupRef = useRef<THREE.Group>(null);
    const ladComponentRef = useRef<THREE.Object3D | null>(null);
    const pivotRef = useRef<THREE.Group | null>(null);
    
    // Load the OBJ model
    const obj = useLoader(OBJLoader, modelUrl);

    // Process the loaded model
    useEffect(() => {
        if (!obj) return;

        // Clone to avoid mutating the cached loader result
        const model = obj.clone();
        
        // Apply materials to make it visible
        model.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                
                // Create a standard material based on the object name
                const name = child.name.toLowerCase();
                let color = 0x888888;
                let metalness = 0.5;
                let roughness = 0.6;

                if (name.includes('lad') && !name.includes('lad2')) {
                    // Main ladle - darker metal
                    color = 0x555555;
                    metalness = 0.7;
                    roughness = 0.4;
                } else if (name.includes('lad2')) {
                    // Receiving ladle
                    color = 0x333333;
                    metalness = 0.3;
                    roughness = 0.8;
                } else if (name.includes('stand') || name.includes('base')) {
                    // Stand/support structure
                    color = 0x8B4513;
                    metalness = 0.2;
                    roughness = 0.9;
                }

                mesh.material = new THREE.MeshStandardMaterial({
                    color,
                    metalness,
                    roughness,
                    side: THREE.DoubleSide
                });
                
                mesh.castShadow = true;
                mesh.receiveShadow = true;
            }
        });

        // Recenter and scale model
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        
        // Center the model
        model.position.sub(center);
        
        // Scale to fit view (target size ~10 units)
        const desiredSize = 10;
        const scale = maxDim > 0 ? desiredSize / maxDim : 1;
        model.scale.setScalar(scale);

        // Find the main 'lad' component for rotation
        model.traverse((child) => {
            if (child.name.toLowerCase() === 'lad') {
                ladComponentRef.current = child;
                
                // Create a pivot group for proper rotation
                const pivot = new THREE.Group();
                pivot.name = 'ladPivot';
                
                // Get the lad's bounding box center for pivot point
                const ladBox = new THREE.Box3().setFromObject(child);
                const ladCenter = ladBox.getCenter(new THREE.Vector3());
                
                // Position pivot at the center of the lad
                pivot.position.copy(ladCenter);
                
                // Move lad to be relative to pivot
                const originalParent = child.parent;
                if (originalParent) {
                    originalParent.add(pivot);
                    pivot.attach(child);
                    child.position.sub(ladCenter);
                }
                
                pivotRef.current = pivot;
            }
        });

        // Add to scene
        if (groupRef.current) {
            // Clear existing children
            while (groupRef.current.children.length > 0) {
                groupRef.current.remove(groupRef.current.children[0]);
            }
            groupRef.current.add(model);
        }
    }, [obj]);

    // Animate rotation based on angle
    useFrame(() => {
        if (pivotRef.current) {
            // Convert degrees to radians and apply rotation
            const targetRad = THREE.MathUtils.degToRad(angle);
            
            // Smooth interpolation for fluid animation
            const currentRot = pivotRef.current.rotation.x;
            const newRot = THREE.MathUtils.lerp(currentRot, targetRad, 0.1);
            
            pivotRef.current.rotation.x = newRot;
        }
    });

    return <group ref={groupRef} />;
};

// Fallback component when OBJ isn't available
export const FallbackLADModel: React.FC<{ angle: number }> = ({ angle }) => {
    const groupRef = useRef<THREE.Group>(null);
    
    const metalMaterial = useMemo(() => new THREE.MeshStandardMaterial({ 
        color: 0x555555, 
        roughness: 0.6,
        metalness: 0.5
    }), []);

    useFrame(() => {
        if (groupRef.current) {
            const targetRad = THREE.MathUtils.degToRad(angle);
            groupRef.current.rotation.x = THREE.MathUtils.lerp(
                groupRef.current.rotation.x, 
                targetRad, 
                0.1
            );
        }
    });

    return (
        <group ref={groupRef}>
            {/* Main Torpedo Body */}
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

            {/* Spout */}
            <group position={[0, 1.75, 0]}>
                <mesh rotation={[Math.PI/2, 0, 0]}>
                    <torusGeometry args={[0.75, 0.25, 16, 48]} />
                    <meshStandardMaterial color={0x222222} roughness={0.9} metalness={0.2} />
                </mesh>
            </group>
        </group>
    );
};
