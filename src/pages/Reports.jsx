import React, { useState, useEffect, useRef } from 'react';
import { 
  BarChart, 
  PieChart, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  Download,
  Filter
} from 'lucide-react';
import { motion } from 'framer-motion';
import { dashboardAPI } from '../services/api';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Reports = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalExpenses: 0,
    categoryStats: []
  });
  const [loading, setLoading] = useState(true);
  const reportRef = useRef();

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const response = await dashboardAPI.getStats();
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch report data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReportData();
  }, []);

  const generatePDF = async () => {
    const element = reportRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('PharmaSys_Analytics_Report.pdf');
  };

  return (
    <div className="fade-in" ref={reportRef}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700' }}>Analytics & Reports</h2>
          <p style={{ color: 'var(--text-muted)' }}>Analyze your pharmacy performance and financial data.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            padding: '0.6rem 1.2rem', 
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            background: 'white',
            fontWeight: '600',
            fontSize: '0.875rem'
          }}>
            <Calendar size={18} />
            Last 30 Days
          </button>
          <button 
            onClick={generatePDF}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.6rem 1.2rem', 
              background: 'var(--primary)', 
              color: 'white',
              borderRadius: 'var(--radius-lg)',
              fontWeight: '600',
              fontSize: '0.875rem'
            }}
          >
            <Download size={18} />
            Generate PDF
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Revenue', value: `Rs. ${stats.totalSales.toLocaleString()}`, trend: '+12.5%', icon: <ArrowUpRight size={20} />, color: 'var(--success)' },
          { label: 'Orders', value: stats.totalOrders.toString(), trend: '+8.2%', icon: <ArrowUpRight size={20} />, color: 'var(--success)' },
          { label: 'Expenses', value: `Rs. ${stats.totalExpenses.toLocaleString()}`, trend: '-2.4%', icon: <ArrowDownRight size={20} />, color: 'var(--error)' },
        ].map((stat, idx) => (
          <div key={idx} style={{
            background: 'var(--surface)',
            padding: '1.5rem',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow)'
          }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '500' }}>{stat.label}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0.5rem' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stat.value}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: stat.color, fontWeight: '600', fontSize: '0.875rem' }}>
                {stat.icon}
                {stat.trend}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div style={{
          background: 'var(--surface)',
          padding: '1.5rem',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border)',
          minHeight: '400px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          color: 'var(--text-muted)'
        }}>
          <BarChart size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
          <p>Revenue Growth Chart Placeholder</p>
        </div>
        <div style={{
          background: 'var(--surface)',
          padding: '1.5rem',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '700' }}>Sales by Category</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {stats.categoryStats.length > 0 ? stats.categoryStats.map((cat, idx) => {
              const totalItems = stats.categoryStats.reduce((acc, c) => acc + c.count, 0);
              const percentage = Math.round((cat.count / totalItems) * 100);
              const colors = ['var(--primary)', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];
              
              return (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: '600' }}>{cat.name}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{percentage}%</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--background)', borderRadius: '100px', overflow: 'hidden' }}>
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      style={{ height: '100%', background: colors[idx % colors.length] }}
                    />
                  </div>
                </div>
              );
            }) : (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
