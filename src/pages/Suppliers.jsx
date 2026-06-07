import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supplierAPI } from '../services/api';

const Suppliers = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSuppliers = async () => {
    try {
      const response = await supplierAPI.getSuppliers();
      if (response.data.success) {
        setSuppliers(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch suppliers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const [newSupplier, setNewSupplier] = useState({ name: '', contactPerson: '', email: '', phone: '', address: '' });

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    try {
      const response = await supplierAPI.createSupplier(newSupplier);
      if (response.data.success) {
        fetchSuppliers();
        setIsModalOpen(false);
        setNewSupplier({ name: '', contactPerson: '', email: '', phone: '', address: '' });
        alert('Supplier added successfully!');
      }
    } catch (err) {
      alert('Error adding supplier: ' + (err.response?.data?.error || err.message));
    }
  };

  const [searchQuery, setSearchQuery] = useState('');

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.contactPerson.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', letterSpacing: '-0.5px' }}>Suppliers Directory</h2>
          <p style={{ color: 'var(--text-muted)' }}>Manage your medical supply partners and active contacts.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            background: 'white',
            padding: '0.6rem 1rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            minWidth: '300px'
          }}>
            <Search size={18} color="var(--text-muted)" />
            <input 
              type="text" 
              placeholder="Search suppliers..." 
              style={{ border: 'none', background: 'none', outline: 'none', width: '100%', fontSize: '0.875rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.6rem 1.5rem', 
              background: 'var(--primary)', 
              color: 'white',
              borderRadius: 'var(--radius-lg)',
              fontWeight: '700',
              fontSize: '0.875rem',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
            }}
          >
            <Plus size={18} />
            Add Supplier
          </button>
        </div>
      </div>

      {/* Add Supplier Inline Form Panel */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -20, scaleY: 0.95 }}
            transition={{ type: 'spring', damping: 28, stiffness: 350 }}
            style={{
              background: 'white',
              border: '1.5px solid var(--border)',
              borderRadius: '1.5rem',
              padding: '2rem 2.5rem',
              marginBottom: '2rem',
              boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
              transformOrigin: 'top center'
            }}
          >
            {/* Form Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '0.3rem' }}>
                  Add New Supplier
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  Register a pharmaceutical partner to manage your supply chain.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  width: '36px', height: '36px',
                  borderRadius: '50%',
                  background: '#f1f5f9',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#64748b',
                  fontWeight: '700'
                }}
              >✕</button>
            </div>

            <form onSubmit={handleAddSupplier}>
              {/* Row 1 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Company Name
                  </label>
                  <input
                    type="text" required
                    value={newSupplier.name}
                    onChange={(e) => setNewSupplier({...newSupplier, name: e.target.value})}
                    placeholder="e.g. PharmaCore Solutions"
                    style={{ padding: '0.875rem 1rem', borderRadius: '0.875rem', border: '1.5px solid #e5e7eb', outline: 'none', fontSize: '0.9rem' }}
                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Contact Person
                  </label>
                  <input
                    type="text" required
                    value={newSupplier.contactPerson}
                    onChange={(e) => setNewSupplier({...newSupplier, contactPerson: e.target.value})}
                    placeholder="e.g. Muhammad Ali"
                    style={{ padding: '0.875rem 1rem', borderRadius: '0.875rem', border: '1.5px solid #e5e7eb', outline: 'none', fontSize: '0.9rem' }}
                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
              </div>

              {/* Row 2 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1.4fr', gap: '1.25rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Email Address
                  </label>
                  <input
                    type="email" required
                    value={newSupplier.email}
                    onChange={(e) => setNewSupplier({...newSupplier, email: e.target.value})}
                    placeholder="supplier@company.com"
                    style={{ padding: '0.875rem 1rem', borderRadius: '0.875rem', border: '1.5px solid #e5e7eb', outline: 'none', fontSize: '0.9rem' }}
                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Phone Number
                  </label>
                  <input
                    type="text" required
                    value={newSupplier.phone}
                    onChange={(e) => setNewSupplier({...newSupplier, phone: e.target.value})}
                    placeholder="0300-1234567"
                    style={{ padding: '0.875rem 1rem', borderRadius: '0.875rem', border: '1.5px solid #e5e7eb', outline: 'none', fontSize: '0.9rem' }}
                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Office Address
                  </label>
                  <input
                    type="text" required
                    value={newSupplier.address}
                    onChange={(e) => setNewSupplier({...newSupplier, address: e.target.value})}
                    placeholder="Karachi, Pakistan"
                    style={{ padding: '0.875rem 1rem', borderRadius: '0.875rem', border: '1.5px solid #e5e7eb', outline: 'none', fontSize: '0.9rem' }}
                    onFocus={e => e.target.style.borderColor = 'var(--primary)'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ padding: '0.875rem 2rem', borderRadius: '0.875rem', border: '1.5px solid #e5e7eb', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem', background: 'white', color: '#374151' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '0.875rem 2.5rem', borderRadius: '0.875rem', background: 'var(--primary)', color: 'white', fontWeight: '700', border: 'none', cursor: 'pointer', fontSize: '0.9rem', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)' }}
                >
                  Register Supplier
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
        gap: '1.5rem' 
      }}>
        {filteredSuppliers.map((supplier, idx) => (
          <motion.div 
            whileHover={{ y: -5 }}
            key={supplier._id}
            style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-xl)',
              boxShadow: 'var(--shadow)',
              border: '1px solid var(--border)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '0.25rem' }}>{supplier.name}</h3>
                <span style={{ 
                  padding: '0.25rem 0.6rem', 
                  borderRadius: '100px', 
                  fontSize: '0.7rem', 
                  fontWeight: '700',
                  background: supplier.status === 'Active' ? '#dcfce7' : '#fee2e2',
                  color: supplier.status === 'Active' ? '#166534' : '#991b1b',
                }}>
                  {supplier.status}
                </span>
              </div>
              <div style={{ 
                width: '48px', 
                height: '48px', 
                background: 'var(--background)', 
                borderRadius: '12px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--primary)'
              }}>
                <ExternalLink size={20} />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <Mail size={16} />
                <span>{supplier.email}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <Phone size={16} />
                <span>{supplier.phone}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <MapPin size={16} />
                <span>{supplier.address}</span>
              </div>
            </div>

            <div style={{ 
              marginTop: '0.5rem',
              paddingTop: '1.25rem', 
              borderTop: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Contact Person</p>
                <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{supplier.contactPerson}</p>
              </div>
              <button 
                onClick={async () => {
                   if(window.confirm('Delete this supplier?')) {
                     try {
                       await supplierAPI.deleteSupplier(supplier._id);
                       fetchSuppliers();
                     } catch (err) {
                       alert('Error deleting supplier');
                     }
                   }
                }}
                style={{ color: 'var(--error)', fontWeight: '600', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}
              >
                Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Suppliers;
