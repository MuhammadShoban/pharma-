import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Pill, 
  Info,
  ChevronRight,
  Edit,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { medicineAPI } from '../services/api';

const Medicines = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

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
    dosage: '', 
    type: 'Tablet', 
    category: '', 
    price: '',
    supplier: '',
    expiryDate: ''
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loadingModal, setLoadingModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [editingId, setEditingId] = useState(null);

  const filteredMedicines = medicines.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         med.genericName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || med.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const categories = ['All', ...new Set(medicines.map(m => m.category))];

  const handleOpenEditModal = (med) => {
    setModalMode('edit');
    setEditingId(med._id);
    setNewMed({
      name: med.name,
      genericName: med.genericName,
      dosage: med.dosage,
      type: med.type,
      category: med.category,
      price: med.price,
      supplier: med.supplier,
      expiryDate: med.expiryDate ? new Date(med.expiryDate).toISOString().split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    setNewMed({ name: '', genericName: '', dosage: '', type: 'Tablet', category: '', price: '', supplier: '', expiryDate: '' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingModal(true);
    try {
      const price = parseFloat(newMed.price);
      if (isNaN(price)) {
        alert('Please enter a valid price');
        setLoadingModal(false);
        return;
      }

      const medicineData = {
        ...newMed,
        price: price,
      };

      if (modalMode === 'add') {
        medicineData.stock = 0;
        medicineData.expiryDate = newMed.expiryDate || new Date(new Date().setFullYear(new Date().getFullYear() + 2));
        await medicineAPI.createMedicine(medicineData);
        alert('Medicine added to catalog successfully!');
      } else {
        await medicineAPI.updateMedicine(editingId, medicineData);
        alert('Medicine updated successfully!');
      }

      fetchMedicines();
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving medicine:', err);
      alert('Error saving medicine: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoadingModal(false);
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700' }}>Medicine Catalog</h2>
          <p style={{ color: 'var(--text-muted)' }}>Browse and manage the complete list of medicines available.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
           <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            background: 'white',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            minWidth: '300px'
          }}>
            <Search size={18} color="var(--text-muted)" />
            <input 
              type="text" 
              placeholder="Search catalog..." 
              style={{ border: 'none', background: 'none', outline: 'none', width: '100%', fontSize: '0.875rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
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
            Add Medicine
          </button>
        </div>
      </div>

      {/* Add/Edit Medicine Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem',
            backdropFilter: 'blur(6px)'
          }}>
            <motion.div 
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{
                background: 'white',
                padding: '2.5rem',
                borderRadius: '2rem',
                width: '100%',
                maxWidth: '650px',
                maxHeight: '90vh',
                overflowY: 'auto',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                position: 'relative'
              }}
            >
              <h3 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.5px' }}>
                {modalMode === 'add' ? 'Add New Medicine' : 'Update Catalog Record'}
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '0.9rem' }}>
                {modalMode === 'add' 
                  ? 'Populate the fields below to register a new product in the global catalog.' 
                  : 'Review and modify the medical information for this catalog entry.'}
              </p>
              
              <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '700' }}>Medicine Name</label>
                  <input 
                    type="text" 
                    required
                    value={newMed.name}
                    onChange={(e) => setNewMed({...newMed, name: e.target.value})}
                    placeholder="e.g. Amoxicillin" 
                    style={{ padding: '0.8rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none' }} 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '700' }}>Generic Name</label>
                  <input 
                    type="text" 
                    required
                    value={newMed.genericName}
                    onChange={(e) => setNewMed({...newMed, genericName: e.target.value})}
                    placeholder="e.g. Amoxicillin Trihydrate" 
                    style={{ padding: '0.8rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none' }} 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '700' }}>Dosage Strength</label>
                  <input 
                    type="text" 
                    required
                    value={newMed.dosage}
                    onChange={(e) => setNewMed({...newMed, dosage: e.target.value})}
                    placeholder="e.g. 500mg" 
                    style={{ padding: '0.8rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none' }} 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '700' }}>Medicine Type</label>
                  <select 
                    value={newMed.type}
                    onChange={(e) => setNewMed({...newMed, type: e.target.value})}
                    style={{ padding: '0.8rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none' }}
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Inhaler">Inhaler</option>
                    <option value="Injection">Injection</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '700' }}>Category</label>
                  <input 
                    type="text" 
                    required
                    value={newMed.category}
                    onChange={(e) => setNewMed({...newMed, category: e.target.value})}
                    placeholder="e.g. Antibiotic" 
                    style={{ padding: '0.8rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none' }} 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '700' }}>Base Price (Rs.)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    required
                    value={newMed.price}
                    onChange={(e) => setNewMed({...newMed, price: e.target.value})}
                    placeholder="0.00" 
                    style={{ padding: '0.8rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none' }} 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '700' }}>Supplier</label>
                  <input 
                    type="text" 
                    required
                    value={newMed.supplier}
                    onChange={(e) => setNewMed({...newMed, supplier: e.target.value})}
                    placeholder="e.g. PharmaCore" 
                    style={{ padding: '0.8rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none' }} 
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: '700' }}>Expiry Date</label>
                  <input 
                    type="date" 
                    required
                    value={newMed.expiryDate}
                    onChange={(e) => setNewMed({...newMed, expiryDate: e.target.value})}
                    style={{ padding: '0.8rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', outline: 'none' }} 
                  />
                </div>

                <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', fontWeight: '700' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={loadingModal}
                    style={{ flex: 1, padding: '1rem', borderRadius: 'var(--radius-lg)', background: 'var(--primary)', color: 'white', fontWeight: '700', opacity: loadingModal ? 0.7 : 1 }}
                  >
                    {loadingModal ? 'Saving...' : modalMode === 'add' ? 'Save to Catalog' : 'Update Medicine'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', 
        gap: '1.5rem' 
      }}>
        {filteredMedicines.map((med, idx) => (
          <motion.div 
            whileHover={{ y: -5 }}
            key={med._id}
            style={{
              background: 'var(--surface)',
              borderRadius: 'var(--radius-xl)',
              boxShadow: 'var(--shadow)',
              border: '1px solid var(--border)',
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}
          >
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ 
                background: 'var(--primary-light)', 
                color: 'var(--primary-dark)', 
                padding: '0.75rem', 
                borderRadius: '1rem'
              }}>
                <Pill size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '700' }}>{med.name}</h3>
                  <span style={{ fontSize: '0.875rem', fontWeight: '700', color: 'var(--primary-dark)' }}>Rs. {med.price.toFixed(2)}</span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>{med.genericName}</p>
              </div>
            </div>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '0.75rem', 
              padding: '1rem', 
              background: 'var(--background)', 
              borderRadius: 'var(--radius-lg)' 
            }}>
              <div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Dosage</p>
                <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{med.dosage}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Type</p>
                <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{med.type}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Category</p>
                <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{med.category}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>Batch ID</p>
                <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>#{med._id.slice(-6).toUpperCase()}</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button style={{ 
                flex: 1, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '0.4rem', 
                padding: '0.6rem', 
                border: '1px solid var(--border)', 
                borderRadius: 'var(--radius)',
                fontSize: '0.875rem',
                fontWeight: '600'
              }}>
                <Info size={16} /> Details
              </button>
              <button 
                onClick={() => handleOpenEditModal(med)}
                style={{ 
                  padding: '0.6rem', 
                  border: '1px solid var(--border)', 
                  borderRadius: 'var(--radius)',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                <Edit size={16} />
              </button>
              <button 
                onClick={async () => {
                  if (window.confirm('Are you sure you want to remove this medicine from the catalog?')) {
                    try {
                      await medicineAPI.deleteMedicine(med._id);
                      fetchMedicines();
                      alert('Medicine removed from catalog.');
                    } catch (err) {
                      alert('Error deleting medicine.');
                    }
                  }
                }}
                style={{ 
                  padding: '0.6rem', 
                  border: '1px solid var(--border)', 
                  borderRadius: 'var(--radius)',
                  color: 'var(--error)',
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Medicines;
