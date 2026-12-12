import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Activity, ShieldAlert, Wifi } from 'lucide-react';
import StatCard from '../components/StatCard';
import TrafficChart from '../components/TrafficChart';
import AlertsList from '../components/AlertsList';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const { token } = React.useContext(AuthContext);
  const [trafficData, setTrafficData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({
    totalPackets: 0,
    activeConnections: 0,
    threatsBlocked: 0
  });

  const handleBlockIp = async (ip) => {
    try {
      const res = await fetch(`http://localhost:5000/api/logs/block`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ip, reason: 'Quick blocked from dashboard' })
      });

      if (res.ok) {
        toast.success(`IP ${ip} blocked successfully`);
        // Remove from current alerts for instant feedback
        setAlerts(prev => prev.filter(alert => alert.sourceIp !== ip));
      } else {
        const data = await res.json();
        toast.error(data.message || 'Action failed');
      }
    } catch (err) {
      toast.error('Network error');
    }
  };

  useEffect(() => {
    // Connect to WebSocket server
    const socket = io('http://localhost:5000');

    socket.on('trafficData', (data) => {
      // Format time for chart
      const timeStr = new Date(data.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' });
      
      setTrafficData(prev => {
        const newData = [...prev, { time: timeStr, packets: data.packets }];
        // Keep only last 20 data points
        return newData.length > 20 ? newData.slice(newData.length - 20) : newData;
      });

      setStats(prev => ({
        ...prev,
        totalPackets: prev.totalPackets + data.packets,
        activeConnections: data.activeConnections
      }));
    });

    socket.on('newAlert', (alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 10)); // Keep last 10 alerts
      setStats(prev => ({
        ...prev,
        threatsBlocked: prev.threatsBlocked + 1
      }));

      // Show toast
      if (alert.severity === 'High') {
        toast.error(`High Severity Threat: ${alert.type} from ${alert.sourceIp}`, {
          iconTheme: { primary: '#ef4444', secondary: '#fff' }
        });
      } else if (alert.severity === 'Medium') {
        toast(`Medium Threat: ${alert.type}`, {
          icon: '⚠️',
          style: { border: '1px solid #f59e0b' }
        });
      } else {
        toast.success(`Low Threat: ${alert.type}`, {
          iconTheme: { primary: '#0ea5e9', secondary: '#fff' }
        });
      }
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="neon-text">System Overview</h1>
        <p>Real-time distributed network monitoring</p>
      </div>

      <div className="dashboard-grid">
        <div className="stat-cards-container">
          <StatCard 
            title="Total Packets Monitored" 
            value={stats.totalPackets.toLocaleString()} 
            icon={Activity} 
            colorClass="blue" 
          />
          <StatCard 
            title="Active Node Connections" 
            value={stats.activeConnections.toLocaleString()} 
            icon={Wifi} 
            colorClass="green" 
          />
          <StatCard 
            title="Threats Detected" 
            value={stats.threatsBlocked.toLocaleString()} 
            icon={ShieldAlert} 
            colorClass="red" 
          />
        </div>

        <TrafficChart data={trafficData} />
        
        <AlertsList alerts={alerts} onBlockIp={handleBlockIp} />
      </div>
    </div>
  );
};

export default Dashboard;
