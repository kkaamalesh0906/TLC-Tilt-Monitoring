import { useState } from 'react';
import { Settings as SettingsIcon, Save, Info } from 'lucide-react';

const Settings = () => {
  const [config, setConfig] = useState({
    baudRate: 115200,
    maxTiltAngle: 85,
    minTiltAngle: 0,
    warningThreshold: 80,
    updateRate: 20,
    chartHistoryLength: 100,
    enableAlerts: true,
    enableSound: false,
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem('tlc_config', JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="mt-1 text-sm text-gray-600">
          Configure system parameters and preferences
        </p>
      </div>

      {/* Arduino Connection Settings */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <SettingsIcon className="h-5 w-5 mr-2" />
          Arduino Connection
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Baud Rate
            </label>
            <select
              value={config.baudRate}
              onChange={(e) => handleChange('baudRate', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value={9600}>9600</option>
              <option value={19200}>19200</option>
              <option value={38400}>38400</option>
              <option value={57600}>57600</option>
              <option value={115200}>115200</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Must match Arduino configuration
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Update Rate (Hz)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={config.updateRate}
              onChange={(e) => handleChange('updateRate', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Data refresh rate (1-100 Hz)
            </p>
          </div>
        </div>
      </div>

      {/* Safety Limits */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Safety Limits</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Tilt Angle (°)
            </label>
            <input
              type="number"
              min="0"
              max="90"
              value={config.maxTiltAngle}
              onChange={(e) => handleChange('maxTiltAngle', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Tilt Angle (°)
            </label>
            <input
              type="number"
              min="0"
              max="90"
              value={config.minTiltAngle}
              onChange={(e) => handleChange('minTiltAngle', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Warning Threshold (°)
            </label>
            <input
              type="number"
              min="0"
              max="90"
              value={config.warningThreshold}
              onChange={(e) => handleChange('warningThreshold', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Show warning when angle exceeds this value
            </p>
          </div>
        </div>
      </div>

      {/* Display Settings */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Display Settings</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chart History Length
            </label>
            <input
              type="number"
              min="10"
              max="500"
              value={config.chartHistoryLength}
              onChange={(e) => handleChange('chartHistoryLength', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Number of data points to display in charts
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Enable Alerts
              </label>
              <p className="text-xs text-gray-500">
                Show system alerts and notifications
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.enableAlerts}
                onChange={(e) => handleChange('enableAlerts', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Enable Sound Alerts
              </label>
              <p className="text-xs text-gray-500">
                Play sound for critical alerts
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.enableSound}
                onChange={(e) => handleChange('enableSound', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Info className="h-5 w-5 mr-2" />
          System Information
        </h3>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Version:</span>
            <span className="font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Browser:</span>
            <span className="font-medium">{navigator.userAgent.split(' ').pop()}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Web Serial Support:</span>
            <span className={`font-medium ${'serial' in navigator ? 'text-success-600' : 'text-danger-600'}`}>
              {'serial' in navigator ? 'Supported' : 'Not Supported'}
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-600">Last Updated:</span>
            <span className="font-medium">December 2025</span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className={`btn ${saved ? 'btn-success' : 'btn-primary'} flex items-center space-x-2`}
        >
          <Save className="h-4 w-4" />
          <span>{saved ? 'Settings Saved!' : 'Save Settings'}</span>
        </button>
      </div>
    </div>
  );
};

export default Settings;
