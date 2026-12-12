import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Download, Filter, ShieldOff, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [blockedIps, setBlockedIps] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    severity: '',
    type: ''
  });
  const { token } = useContext(AuthContext);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filters.severity) queryParams.append('severity', filters.severity);
      if (filters.type) queryParams.append('type', filters.type);

      const res = await fetch(`http://localhost:5000/api/logs?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setLogs(data.logs || []);
      }

      // Fetch blocked IPs
      const blockRes = await fetch('http://localhost:5000/api/logs/blocked-ips', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (blockRes.ok) {
        const blockData = await blockRes.json();
        setBlockedIps(new Set(blockData.map(b => b.ip)));
      }
    } catch (err) {
      console.error("Error fetching logs", err);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockIp = async (ip, isBlocked) => {
    try {
      const endpoint = isBlocked ? '/unblock' : '/block';
      const res = await fetch(`http://localhost:5000/api/logs${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ip, reason: 'Manually blocked from logs' })
      });

      if (res.ok) {
        toast.success(`IP ${ip} ${isBlocked ? 'unblocked' : 'blocked'} successfully`);
        setBlockedIps(prev => {
          const newSet = new Set(prev);
          if (isBlocked) newSet.delete(ip);
          else newSet.add(ip);
          return newSet;
        });
      } else {
        const data = await res.json();
        toast.error(data.message || 'Action failed');
      }
    } catch (err) {
      toast.error('Network error');
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filters, token]);

  const handleExport = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/logs/export', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ids-logs-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error("Error exporting logs", err);
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="neon-text">Event Logs</h1>
          <p>Historical network intrusions and events</p>
        </div>
        <button className="btn-primary" style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={handleExport}>
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '12px', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Filter size={20} color="#94a3b8" />
        <select 
          className="form-group" style={{ margin: 0, padding: '0.5rem', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '6px' }}
          value={filters.severity}
          onChange={(e) => setFilters(prev => ({...prev, severity: e.target.value}))}
        >
          <option value="">All Severities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select 
          className="form-group" style={{ margin: 0, padding: '0.5rem', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border-color)', borderRadius: '6px' }}
          value={filters.type}
          onChange={(e) => setFilters(prev => ({...prev, type: e.target.value}))}
        >
          <option value="">All Attack Types</option>
          <option value="DDoS">DDoS</option>
          <option value="Brute Force">Brute Force</option>
          <option value="Port Scan">Port Scan</option>
          <option value="SQL Injection">SQL Injection</option>
        </select>
      </div>

      <div className="table-container">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Loading logs...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Node ID</th>
                <th>Source IP</th>
                <th>Target</th>
                <th>Type</th>
                <th>Severity</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center' }}>No logs found.</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id}>
                    <td>{new Date(log.timestamp).toLocaleString()}</td>
                    <td><span className="mono">{log.nodeId}</span></td>
                    <td><span className="mono">{log.sourceIp}</span></td>
                    <td><span className="mono">{log.destIp}:{log.port}</span></td>
                    <td>{log.type}</td>
                    <td>
                      <span className={`badge ${log.severity}`}>{log.severity}</span>
                    </td>
                    <td>
                      {blockedIps.has(log.sourceIp) ? (
                        <button 
                          onClick={() => handleBlockIp(log.sourceIp, true)}
                          style={{ background: 'transparent', border: '1px solid var(--success)', color: 'var(--success)', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                          <Shield size={14} /> Unblock
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleBlockIp(log.sourceIp, false)}
                          style={{ background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                          <ShieldOff size={14} /> Block
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Logs;
