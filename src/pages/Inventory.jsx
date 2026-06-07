import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Eye,
  FileText,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { medicineAPI } from '../services/api';

const Inventory = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const fetchMedicines = async () => {
    try {
      const response = await medicineAPI.getMedicines();
      if (response.data.success) {
        setMedicines(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const [newMed, setNewMed] = useState({ 
    name: '', 
    genericName: '', 
    category: '', 
    stock: '', 
    price: '', 
    dosage: '', 
    type: 'Tablet', 
    supplier: '', 
    expiryDate: '' 
  });
  const [modalMode, setModalMode] = useState('add');
  const [editingId, setEditingId] = useState(null);

  const handleOpenEditModal = (med) => {
    setModalMode('edit');
    setEditingId(med._id);
    setNewMed({
      name: med.name,
      genericName: med.genericName,
      category: med.category,
      stock: med.stock,
      price: med.price,
      dosage: med.dosage,
      type: med.type,
      supplier: med.supplier,
      expiryDate: med.expiryDate ? new Date(med.expiryDate).toISOString().split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    setNewMed({ 
      name: '', 
      genericName: '', 
      category: '', 
      stock: '', 
      price: '', 
      dosage: '', 
      type: 'Tablet', 
      supplier: '', 
      expiryDate: '' 
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const medicineData = {
        ...newMed,
        stock: parseInt(newMed.stock),
        price: parseFloat(newMed.price)
      };

      if (modalMode === 'add') {
        await medicineAPI.createMedicine(medicineData);
        alert('Medicine added successfully!');
      } else {
        await medicineAPI.updateMedicine(editingId, medicineData);
        alert('Medicine updated successfully!');
      }

      fetchMedicines();
      setIsModalOpen(false);
    } catch (err) {
      alert('Error saving medicine: ' + (err.response?.data?.error || err.message));
    }
  };

  const filteredMedicines = medicines.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         med.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || med.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...new Set(medicines.map(m => m.category))];

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700' }}>Medicine Inventory</h2>
          <p style={{ color: 'var(--text-muted)' }}>Manage your stock levels and medicine details.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            onClick={() => alert('Exporting inventory as Excel...')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.6rem 1rem', 
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              fontWeight: '600',
              fontSize: '0.875rem',
              background: 'white'
            }}
          >
            <Download size={18} />
            Export
          </button>
          <button 
            onClick={handleOpenAddModal}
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
            <Plus size={18} />
            Add New Medicine
          </button>
        </div>
      </div>

      {/* Add/Edit Medicine Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem'
          }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '1.5rem',
                width: '100%',
                maxWidth: '600px',
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
              }}
            >
              <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem' }}>{modalMode === 'add' ? 'Add New Medicine' : 'Edit Medicine'}</h3>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Medicine Name</label>
                    <input 
                      type="text" 
                      required 
                      value={newMed.name}
                      onChange={(e) => setNewMed({...newMed, name: e.target.value})}
                      placeholder="e.g. Paracetamol"
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Generic Name</label>
                    <input 
                      type="text" 
                      required 
                      value={newMed.genericName}
                      onChange={(e) => setNewMed({...newMed, genericName: e.target.value})}
                      placeholder="e.g. Acetaminophen"
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Category</label>
                    <input 
                      type="text" 
                      required 
                      value={newMed.category}
                      onChange={(e) => setNewMed({...newMed, category: e.target.value})}
                      placeholder="e.g. Painkiller"
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Dosage</label>
                    <input 
                      type="text" 
                      required 
                      value={newMed.dosage}
                      onChange={(e) => setNewMed({...newMed, dosage: e.target.value})}
                      placeholder="e.g. 500mg"
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Type</label>
                    <select 
                      value={newMed.type}
                      onChange={(e) => setNewMed({...newMed, type: e.target.value})}
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                    >
                      <option value="Tablet">Tablet</option>
                      <option value="Capsule">Capsule</option>
                      <option value="Syrup">Syrup</option>
                      <option value="Inhaler">Inhaler</option>
                      <option value="Injection">Injection</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Stock</label>
                    <input 
                      type="number" 
                      required 
                      value={newMed.stock}
                      onChange={(e) => setNewMed({...newMed, stock: e.target.value})}
                      placeholder="0"
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Price (Rs.)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      required 
                      value={newMed.price}
                      onChange={(e) => setNewMed({...newMed, price: e.target.value})}
                      placeholder="0.00"
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Expiry Date</label>
                    <input 
                      type="date" 
                      required 
                      value={newMed.expiryDate}
                      onChange={(e) => setNewMed({...newMed, expiryDate: e.target.value})}
                      style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '600' }}>Supplier</label>
                  <input 
                    type="text" 
                    required 
                    value={newMed.supplier}
                    onChange={(e) => setNewMed({...newMed, supplier: e.target.value})}
                    placeholder="e.g. PharmaCore"
                    style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontWeight: '600' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius)', background: 'var(--primary)', color: 'white', fontWeight: '600' }}
                  >
                    {modalMode === 'add' ? 'Add Medicine' : 'Update Medicine'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div style={{
        background: 'var(--surface)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow)',
        border: '1px solid var(--border)',
        overflow: 'hidden'
      }}>
        {/* Filters and Search */}
        <div style={{ 
          padding: '1.25rem', 
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            background: 'var(--background)',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            flex: 1,
            maxWidth: '400px'
          }}>
            <Search size={18} color="var(--text-muted)" />
            <input 
              type="text" 
              placeholder="Search by name or category..." 
              style={{ border: 'none', background: 'none', outline: 'none', width: '100%', fontSize: '0.875rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={16} color="var(--text-muted)" />
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{ padding: '0.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none', fontSize: '0.875rem' }}
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Medicine Name</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Category</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Stock</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Price</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Expiry</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMedicines.map((med, index) => (
                <motion.tr 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   transition={{ delay: index * 0.05 }}
                   key={med._id} 
                   style={{ borderBottom: index !== filteredMedicines.length - 1 ? '1px solid var(--border)' : 'none' }}
                >
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{med.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: #MED-{med._id.slice(-6).toUpperCase()}</div>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.875rem' }}>{med.category}</td>
                  <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: '500' }}>{med.stock} units</td>
                  <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.875rem', fontWeight: '600' }}>Rs. {med.price.toFixed(2)}</td>
                  <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.875rem' }}>{new Date(med.expiryDate).toLocaleDateString()}</td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.75rem', 
                      borderRadius: '100px', 
                      fontSize: '0.75rem', 
                      fontWeight: '600',
                      background: med.status === 'In Stock' ? '#dcfce7' : med.status === 'Low Stock' ? '#fef9c3' : '#fee2e2',
                      color: med.status === 'In Stock' ? '#166534' : med.status === 'Low Stock' ? '#854d0e' : '#991b1b',
                    }}>
                      {med.status}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => alert(`Viewing details for ${med.name}`)}
                        style={{ color: 'var(--text-muted)', padding: '0.25rem', cursor: 'pointer' }}
                      >
                        <Eye size={18} />
                      </button>
                      <button 
                        onClick={() => handleOpenEditModal(med)}
                        style={{ color: 'var(--text-muted)', padding: '0.25rem', cursor: 'pointer' }}
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={async () => {
                          if(window.confirm(`Are you sure you want to delete ${med.name}?`)) {
                            try {
                              await medicineAPI.deleteMedicine(med._id);
                              fetchMedicines();
                            } catch (err) {
                              alert('Error deleting medicine.');
                            }
                          }
                        }}
                        style={{ color: 'var(--error)', padding: '0.25rem', cursor: 'pointer' }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ 
          padding: '1.25rem', 
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Showing 1 to {medicines.length} of {medicines.length} results</p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button style={{ padding: '0.5rem 1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem' }}>Previous</button>
            <button style={{ padding: '0.5rem 1rem', background: 'var(--primary)', color: 'white', borderRadius: 'var(--radius)', fontSize: '0.875rem', fontWeight: '600' }}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
