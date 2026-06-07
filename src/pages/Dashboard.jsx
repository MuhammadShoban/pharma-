import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StatsCard from '../components/StatsCard';
import { 
  DollarSign, 
  Package, 
  Users, 
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard
} from 'lucide-react';
import { motion } from 'framer-motion';
import { dashboardAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalSales: 0,
    totalMedicines: 0,
    totalSuppliers: 0,
    lowStockItems: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await dashboardAPI.getStats();
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const recentOrders = stats.recentOrders || [];
  const expiryAlerts = stats.expiryAlerts || [];

  return (
    <div className="fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '700' }}>Dashboard Overview</h2>
        <p style={{ color: 'var(--text-muted)' }}>Welcome back, here's what's happening today.</p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2.5rem'
      }}>
        <div onClick={() => navigate('/reports')} style={{ cursor: 'pointer' }}>
          <StatsCard 
            title="Total Sales" 
            value={`Rs. ${stats.totalSales.toLocaleString()}`} 
            icon={<DollarSign size={24} />} 
            trend="up" 
            trendValue={`${((stats.totalSales / 1000) * 100).toFixed(1)}%`} 
            color="#10b981"
          />
        </div>
        <div onClick={() => navigate('/inventory')} style={{ cursor: 'pointer' }}>
          <StatsCard 
            title="Active Medicines" 
            value={stats.totalMedicines.toString()} 
            icon={<Package size={24} />} 
            trend="up" 
            trendValue="4.2%" 
            color="#3b82f6"
          />
        </div>
        <div onClick={() => navigate('/suppliers')} style={{ cursor: 'pointer' }}>
          <StatsCard 
            title="Total Suppliers" 
            value={stats.totalSuppliers.toString()} 
            icon={<Users size={24} />} 
            trend="down" 
            trendValue="2.1%" 
            color="#8b5cf6"
          />
        </div>
        <div onClick={() => navigate('/inventory')} style={{ cursor: 'pointer' }}>
          <StatsCard 
            title="Low Stock Items" 
            value={stats.lowStockItems.toString()} 
            icon={<TrendingUp size={24} />} 
            trend="up" 
            trendValue="8.4%" 
            color="#f59e0b"
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Recent Transactions */}
        {/* Recent Transactions */}
        <div style={{
          background: 'var(--surface)',
          padding: '1.75rem',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.3px' }}>Recent Sales History</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Monitor your latest store transactions.</p>
            </div>
            <button 
              onClick={() => navigate('/reports')}
              style={{ 
                padding: '0.5rem 1rem', 
                background: 'var(--background)', 
                border: '1px solid var(--border)', 
                borderRadius: 'var(--radius-lg)',
                color: 'var(--primary)', 
                fontSize: '0.875rem', 
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Full Report
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 0.5rem' }}>
              <thead>
                <tr style={{ textAlign: 'left' }}>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Customer / ID</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Items</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Payment</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Amount</th>
                  <th style={{ padding: '1rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length > 0 ? recentOrders.map((order, index) => (
                  <tr key={order._id} style={{ background: index % 2 === 0 ? 'var(--background)' : 'transparent' }}>
                    <td style={{ padding: '1rem', borderRadius: 'var(--radius-lg) 0 0 var(--radius-lg)' }}>
                      <div style={{ fontWeight: '600', fontSize: '0.875rem' }}>{order.customerName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>#{order._id.slice(-6).toUpperCase()}</div>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {order.items.length} product{order.items.length !== 1 ? 's' : ''}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        {order.paymentMethod === 'Cash' ? <DollarSign size={14} color="#10b981" /> : <CreditCard size={14} color="#3b82f6" />}
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', fontWeight: '700', color: 'var(--primary-dark)' }}>
                      Rs. {order.total.toFixed(2)}
                    </td>
                    <td style={{ padding: '1rem', borderRadius: '0 var(--radius-lg) var(--radius-lg) 0' }}>
                      <span style={{ 
                        padding: '0.3rem 0.75rem', 
                        borderRadius: '100px', 
                        fontSize: '0.7rem', 
                        fontWeight: '700',
                        background: '#dcfce7',
                        color: '#166534',
                      }}>
                        {order.status || 'Completed'}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" style={{ padding: '3rem', textAlign: 'center' }}>
                      <div style={{ opacity: 0.5 }}>
                        <Clock size={40} style={{ marginBottom: '1rem' }} />
                        <p style={{ fontWeight: '600' }}>No Sales Records Found</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Transactions will appear here once processed in the POS.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expiry Alerts */}
        <div style={{
          background: 'var(--surface)',
          padding: '1.5rem',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1.5rem' }}>Expiry Alerts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {expiryAlerts.length > 0 ? expiryAlerts.map((item, idx) => (
              <div key={idx} style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '1rem',
                padding: '1rem',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--background)',
                border: '1px solid var(--border)'
              }}>
                <div style={{ 
                  background: new Date(item.expiryDate) < new Date(new Date().setDate(new Date().getDate() + 7)) ? '#fee2e2' : '#fef9c3',
                  color: new Date(item.expiryDate) < new Date(new Date().setDate(new Date().getDate() + 7)) ? '#ef4444' : '#f59e0b',
                  padding: '0.5rem',
                  borderRadius: 'var(--radius)'
                }}>
                  <Clock size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{item.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Exp: {new Date(item.expiryDate).toLocaleDateString()}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)' }}>{item.stock} units</p>
                </div>
              </div>
            )) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No immediate expiry alerts.</div>
            )}
          </div>
          <button 
            onClick={() => navigate('/inventory')}
            style={{ 
              width: '100%', 
              marginTop: '1.5rem', 
              padding: '0.75rem', 
              background: 'var(--primary)', 
              color: 'white', 
              borderRadius: 'var(--radius-lg)',
              fontWeight: '600',
              fontSize: '0.875rem'
            }}
          >
            Check All Inventory
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
