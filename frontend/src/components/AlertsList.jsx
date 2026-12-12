import React from 'react';
import { AlertTriangle, ShieldAlert, Info, ShieldOff } from 'lucide-react';

const AlertsList = ({ alerts, onBlockIp }) => {
  const getIcon = (severity) => {
    switch (severity) {
      case 'High': return <ShieldAlert size={16} color="#ef4444" />;
      case 'Medium': return <AlertTriangle size={16} color="#f59e0b" />;
      default: return <Info size={16} color="#0ea5e9" />;
    }
  };

  return (
    <div className="alerts-container glass-panel">
      <div className="chart-header">
        <h3 className="neon-text" style={{ color: '#ef4444', textShadow: '0 0 10px rgba(239, 68, 68, 0.5)' }}>
          Active Threats
        </h3>
        <span className="badge High">{alerts.length}</span>
      </div>
      
      <div className="alerts-list">
        {alerts.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', marginTop: '2rem' }}>No recent threats detected.</p>
        ) : (
          alerts.map((alert, index) => (
            <div key={index} className={`alert-item severity-${alert.severity}`}>
              <div className="alert-header">
                <span className="alert-type" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {getIcon(alert.severity)}
                  {alert.type}
                </span>
                <span className="alert-time">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="alert-details" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <div>Source: <span>{alert.sourceIp}</span></div>
                  <div>Target: <span>{alert.destIp}:{alert.port}</span></div>
                  <div>Protocol: <span>{alert.protocol}</span> | Node: <span>{alert.nodeId}</span></div>
                </div>
                {onBlockIp && (
                  <button 
                    onClick={() => onBlockIp(alert.sourceIp)}
                    style={{ 
                      background: 'transparent', 
                      border: '1px solid var(--danger)', 
                      color: 'var(--danger)', 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '4px', 
                      cursor: 'pointer', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      fontSize: '0.75rem',
                      height: 'fit-content'
                    }}
                  >
                    <ShieldOff size={12} /> Block IP
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertsList;
