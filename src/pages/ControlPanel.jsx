import { useState } from 'react';
import { useArduino } from '../context/ArduinoContext';
import { 
  Power, 
  RotateCcw, 
  AlertTriangle, 
  Sliders,
  Play,
  Pause
} from 'lucide-react';

const ControlPanel = () => {
  const { 
    sensorData, 
    controlMode,
    switchMode,
    setManualSetpoint,
    emergencyStop,
    resetSystem,
    isConnected 
  } = useArduino();

  const [manualAngle, setManualAngle] = useState(0);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const handleModeSwitch = async (mode) => {
    await switchMode(mode);
  };

  const handleSetAngle = async () => {
    if (manualAngle < 0 || manualAngle > 85) {
      alert('Angle must be between 0° and 85°');
      return;
    }
    await setManualSetpoint(manualAngle);
  };

  const handleEmergencyStop = async () => {
    if (confirm('Are you sure you want to trigger emergency stop?')) {
      await emergencyStop();
    }
  };

  const handleReset = async () => {
    await resetSystem();
    setShowConfirmReset(false);
  };

  // Quick angle presets
  const anglePresets = [
    { label: '0° (Home)', value: 0 },
    { label: '30° (Low)', value: 30 },
    { label: '45° (Medium)', value: 45 },
    { label: '60° (High)', value: 60 },
    { label: '75° (Max)', value: 75 },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Control Panel</h2>
        <p className="mt-1 text-sm text-gray-600">
          Manual control and system management
        </p>
      </div>

      {/* Connection Warning */}
      {!isConnected && (
        <div className="bg-warning-50 border-l-4 border-warning-400 p-4 rounded-lg">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-warning-600 mr-3" />
            <p className="text-warning-700">
              <strong>Demo Mode:</strong> Arduino is not connected. Manual controls and safety actions still work locally.
            </p>
          </div>
        </div>
      )}

      {/* Emergency Stop Active Warning */}
      {sensorData.emergencyStop && (
        <div className="bg-danger-50 border-l-4 border-danger-400 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Power className="h-5 w-5 text-danger-600 mr-3" />
              <p className="text-danger-700">
                <strong>Emergency Stop Active:</strong> System is halted. Reset required.
              </p>
            </div>
            <button
              onClick={() => setShowConfirmReset(true)}
              className="btn btn-danger"
              disabled={!isConnected}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset System
            </button>
          </div>
        </div>
      )}

      {/* Control Mode Selection */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Sliders className="h-5 w-5 mr-2" />
          Control Mode
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => handleModeSwitch('manual')}
            disabled={sensorData.emergencyStop}
            className={`p-6 rounded-lg border-2 transition-all ${
              controlMode === 'manual'
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-300 hover:border-gray-400'
            } ${sensorData.emergencyStop && 'opacity-50 cursor-not-allowed'}`}
          >
            <div className="flex items-center justify-center mb-2">
              <Play className={`h-8 w-8 ${controlMode === 'manual' ? 'text-primary-600' : 'text-gray-400'}`} />
            </div>
            <h4 className="font-semibold text-lg">Manual Mode</h4>
            <p className="text-sm text-gray-600 mt-1">
              Direct operator control of tilt angle
            </p>
          </button>

          <button
            onClick={() => handleModeSwitch('auto')}
            disabled={sensorData.emergencyStop}
            className={`p-6 rounded-lg border-2 transition-all ${
              controlMode === 'auto'
                ? 'border-success-500 bg-success-50'
                : 'border-gray-300 hover:border-gray-400'
            } ${sensorData.emergencyStop && 'opacity-50 cursor-not-allowed'}`}
          >
            <div className="flex items-center justify-center mb-2">
              <Pause className={`h-8 w-8 ${controlMode === 'auto' ? 'text-success-600' : 'text-gray-400'}`} />
            </div>
            <h4 className="font-semibold text-lg">Autonomous Mode</h4>
            <p className="text-sm text-gray-600 mt-1">
              ML-based automatic control
            </p>
          </button>
        </div>
      </div>

      {/* Manual Control */}
      {controlMode === 'manual' && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Manual Angle Control</h3>
          
          {/* Angle Slider */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">
                Target Angle
              </label>
              <span className="text-2xl font-bold text-primary-600">
                {manualAngle}°
              </span>
            </div>
            
            <input
              type="range"
              min="0"
              max="85"
              value={manualAngle}
              onChange={(e) => setManualAngle(Number(e.target.value))}
              disabled={sensorData.emergencyStop}
              className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
            />
            
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0°</span>
              <span>85° (Max)</span>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="mb-6">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Quick Presets
            </label>
            <div className="grid grid-cols-5 gap-2">
              {anglePresets.map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => setManualAngle(preset.value)}
                  disabled={sensorData.emergencyStop}
                  className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Set Button */}
          <button
            onClick={handleSetAngle}
            disabled={sensorData.emergencyStop}
            className="btn btn-primary w-full"
          >
            Set Angle to {manualAngle}°
          </button>

          {/* Current vs Target */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-gray-600 mb-1">Current</p>
                <p className="text-xl font-bold text-gray-900">
                  {sensorData.fusedAngle.toFixed(1)}°
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Target</p>
                <p className="text-xl font-bold text-primary-600">
                  {sensorData.setpoint.toFixed(1)}°
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Error</p>
                <p className="text-xl font-bold text-danger-600">
                  {Math.abs(sensorData.setpoint - sensorData.fusedAngle).toFixed(1)}°
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Autonomous Mode Info */}
      {controlMode === 'auto' && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Autonomous Operation</h3>
          <div className="bg-success-50 border border-success-200 rounded-lg p-4">
            <p className="text-success-800">
              <strong>Autonomous Mode Active:</strong> The system is using ML-based predictions
              to automatically determine optimal tilt angles based on fill level and other parameters.
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-success-700">ML Predicted Angle:</span>
                <span className="font-bold text-success-900">
                  {sensorData.setpoint.toFixed(1)}°
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-success-700">Current Angle:</span>
                <span className="font-bold text-success-900">
                  {sensorData.fusedAngle.toFixed(1)}°
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Controls */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center text-danger-600">
          <AlertTriangle className="h-5 w-5 mr-2" />
          Emergency Controls
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={handleEmergencyStop}
            disabled={sensorData.emergencyStop}
            className="btn btn-danger p-6 text-lg"
          >
            <Power className="h-6 w-6 mr-2" />
            Emergency Stop
          </button>

          <button
            onClick={() => setShowConfirmReset(true)}
            className="btn bg-warning-600 hover:bg-warning-700 text-white p-6 text-lg"
          >
            <RotateCcw className="h-6 w-6 mr-2" />
            Reset System
          </button>
        </div>

        <p className="text-sm text-gray-600 mt-4">
          <strong>Note:</strong> Emergency stop will immediately halt all motor operations.
          A system reset is required to resume normal operation.
        </p>
      </div>

      {/* System Status */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">System Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Motor Speed</p>
            <p className="text-2xl font-bold text-gray-900">
              {Math.abs(sensorData.motorSpeed).toFixed(0)}%
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Connection</p>
            <p className={`text-2xl font-bold ${isConnected ? 'text-success-600' : 'text-danger-600'}`}>
              {isConnected ? 'OK' : 'Lost'}
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">E-Stop</p>
            <p className={`text-2xl font-bold ${sensorData.emergencyStop ? 'text-danger-600' : 'text-success-600'}`}>
              {sensorData.emergencyStop ? 'Active' : 'Clear'}
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Mode</p>
            <p className="text-2xl font-bold text-primary-600">
              {controlMode}
            </p>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showConfirmReset && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Confirm System Reset</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to reset the system? This will clear the emergency stop
              and return the system to normal operation.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={handleReset}
                className="btn btn-primary flex-1"
              >
                Confirm Reset
              </button>
              <button
                onClick={() => setShowConfirmReset(false)}
                className="btn bg-gray-200 hover:bg-gray-300 text-gray-700 flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlPanel;
