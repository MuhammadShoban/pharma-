import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Pill, 
  Package, 
  Users, 
  ShoppingCart, 
  BarChart3, 
  Settings,
  PlusCircle,
  AlertCircle,
  LogOut
} from 'lucide-react';
import { motion } from 'framer-motion';
import { authAPI, dashboardAPI } from '../services/api';

const Sidebar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ lowStockCount: 0 });

  const fetchUserData = async () => {
    try {
      const userRes = await authAPI.getMe();
      if (userRes.data.success) {
        setUser(userRes.data.data);
      }
      
      const statsRes = await dashboardAPI.getStats();
      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }
    } catch (err) {
      console.error('Sidebar fetch error:', err);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/' },
    { icon: <Pill size={20} />, label: 'Medicines', path: '/medicines' },
    { icon: <Package size={20} />, label: 'Stock Inventory', path: '/inventory' },
    { icon: <ShoppingCart size={20} />, label: 'Sales / POS', path: '/sales' },
    { icon: <Users size={20} />, label: 'Suppliers', path: '/suppliers' },
    { icon: <BarChart3 size={20} />, label: 'Reports', path: '/reports' },
  ];

  return (
    <motion.aside 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="sidebar glass"
      style={{
        width: '260px',
        height: '100vh',
        borderRight: '1px solid var(--border)',
        padding: '2rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
        position: 'sticky',
        top: 0
      }}
    >
      <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 0.5rem' }}>
        <div style={{ 
          background: 'var(--primary)', 
          padding: '0.5rem', 
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
        }}>
          <PlusCircle size={24} />
        </div>
        <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--primary-dark)', letterSpacing: '-0.5px' }}>
          Pharma<span style={{ color: 'var(--text-main)' }}>Sys</span>
        </h1>
      </div>

      <nav style={{ flex: 1 }}>
        <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink 
                to={item.path}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius)',
                  color: isActive ? 'var(--primary-dark)' : 'var(--text-muted)',
                  backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                  fontWeight: isActive ? '600' : '500',
                  transition: 'all 0.2s ease',
                })}
                className="nav-link"
              >
                {item.icon}
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="low-stock-alert" style={{
        background: '#fff7ed',
        padding: '1rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid #ffedd5',
        display: stats.lowStockCount > 0 ? 'flex' : 'none',
        flexDirection: 'column',
        gap: '0.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#9a3412' }}>
          <AlertCircle size={16} />
          <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>Stock Alert</span>
        </div>
        <p style={{ fontSize: '0.75rem', color: '#c2410c' }}>{stats.lowStockCount} items are below minimum stock level.</p>
        <button 
          onClick={() => navigate('/inventory')}
          style={{ 
            fontSize: '0.75rem', 
            fontWeight: '600', 
            color: 'white', 
            background: '#ea580c',
            padding: '0.4rem',
            borderRadius: 'var(--radius-sm)',
            marginTop: '0.25rem'
          }}
        >
          Review Stock
        </button>
      </div>

      <div className="user-profile" style={{ 
        marginTop: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 0.5rem',
        borderTop: '1px solid var(--border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '50%', 
            background: 'var(--primary-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary-dark)',
            fontWeight: '600'
          }}>
            {getInitials(user?.name)}
          </div>
          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '120px' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user?.name || 'Loading...'}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role || 'User'}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          style={{ color: 'var(--error)', padding: '0.5rem', borderRadius: 'var(--radius)', transition: 'background 0.2s', cursor: 'pointer' }}
          className="icon-btn"
        >
          <LogOut size={20} />
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
