import { NavLink, useLocation } from 'react-router-dom';
import { Activity, Gauge, Sliders, Settings, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { useArduino } from '../context/ArduinoContext';

const Layout = ({ children }) => {
  const { isConnected, connect, disconnect, isSupported, connectionError } = useArduino();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', path: '/', icon: Activity },
    { name: 'Digital Twin', path: '/digital-twin', icon: Gauge },
    { name: 'Control Panel', path: '/control', icon: Sliders },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleConnectionToggle = async () => {
    try {
      if (isConnected) {
        await disconnect();
      } else {
        await connect();
      }
    } catch (error) {
      console.error('Connection error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Gauge className="h-8 w-8 text-cyan-400" />
              <h1 className="ml-3 text-xl font-bold text-white">
                TLC Tilt Guardian
              </h1>
            </div>

            {/* Connection Status */}
            <div className="flex items-center space-x-4">
              {!isSupported && (
                <div className="flex items-center text-warning-600">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  <span className="text-sm font-medium">Browser not supported</span>
                </div>
              )}
              
              {connectionError && (
                <div className="flex items-center text-danger-600">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  <span className="text-sm font-medium max-w-xs truncate">
                    {connectionError}
                  </span>
                </div>
              )}

              <button
                onClick={handleConnectionToggle}
                disabled={!isSupported}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  isConnected
                    ? 'bg-success-50 text-success-700 hover:bg-success-100'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } ${!isSupported && 'opacity-50 cursor-not-allowed'}`}
              >
                {isConnected ? (
                  <>
                    <Wifi className="h-5 w-5" />
                    <span>Connected</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-5 w-5" />
                    <span>Connect Arduino</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-800 border-r border-slate-700">
          <nav className="p-4 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-cyan-500 text-white'
                      : 'text-gray-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-slate-900">
          <div className="max-w-7xl mx-auto p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
