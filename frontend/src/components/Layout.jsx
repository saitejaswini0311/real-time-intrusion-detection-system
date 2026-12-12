import React, { useContext } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Activity, ShieldAlert, FileText, LogOut, Shield } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Layout = () => {
  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

const Sidebar = () => {
  const { logout } = useContext(AuthContext);

  return (
    <aside className="sidebar glass-panel">
      <div className="sidebar-header">
        <Shield className="logo-icon neon-text" size={32} />
        <h2 className="neon-text">NEXUS</h2>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Activity size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/logs" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FileText size={20} />
          <span>Event Logs</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button onClick={logout} className="logout-btn">
          <LogOut size={20} />
          <span>Disconnect</span>
        </button>
      </div>
    </aside>
  );
};

export default Layout;
