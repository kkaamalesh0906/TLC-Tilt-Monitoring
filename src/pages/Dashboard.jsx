import { useEffect, useState } from 'react';
import { useArduino } from '../context/ArduinoContext';
import { 
  Activity, 
  TrendingUp, 
  Gauge, 
  AlertCircle,
  CheckCircle,
  Info,
  XCircle
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { format } from 'date-fns';

const Dashboard = () => {
  const { sensorData, dataHistory, isConnected, alerts } = useArduino();
  const [chartData, setChartData] = useState([]);

  const tiltAngle = sensorData.fusedAngle || 0;
  const clampedTilt = Math.min(Math.max(tiltAngle, 0), 90);
  const gaugeFraction = clampedTilt / 90;
  const needleRadians = Math.PI - (gaugeFraction * Math.PI);
  const needleX = 100 + 68 * Math.cos(needleRadians);
  const needleY = 100 - 68 * Math.sin(needleRadians);
  const tiltStatus = tiltAngle > 75 ? 'danger' : tiltAngle > 45 ? 'warning' : 'success';
  const statusLabel = tiltStatus === 'danger' ? 'Out of Range' : tiltStatus === 'warning' ? 'Caution' : 'Normal';

  useEffect(() => {
    // Format data for chart
    const formatted = dataHistory.slice(-50).map((data, index) => ({
      time: format(new Date(data.timestamp), 'HH:mm:ss'),
      tilt: data.fusedAngle || 0,
      setpoint: data.setpoint || 0,
      encoder: data.encoderAngle || 0,
      imu: data.imuAngle || 0,
    }));
    setChartData(formatted);
  }, [dataHistory]);

  // Stats cards data
  const stats = [
    {
      name: 'Current Tilt Angle',
      value: `${sensorData.fusedAngle.toFixed(1)}°`,
      icon: Gauge,
      color: 'primary',
      subtitle: `Setpoint: ${sensorData.setpoint.toFixed(1)}°`
    },
    {
      name: 'Motor Speed',
      value: `${Math.abs(sensorData.motorSpeed).toFixed(0)}%`,
      icon: Activity,
      color: 'success',
      subtitle: sensorData.motorSpeed > 0 ? 'Forward' : sensorData.motorSpeed < 0 ? 'Reverse' : 'Stopped'
    },
    {
      name: 'Control Mode',
      value: sensorData.mode || 'Manual',
      icon: TrendingUp,
      color: 'warning',
      subtitle: isConnected ? 'Active' : 'Disconnected'
    },
    {
      name: 'System Status',
      value: sensorData.emergencyStop ? 'E-STOP' : 'Normal',
      icon: sensorData.emergencyStop ? AlertCircle : CheckCircle,
      color: sensorData.emergencyStop ? 'danger' : 'success',
      subtitle: sensorData.emergencyStop ? 'Emergency Stop Active' : 'All Systems OK'
    },
  ];

  const getAlertIcon = (type) => {
    switch (type) {
      case 'error':
        return <XCircle className="h-5 w-5 text-danger-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-warning-500" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-success-500" />;
      default:
        return <Info className="h-5 w-5 text-primary-500" />;
    }
  };

  const getAlertBgColor = (type) => {
    switch (type) {
      case 'error':
        return 'bg-danger-50 border-danger-200';
      case 'warning':
        return 'bg-warning-50 border-warning-200';
      case 'success':
        return 'bg-success-50 border-success-200';
      default:
        return 'bg-primary-50 border-primary-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Real-Time Monitoring</h2>
        <p className="mt-1 text-sm text-gray-400">
          Live sensor data and system status
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="card bg-slate-800 border border-slate-700 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center">
                <div className={`flex-shrink-0 p-3 rounded-lg bg-${stat.color}-500/20`}>
                  <Icon className={`h-6 w-6 text-${stat.color}-400`} />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-400">{stat.name}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.subtitle}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tilt Angle Monitor (real-time) */}
      <div className="card bg-white border border-gray-200 text-slate-900">
        <p className="text-sm font-semibold text-gray-600 mb-4">TILT ANGLE MONITOR</p>
        
        {/* Gauge */}
        <div className="flex flex-col items-center gap-3 pb-2">
          <div className="relative w-64 h-36">
            {/* Background arc */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 120">
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#d1d5db"
                strokeWidth="20"
                strokeLinecap="round"
              />
              {/* Active arc based on angle */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="20"
                strokeLinecap="round"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (gaugeFraction * 251.2)}
                style={{ transition: 'stroke-dashoffset 0.3s ease' }}
              />
              <line
                x1="100"
                y1="100"
                x2={needleX}
                y2={needleY}
                stroke="#111827"
                strokeWidth="5"
                strokeLinecap="round"
                style={{ transition: 'x2 0.3s ease, y2 0.3s ease' }}
              />
              <circle cx="100" cy="100" r="7" fill="#111827" />
            </svg>
          </div>
          
          <div className="flex w-full text-xs text-gray-500 justify-between px-8 -mt-4">
            <span>0°</span>
            <span>90°</span>
          </div>

          {/* Pitch and Roll Display */}
          <div className="grid grid-cols-2 gap-8 mt-4 w-full max-w-md">
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-1">Pitch (MPU6050)</p>
              <p className="text-2xl font-bold text-emerald-600">{(sensorData.imuAngle || 0).toFixed(2)}°</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-600 mb-1">Roll (MPU6050)</p>
              <p className="text-2xl font-bold text-emerald-600">{(sensorData.encoderAngle || 0).toFixed(2)}°</p>
            </div>
          </div>
          
          <div className="text-5xl font-bold text-emerald-600 mt-2 tracking-tight">{tiltAngle.toFixed(2)}°</div>
          <div className="text-sm text-gray-700">Rate: {(sensorData.motorSpeed || 0).toFixed(2)} deg/s</div>
          <div className="mt-2 inline-flex items-center text-sm font-semibold text-emerald-600 gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            {tiltAngle > 45 ? 'CAUTION' : 'NORMAL'}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tilt Angle Chart */}
        <div className="card bg-slate-800 border border-slate-700">
          <h3 className="text-lg font-semibold mb-4 text-white">Tilt Angle Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis 
                domain={[0, 90]}
                tick={{ fontSize: 12 }}
                label={{ value: 'Angle (°)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="tilt" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Fused Angle"
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="setpoint" 
                stroke="#10b981" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Setpoint"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sensor Fusion Chart */}
        <div className="card bg-slate-800 border border-slate-700">
          <h3 className="text-lg font-semibold mb-4 text-white">Sensor Readings</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis 
                domain={[0, 90]}
                tick={{ fontSize: 12 }}
                label={{ value: 'Angle (°)', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="encoder" 
                stackId="1"
                stroke="#8b5cf6" 
                fill="#8b5cf6"
                fillOpacity={0.6}
                name="Encoder"
              />
              <Area 
                type="monotone" 
                dataKey="imu" 
                stackId="2"
                stroke="#f59e0b" 
                fill="#f59e0b"
                fillOpacity={0.6}
                name="IMU"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts Panel */}
      <div className="card bg-slate-800 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Recent Alerts</h3>
          <span className="badge badge-info">
            {alerts.length} total
          </span>
        </div>
        
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <CheckCircle className="h-12 w-12 mx-auto mb-2 text-success-400" />
              <p>No alerts - System running normally</p>
            </div>
          ) : (
            alerts.slice(0, 10).map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start space-x-3 p-3 rounded-lg border ${getAlertBgColor(alert.type)}`}
              >
                {getAlertIcon(alert.type)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {alert.message}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {format(alert.timestamp, 'PPpp')}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Sensor Details */}
      <div className="card bg-slate-800 border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-white">Sensor Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-700/50 rounded-lg">
            <p className="text-sm text-gray-400 mb-1">Encoder Angle</p>
            <p className="text-3xl font-bold text-white">
              {sensorData.encoderAngle.toFixed(2)}°
            </p>
          </div>
          <div className="p-4 bg-slate-700/50 rounded-lg">
            <p className="text-sm text-gray-400 mb-1">Encoder Counter</p>
            <p className="text-3xl font-bold text-white">
              {Math.trunc(sensorData.encoderSteps || 0)}
            </p>
          </div>
          <div className="p-4 bg-slate-700/50 rounded-lg">
            <p className="text-sm text-gray-400 mb-1">IMU Angle</p>
            <p className="text-3xl font-bold text-white">
              {sensorData.imuAngle.toFixed(2)}°
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
