import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { FallbackLADModel } from './LADModel';
import { ReceivingLadle } from './ReceivingLadle';
import { LiquidParticles, LiquidStream } from './LiquidParticles';
import * as THREE from 'three';

interface SceneProps {
    angle: number;
    isPouring: boolean;
    onLadleUpdate?: (fillPct: number) => void;
}

// Ground plane component
const Ground: React.FC = () => {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, 0]} receiveShadow>
            <planeGeometry args={[50, 50]} />
            <meshStandardMaterial 
                color="#1a1a2e" 
                roughness={0.8}
                metalness={0.2}
            />
        </mesh>
    );
};

// Static environment (stands, rails)
const StaticEnvironment: React.FC = () => {
    return (
        <group>
            {/* Left Stand */}
            <mesh position={[-7.5, -3, 0]} castShadow receiveShadow>
                <boxGeometry args={[2, 6, 2]} />
                <meshStandardMaterial color="#8B4513" roughness={0.6} />
            </mesh>
            
            {/* Right Stand */}
            <mesh position={[7.5, -3, 0]} castShadow receiveShadow>
                <boxGeometry args={[2, 6, 2]} />
                <meshStandardMaterial color="#8B4513" roughness={0.6} />
            </mesh>
            
            {/* Rail */}
            <mesh position={[0, -5.9, 0]} receiveShadow>
                <boxGeometry args={[20, 0.2, 1]} />
                <meshStandardMaterial color="#333333" roughness={0.9} metalness={0.2} />
            </mesh>
        </group>
    );
};

// Loading fallback
const LoadingFallback: React.FC = () => (
    <mesh>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.5} />
    </mesh>
);

export const Scene: React.FC<SceneProps> = ({ 
    angle, 
    isPouring, 
    onLadleUpdate
}) => {
    return (
        <Canvas
            shadows
            camera={{ position: [15, 8, 15], fov: 50 }}
            dpr={[1, 2]}
            gl={{ 
                antialias: true, 
                toneMapping: THREE.ReinhardToneMapping, 
                toneMappingExposure: 1.5 
            }}
            style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }}
        >
            {/* Lighting */}
            <ambientLight intensity={0.5} />
            <directionalLight 
                position={[10, 15, 10]} 
                intensity={1.5} 
                castShadow 
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
            />
            <directionalLight position={[-10, 5, -5]} intensity={0.5} color="#4455ff" />
            <pointLight position={[0, 10, 0]} intensity={0.3} />
            
            {/* Orange glow when pouring */}
            {isPouring && (
                <pointLight 
                    position={[0, -2, 2.5]} 
                    color="#ff4400" 
                    intensity={3} 
                    distance={15} 
                    decay={2} 
                />
            )}

            <Suspense fallback={<LoadingFallback />}>
                {/* Main LAD Model */}
                <FallbackLADModel angle={angle} />
                
                {/* Static Environment */}
                <StaticEnvironment />
                
                {/* Receiving Ladle */}
                <ReceivingLadle isPouring={isPouring} onFillUpdate={onLadleUpdate} />
                
                {/* Liquid Effects */}
                <LiquidStream isPouring={isPouring} angle={angle} />
                <LiquidParticles isPouring={isPouring} angle={angle} maxParticles={800} />
                
                {/* Ground */}
                <Ground />
            </Suspense>

            {/* Shadows */}
            <ContactShadows 
                opacity={0.5} 
                scale={30} 
                blur={2.0} 
                far={10} 
                resolution={256} 
                color="#000000"
                position={[0, -6, 0]}
            />
            
            {/* Camera Controls */}
            <OrbitControls 
                minPolarAngle={Math.PI / 6} 
                maxPolarAngle={Math.PI / 1.8}
                enablePan={true}
                minDistance={8}
                maxDistance={40}
                target={[0, -2, 0]}
            />
        </Canvas>
    );
};