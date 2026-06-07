import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  CreditCard, 
  Banknote,
  Printer,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { medicineAPI, salesAPI } from '../services/api';

const Sales = () => {
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [customer, setCustomer] = useState('Walk-in Customer');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [receiptData, setReceiptData] = useState(null);

  const fetchProducts = async () => {
    try {
      const response = await medicineAPI.getMedicines();
      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.genericName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const updateQuantity = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        if (newQty > item.stock) {
          alert(`Only ${item.stock} units available in stock.`);
          return item;
        }
        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    try {
      const saleData = {
        customerName: customer,
        items: cart.map(item => ({
          medicine: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          subtotal: item.price * item.quantity
        })),
        subtotal,
        tax,
        total,
        paymentMethod
      };

      const response = await salesAPI.createSale(saleData);
      if (response.data.success) {
        // Show receipt modal instead of alert
        setReceiptData({
          id: response.data.data._id,
          customerName: customer,
          items: cart,
          subtotal,
          tax,
          total,
          paymentMethod,
          date: new Date()
        });
        setCart([]);
        setCustomer('Walk-in Customer');
        setPaymentMethod('Cash');
        fetchProducts();
      }
    } catch (err) {
      alert('Error processing sale: ' + (err.response?.data?.error || err.message));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Print Styles - only receipt visible when printing */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #receipt-modal, #receipt-modal * { visibility: visible; }
          #receipt-modal {
            position: fixed !important;
            top: 0 !important; left: 0 !important;
            width: 100% !important; height: auto !important;
            background: white !important;
            z-index: 99999 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Receipt Modal */}
      <AnimatePresence>
        {receiptData && (
          <div style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.65)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999, padding: '1rem',
            backdropFilter: 'blur(6px)'
          }}>
            <motion.div
              id="receipt-modal"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{
                background: 'white',
                borderRadius: '1.5rem',
                width: '100%', maxWidth: '420px',
                boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
                overflow: 'hidden'
              }}
            >
              {/* Receipt Header */}
              <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', padding: '2rem', textAlign: 'center', color: 'white' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✅</div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.25rem' }}>Sale Complete!</h2>
                <p style={{ opacity: 0.85, fontSize: '0.875rem' }}>PharmaSys — Official Receipt</p>
              </div>

              {/* Receipt Body */}
              <div style={{ padding: '1.75rem' }}>
                {/* Meta */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.8rem', color: '#6b7280' }}>
                  <div>
                    <div style={{ fontWeight: '700', color: '#111827', marginBottom: '0.2rem' }}>Order ID</div>
                    <div>#{receiptData.id?.slice(-8).toUpperCase()}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: '700', color: '#111827', marginBottom: '0.2rem' }}>Date & Time</div>
                    <div>{receiptData.date.toLocaleDateString('en-PK')} {receiptData.date.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem', padding: '0.75rem 1rem', background: '#f9fafb', borderRadius: '0.75rem', fontSize: '0.875rem' }}>
                  <span style={{ color: '#6b7280' }}>Customer: </span>
                  <span style={{ fontWeight: '700' }}>{receiptData.customerName}</span>
                  <span style={{ color: '#6b7280', marginLeft: '1rem' }}>Payment: </span>
                  <span style={{ fontWeight: '700' }}>{receiptData.paymentMethod}</span>
                </div>

                {/* Items */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px dashed #e5e7eb' }}>Items Purchased</div>
                  {receiptData.items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: i < receiptData.items.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{item.name}</div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Rs. {item.price.toFixed(2)} × {item.quantity}</div>
                      </div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>Rs. {(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div style={{ background: '#f9fafb', borderRadius: '0.875rem', padding: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#6b7280' }}>Subtotal</span>
                    <span>Rs. {receiptData.subtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.75rem' }}>
                    <span style={{ color: '#6b7280' }}>Tax (5%)</span>
                    <span>Rs. {receiptData.tax.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: '800', paddingTop: '0.75rem', borderTop: '2px solid #e5e7eb' }}>
                    <span>Total Paid</span>
                    <span style={{ color: '#10b981' }}>Rs. {receiptData.total.toFixed(2)}</span>
                  </div>
                </div>

                <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '1.5rem' }}>
                  Thank you for your purchase! — PharmaSys
                </p>

                {/* Action Buttons */}
                <div className="no-print" style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    onClick={() => setReceiptData(null)}
                    style={{ flex: 1, padding: '0.875rem', borderRadius: '0.875rem', border: '1.5px solid #e5e7eb', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem', background: 'white' }}
                  >
                    Close
                  </button>
                  <button
                    onClick={handlePrint}
                    style={{ flex: 1.5, padding: '0.875rem', borderRadius: '0.875rem', background: '#10b981', color: 'white', fontWeight: '700', border: 'none', cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}
                  >
                    <Printer size={18} />
                    Print Receipt
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    <div className="fade-in" style={{ height: 'calc(100vh - 110px)', display: 'grid', gridTemplateColumns: '1fr 400px', gap: '1.5rem' }}>
      {/* Product Selection */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', overflow: 'hidden' }}>
        <div style={{
          background: 'var(--surface)',
          padding: '1.25rem',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--border)',
          display: 'flex',
          gap: '1rem',
          alignItems: 'center'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            background: 'var(--background)',
            padding: '0.6rem 1rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            flex: 1
          }}>
            <Search size={20} color="var(--text-muted)" />
            <input 
              type="text" 
              placeholder="Search medicine by name or scan barcode..." 
              style={{ border: 'none', background: 'none', outline: 'none', width: '100%', fontSize: '1rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => {
              if (window.confirm('Clear all items from cart?')) setCart([]);
            }}
            style={{ 
              padding: '0.6rem 1.2rem', 
              background: 'var(--background)', 
              color: 'var(--error)', 
              borderRadius: 'var(--radius-lg)',
              fontWeight: '600',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <Trash2 size={18} />
            Clear Cart
          </button>
        </div>

        <div style={{ 
          background: 'var(--surface)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--border)',
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={{ fontWeight: '600' }}>Product Selection</h3>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{filteredProducts.length} items available</span>
          </div>
            <div style={{ 
            padding: '1.5rem', 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', 
            gap: '1rem',
            overflowY: 'auto'
          }}>
            {filteredProducts.map((prod) => (
              <motion.div 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                key={prod._id}
                onClick={() => {
                  if (prod.stock <= 0) {
                    alert('Item is out of stock!');
                    return;
                  }
                  const existing = cart.find(item => item.id === prod._id);
                  if (existing) {
                    if (existing.quantity >= prod.stock) {
                      alert('Not enough stock available!');
                      return;
                    }
                    updateQuantity(prod._id, 1);
                  } else {
                    setCart([...cart, { id: prod._id, name: prod.name, price: prod.price, quantity: 1, stock: prod.stock }]);
                  }
                }}
                style={{
                  padding: '1rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--background)',
                  cursor: prod.stock > 0 ? 'pointer' : 'not-allowed',
                  opacity: prod.stock > 0 ? 1 : 0.6,
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{prod.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>{prod.dosage}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '700', color: 'var(--primary-dark)' }}>Rs. {prod.price.toFixed(2)}</span>
                  <span style={{ fontSize: '0.7rem', color: prod.stock < 20 ? 'var(--error)' : 'var(--text-muted)' }}>
                    {prod.stock > 0 ? `${prod.stock} left` : 'Out of Stock'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Cart / Checkout */}
      <div style={{ 
        background: 'var(--surface)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-md)',
        border: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)', padding: '0.5rem', borderRadius: 'var(--radius)' }}>
              <ShoppingCart size={20} />
            </div>
            <h3 style={{ fontWeight: '700' }}>Current Order</h3>
          </div>
          <div 
            onClick={() => {
              const name = prompt('Enter customer name:', customer);
              if (name) setCustomer(name);
            }}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              background: 'var(--background)', 
              padding: '0.75rem', 
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
              cursor: 'pointer'
            }}
          >
            <User size={18} color="var(--text-muted)" />
            <span style={{ fontSize: '0.875rem', fontWeight: '500', flex: 1 }}>{customer}</span>
            <ChevronRight size={16} color="var(--text-muted)" />
          </div>
        </div>

        <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <AnimatePresence>
            {cart.map((item) => (
              <motion.div 
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid var(--border)'
                }}
              >
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{item.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rs. {item.price.toFixed(2)} / unit</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--background)', padding: '0.25rem', borderRadius: 'var(--radius)' }}>
                  <button onClick={() => updateQuantity(item.id, -1)} style={{ padding: '0.25rem' }}><Minus size={14} /></button>
                  <span style={{ fontSize: '0.875rem', fontWeight: '600', minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} style={{ padding: '0.25rem' }}><Plus size={14} /></button>
                </div>
                <div style={{ fontWeight: '600', fontSize: '0.875rem', minWidth: '60px', textAlign: 'right' }}>
                  Rs. {(item.price * item.quantity).toFixed(2)}
                </div>
                <button onClick={() => removeFromCart(item.id)} style={{ color: 'var(--error)', padding: '0.25rem' }}><Trash2 size={16} /></button>
              </motion.div>
            ))}
          </AnimatePresence>
          {cart.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
              <ShoppingCart size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
              <p>Your cart is empty</p>
            </div>
          )}
        </div>

        <div style={{ padding: '1.5rem', background: 'var(--background)', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span style={{ fontWeight: '600' }}>Rs. {subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Tax (5%)</span>
              <span style={{ fontWeight: '600' }}>Rs. {tax.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: '700', marginTop: '0.5rem', color: 'var(--primary-dark)' }}>
              <span>Total</span>
              <span>Rs. {total.toFixed(2)}</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
            <button 
              onClick={() => setPaymentMethod('Cash')}
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                gap: '0.5rem', 
                padding: '0.75rem', 
                border: paymentMethod === 'Cash' ? '2px solid var(--primary)' : '1px solid var(--border)', 
                borderRadius: 'var(--radius-lg)',
                background: paymentMethod === 'Cash' ? 'rgba(16, 185, 129, 0.05)' : 'white',
                fontSize: '0.75rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <Banknote size={20} color="var(--primary)" />
              Cash
            </button>
            <button 
              onClick={() => setPaymentMethod('Card')}
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                gap: '0.5rem', 
                padding: '0.75rem', 
                border: paymentMethod === 'Card' ? '2px solid #3b82f6' : '1px solid var(--border)', 
                borderRadius: 'var(--radius-lg)',
                background: paymentMethod === 'Card' ? 'rgba(59, 130, 246, 0.05)' : 'white',
                fontSize: '0.75rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <CreditCard size={20} color="#3b82f6" />
              Card
            </button>
          </div>

          <button 
            onClick={handleCheckout}
            style={{ 
              width: '100%', 
              padding: '1rem', 
              background: 'var(--primary)', 
              color: 'white', 
              borderRadius: 'var(--radius-lg)', 
              fontWeight: '700', 
              fontSize: '1rem',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem'
            }}
          >
            <Printer size={20} />
            Complete & Print Receipt
          </button>
        </div>
      </div>
    </div>
    </>
  );
};

export default Sales;
