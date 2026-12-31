import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import DigitalTwin from './pages/DigitalTwin';
import ControlPanel from './pages/ControlPanel';
import Settings from './pages/Settings';
import { ArduinoProvider } from './context/ArduinoContext';

function App() {
  return (
    <ArduinoProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/digital-twin" element={<DigitalTwin />} />
            <Route path="/control" element={<ControlPanel />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </Router>
    </ArduinoProvider>
  );
}

export default App;
