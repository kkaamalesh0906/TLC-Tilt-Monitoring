import React from 'react';
import { SimulationData } from '../types';

interface HUDProps {
    data: SimulationData;
    onAngleChange: (angle: number) => void;
    onReset?: () => void;
    onConnect?: () => void;
    onDisconnect?: () => void;
}

export const HUD: React.FC<HUDProps> = ({ 
    data, 
    onAngleChange, 
    onReset,
    onConnect,
    onDisconnect
}) => {
    const isEmergency = data.status === 'EMERGENCY';
    const isStreaming = data.status === 'STREAMING';

    return (
        <div className="absolute inset-0 z-10 pointer-events-none p-6">
            
            {/* Emergency Alert Overlay */}
            {isEmergency && (
                <div className="absolute top-0 left-0 w-full h-full bg-red-900/40 backdrop-blur-sm z-50 flex flex-col items-center justify-center pointer-events-auto">
                    <div className="bg-black/90 border-2 border-red-500 p-8 rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.5)] max-w-md text-center">
                        <div className="text-6xl mb-4">⚠️</div>
                        <h2 className="text-3xl font-bold text-red-500 mb-2 tracking-widest uppercase">Emergency Stop</h2>
                        <p className="text-white text-lg mb-6 font-mono">{data.emergencyAlert}</p>
                        <button 
                            onClick={onReset}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105 shadow-lg border border-red-400"
                        >
                            ACKNOWLEDGE & RESET SYSTEM
                        </button>
                    </div>
                </div>
            )}

            {/* Left Panel: TLC Monitor */}
            <div className="absolute top-6 left-6 bg-black/80 backdrop-blur-md p-5 rounded-xl border-t-4 border-cyan-500 shadow-2xl w-[280px] pointer-events-auto">
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/10">
                    <span className="text-cyan-400 font-bold tracking-widest font-mono text-sm uppercase">TLC MONITOR</span>
                    <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] 
                        ${data.status === 'STREAMING' ? 'bg-blue-500 text-blue-500 animate-pulse' : 
                          data.status === 'LIVE' ? 'bg-emerald-500 text-emerald-500 animate-pulse' :
                          data.status === 'EMERGENCY' ? 'bg-red-600 text-red-600 animate-ping' : 
                          'bg-gray-500 text-gray-500'}`} 
                    />
                </div>
                
                <div className="space-y-4">
                    {/* Connection Status */}
                    <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-400">CONNECTION</span>
                        <span className={`font-bold px-2 py-0.5 rounded ${
                            data.wsConnected 
                                ? 'bg-green-500/20 text-green-400' 
                                : 'bg-gray-500/20 text-gray-400'
                        }`}>
                            {data.wsConnected ? '🔌 ARDUINO' : 'MANUAL'}
                        </span>
                    </div>

                    {/* Angle Display */}
                    <div className={`text-center py-3 bg-black/40 rounded-lg border ${
                        isEmergency ? 'border-red-500/50 bg-red-900/20' : 
                        isStreaming ? 'border-blue-500/50 bg-blue-900/10' : 
                        'border-white/5'
                    }`}>
                        <div className="text-gray-500 text-[10px] uppercase tracking-widest mb-1">Tilt Angle</div>
                        <div className="flex items-baseline justify-center gap-1">
                            <span className={`text-5xl font-mono font-bold tracking-tighter tabular-nums ${
                                data.isPouring ? 'text-orange-500 drop-shadow-[0_0_10px_rgba(249,115,22,0.5)]' : 
                                isStreaming ? 'text-blue-400' :
                                'text-white'
                            }`}>
                                {data.angle.toFixed(1)}
                            </span>
                            <span className="text-xl text-cyan-500">°</span>
                        </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex justify-between items-center pt-1">
                        <span className="text-gray-500 text-xs">STATUS</span>
                        {data.status === 'EMERGENCY' ? (
                            <div className="inline-flex items-center gap-1.5 bg-red-600 px-2 py-1 rounded border border-red-400">
                                <span className="text-[10px] font-bold text-white tracking-wider uppercase">EMERGENCY</span>
                            </div>
                        ) : data.status === 'STREAMING' ? (
                            <div className="inline-flex items-center gap-1.5 bg-blue-600 px-2 py-1 rounded border border-blue-400">
                                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                                <span className="text-[10px] font-bold text-white tracking-wider uppercase">STREAMING</span>
                            </div>
                        ) : data.isPouring ? (
                            <div className="inline-flex items-center gap-1.5 bg-orange-500/20 px-2 py-1 rounded border border-orange-500/30">
                                <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-ping"></span>
                                <span className="text-[10px] font-bold text-orange-400 tracking-wider uppercase">POURING</span>
                            </div>
                        ) : (
                            <div className="inline-flex items-center gap-1.5 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-500/20">
                                <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full"></span>
                                <span className="text-[10px] font-bold text-cyan-400 tracking-wider uppercase">STANDBY</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right Panel: Ladle Monitor */}
            <div className={`absolute top-6 right-6 bg-black/80 backdrop-blur-md p-5 rounded-xl border-t-4 shadow-2xl w-[280px] pointer-events-auto transition-colors duration-300 ${
                isEmergency ? 'border-red-500' : 'border-orange-500'
            }`}>
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/10">
                    <span className={`${isEmergency ? 'text-red-400' : 'text-orange-400'} font-bold tracking-widest font-mono text-sm uppercase`}>
                        LADLE MONITOR
                    </span>
                    <div className={`w-2 h-2 rounded-full ${
                        data.ladleFillLevel > 99 ? 'bg-red-500 animate-pulse' : 
                        data.ladleFillLevel > 0 ? 'bg-orange-500' : 
                        'bg-gray-600'
                    }`} />
                </div>

                <div className="space-y-4">
                    {/* Fill Level Display */}
                    <div className="relative pt-1">
                        <div className="flex justify-between text-xs mb-1 font-mono">
                            <span className="text-gray-400">FILL LEVEL</span>
                            <span className={`${data.ladleFillLevel >= 100 ? 'text-red-500 animate-pulse' : 'text-orange-300'} font-bold`}>
                                {data.ladleFillLevel.toFixed(0)}%
                            </span>
                        </div>
                        <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                            <div 
                                className={`h-full transition-all duration-300 ease-out ${
                                    data.ladleFillLevel >= 100 ? 'bg-red-500' : 'bg-gradient-to-r from-orange-600 to-yellow-400'
                                }`}
                                style={{ width: `${Math.min(data.ladleFillLevel, 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className="bg-white/5 p-2 rounded border border-white/5 text-center">
                            <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-0.5">Temp</div>
                            <div className="text-lg font-mono font-bold text-white tabular-nums">
                                {data.ladleTemp} <span className="text-xs text-gray-500 font-normal">°C</span>
                            </div>
                        </div>
                        <div className="bg-white/5 p-2 rounded border border-white/5 text-center">
                            <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-0.5">Capacity</div>
                            <div className="text-lg font-mono font-bold text-white tabular-nums">
                                {(data.ladleFillLevel * 1.5).toFixed(0)} <span className="text-xs text-gray-500 font-normal">T</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Control Panel */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 pointer-events-auto">
                <div className="bg-black/80 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-2xl min-w-[450px]">
                    {/* Header with Arduino Controls */}
                    <div className="flex justify-between items-center mb-4">
                        <label className="text-cyan-400 font-bold text-sm">
                            Tilt Angle: <span className={`${data.isPouring ? 'text-orange-500' : 'text-white'}`}>
                                {data.angle.toFixed(1)}°
                            </span>
                        </label>
                        
                        {/* Arduino Connection Buttons */}
                        <div className="flex gap-2 items-center">
                            <button
                                onClick={onConnect}
                                disabled={data.wsConnected}
                                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                                    data.wsConnected 
                                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                                        : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5'
                                }`}
                            >
                                🔌 Connect Arduino
                            </button>
                            <button
                                onClick={onDisconnect}
                                disabled={!data.wsConnected}
                                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                                    !data.wsConnected 
                                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                                        : 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:shadow-lg hover:shadow-orange-500/30 hover:-translate-y-0.5'
                                }`}
                            >
                                ⏹ Disconnect
                            </button>
                            <span className={`text-sm px-3 py-1 rounded ${
                                data.wsConnected 
                                    ? 'bg-blue-500/20 text-blue-400' 
                                    : 'bg-gray-500/20 text-gray-400'
                            }`}>
                                {data.wsConnected ? 'Streaming' : 'Disconnected'}
                            </span>
                        </div>
                    </div>
                    
                    {/* Slider */}
                    <div className={`relative transition-opacity ${data.wsConnected ? 'opacity-50' : 'opacity-100'}`}>
                        <input 
                            type="range" 
                            min="0" 
                            max="89" 
                            step="0.5"
                            value={data.angle}
                            onChange={(e) => onAngleChange(parseFloat(e.target.value))}
                            disabled={isEmergency || data.wsConnected}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 disabled:cursor-not-allowed"
                            style={{
                                background: `linear-gradient(to right, ${data.isPouring ? '#f97316' : '#06b6d4'} 0%, ${data.isPouring ? '#f97316' : '#06b6d4'} ${(data.angle / 89) * 100}%, #374151 ${(data.angle / 89) * 100}%, #374151 100%)`
                            }}
                        />
                        
                        <div className="flex justify-between mt-2 text-[10px] font-mono text-gray-500">
                            <span>0°</span>
                            <span className="text-orange-500">45° (Pour)</span>
                            <span>89°</span>
                        </div>
                        
                        {data.wsConnected && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-blue-400 text-xs font-bold bg-black/80 px-3 py-1 rounded">
                                    ARDUINO CONTROL ACTIVE
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};