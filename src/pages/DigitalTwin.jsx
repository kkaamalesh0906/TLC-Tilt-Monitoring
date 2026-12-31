import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { useArduino } from '../context/ArduinoContext';
import { TLCUnit } from '../components/TLCUnit';
import { Ladle } from '../components/Ladle';
import { MoltenFlow } from '../components/MoltenFlow';
import * as THREE from 'three';
import { Play, Pause, RotateCcw } from 'lucide-react';

const DigitalTwin = () => {
  const {
    sensorData,
    isConnected,
    controlMode,
    switchMode,
    setManualSetpoint
  } = useArduino();
  const [isAnimating, setIsAnimating] = useState(true);
  const [ladleFillLevel, setLadleFillLevel] = useState(0);
  
  const angle = sensorData.fusedAngle || 0;
  const isPouring = angle > 45;

  const StaticEnvironment = () => {
    const housingMaterial = new THREE.MeshStandardMaterial({
        color: 0x8B4513, 
        roughness: 0.6
    });
    const darkMetalMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x333333,
        roughness: 0.9,
        metalness: 0.2
    });

    return (
        <group>
            {/* Left Housing */}
            <mesh position={[-7.5, 0, 0]} receiveShadow material={housingMaterial}>
                <boxGeometry args={[2, 3, 2]} />
            </mesh>
            {/* Right Housing */}
            <mesh position={[7.5, 0, 0]} receiveShadow material={housingMaterial}>
                <boxGeometry args={[2, 3, 2]} />
            </mesh>
            {/* Rail */}
            <mesh position={[0, -2, 0]} receiveShadow material={darkMetalMaterial}>
                <boxGeometry args={[20, 0.2, 1]} />
            </mesh>
        </group>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Digital Twin</h2>
          <p className="mt-1 text-sm text-gray-600">
            Real-time 3D visualization of TLC tilt system
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsAnimating(!isAnimating)}
            className="btn btn-primary flex items-center space-x-2"
          >
            {isAnimating ? (
              <>
                <Pause className="h-4 w-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Resume</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3D Canvas Container */}
      <div className="card relative">
        <div className="bg-white rounded-lg" style={{ height: '600px' }}>
          <Canvas
            shadows
            camera={{ position: [0, 2, 18], fov: 50 }}
            dpr={[1, 2]}
            gl={{ antialias: true, toneMapping: THREE.ReinhardToneMapping, toneMappingExposure: 1.5 }}
          >
            <color attach="background" args={['#ffffff']} />
            <fog attach="fog" args={['#ffffff', 10, 50]} />
            
            <ambientLight intensity={0.5} />
            <directionalLight
              castShadow
              position={[10, 10, 5]}
              intensity={1.5}
              shadow-mapSize={[1024, 1024]}
            />
            
            <StaticEnvironment />
            <TLCUnit angle={isAnimating ? angle : 0} />
            <Ladle isPouring={isAnimating && isPouring} onFillUpdate={(fill) => setLadleFillLevel(fill)} />
            <MoltenFlow isPouring={isAnimating && isPouring} angle={isAnimating ? angle : 0} />
            
            <ContactShadows 
              position={[0, -2.2, 0]} 
              opacity={0.5} 
              scale={25} 
              blur={2} 
              far={10} 
            />
            
            <OrbitControls 
              enablePan={false}
              minPolarAngle={Math.PI / 4}
              maxPolarAngle={Math.PI / 2}
              minDistance={12}
              maxDistance={30}
            />
          </Canvas>
        </div>
        
        {/* TLC Monitor - Top Left */}
        <div className="absolute top-4 left-4 bg-slate-800/90 backdrop-blur-sm border-t-4 border-cyan-400 text-white px-5 py-4 rounded-lg shadow-xl" style={{ minWidth: '260px' }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-cyan-400 font-bold text-sm tracking-wide">TLC MONITOR</h3>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
            <span>UNIT ID</span>
            <span className="text-white font-mono">TLC-042</span>
          </div>
          <div className="bg-slate-900/80 rounded-lg p-4 mb-3">
            <div className="text-xs text-gray-400 mb-1">TILT ANGLE</div>
            <div className="text-4xl font-bold text-white font-mono">{angle.toFixed(1)}°</div>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">STATUS</span>
            <span className="bg-cyan-500 text-white px-2 py-1 rounded text-xs font-semibold">
              {isAnimating ? 'LIVE' : 'STANDBY'}
            </span>
          </div>
        </div>

        {/* Ladle Monitor - Top Right */}
        <div className="absolute top-4 right-4 bg-slate-800/90 backdrop-blur-sm border-t-4 border-orange-400 text-white px-5 py-4 rounded-lg shadow-xl" style={{ minWidth: '260px' }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-orange-400 font-bold text-sm tracking-wide">LADLE MONITOR</h3>
            <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
            <span>FILL LEVEL</span>
            <span className="text-orange-400 font-bold">{(ladleFillLevel * 100).toFixed(0)}%</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900/80 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">TEMP</div>
              <div className="text-xl font-bold text-white font-mono">{sensorData.temperature || 1100} °C</div>
            </div>
            <div className="bg-slate-900/80 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">CAPACITY</div>
              <div className="text-xl font-bold text-white font-mono">{(ladleFillLevel * 5).toFixed(0)} T</div>
            </div>
          </div>
        </div>

        {/* Controls - Bottom Right */}
        <div className="absolute bottom-4 right-4 bg-slate-800/90 backdrop-blur-sm text-white px-5 py-4 rounded-lg shadow-xl" style={{ minWidth: '340px' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-300 font-bold text-sm tracking-wide">CONTROLS</h3>
            <button
              onClick={() => switchMode(controlMode === 'manual' ? 'auto' : 'manual')}
              disabled={sensorData.emergencyStop}
              className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-1 rounded text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {controlMode === 'manual' ? 'MANUAL MODE' : 'AUTO MODE'}
            </button>
          </div>
          <div className="bg-slate-900/80 rounded-lg p-4">
            <input 
              type="range" 
              min="0" 
              max="85"
              step="0.5"
              value={angle} 
              onChange={(event) => setManualSetpoint(Number(event.target.value))}
              disabled={sensorData.emergencyStop || controlMode !== 'manual'}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(angle/85)*100}%, #334155 ${(angle/85)*100}%, #334155 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>0°</span>
              <span className="text-blue-400 font-semibold">{angle.toFixed(1)}°</span>
              <span>85°</span>
            </div>
            <div className="text-xs text-gray-500 mt-2 text-center italic">
              {isConnected ? 'Manual control - Arduino connected' : 'Demo mode - Manual control available'}
            </div>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Tilt Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Current Angle:</span>
              <span className="font-bold text-primary-600">
                {sensorData.fusedAngle.toFixed(2)}°
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Setpoint:</span>
              <span className="font-bold text-success-600">
                {sensorData.setpoint.toFixed(2)}°
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Error:</span>
              <span className="font-bold text-gray-900">
                {Math.abs(sensorData.setpoint - sensorData.fusedAngle).toFixed(2)}°
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Motor Control</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Speed:</span>
              <span className="font-bold text-gray-900">
                {Math.abs(sensorData.motorSpeed).toFixed(0)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Direction:</span>
              <span className="font-bold text-gray-900">
                {sensorData.motorSpeed > 0 ? 'Tilting' : sensorData.motorSpeed < 0 ? 'Returning' : 'Stopped'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Mode:</span>
              <span className={`badge ${sensorData.mode === 'auto' ? 'badge-info' : 'badge-warning'}`}>
                {sensorData.mode || 'Manual'}
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Safety Status</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Connection:</span>
              <span className={`badge ${isConnected ? 'badge-success' : 'badge-danger'}`}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Emergency Stop:</span>
              <span className={`badge ${sensorData.emergencyStop ? 'badge-danger' : 'badge-success'}`}>
                {sensorData.emergencyStop ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Angle Limit:</span>
              <span className={`badge ${sensorData.fusedAngle > 80 ? 'badge-warning' : 'badge-success'}`}>
                {sensorData.fusedAngle > 80 ? 'Near Limit' : 'Normal'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DigitalTwin;
