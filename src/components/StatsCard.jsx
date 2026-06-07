import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatsCard = ({ title, value, icon, trend, trendValue, color }) => {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      style={{
        background: 'var(--surface)',
        padding: '1.5rem',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow)',
        border: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        flex: 1
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ 
          background: `${color}15`, 
          color: color, 
          padding: '0.75rem', 
          borderRadius: 'var(--radius-lg)',
          display: 'flex'
        }}>
          {icon}
        </div>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.25rem',
          color: trend === 'up' ? 'var(--success)' : 'var(--error)',
          fontSize: '0.875rem',
          fontWeight: '600'
        }}>
          {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          {trendValue}
        </div>
      </div>
      <div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>{title}</p>
        <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginTop: '0.25rem' }}>{value}</h3>
      </div>
    </motion.div>
  );
};

export default StatsCard;
