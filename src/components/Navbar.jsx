import React from 'react';
import { Search, Bell, Moon, Sun, Settings } from 'lucide-react';

const Navbar = () => {
  return (
    <header style={{
      height: '70px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 10
    }}>
      <div className="search-bar" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        background: 'var(--background)',
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-lg)',
        width: '400px',
        border: '1px solid var(--border)'
      }}>
        <Search size={18} color="var(--text-muted)" />
        <input 
          type="text" 
          placeholder="Search medicines, orders, or suppliers..." 
          style={{
            border: 'none',
            background: 'none',
            outline: 'none',
            width: '100%',
            fontSize: '0.875rem',
            color: 'var(--text-main)'
          }}
        />
      </div>

      <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)' }}>Today's Date</p>
            <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
