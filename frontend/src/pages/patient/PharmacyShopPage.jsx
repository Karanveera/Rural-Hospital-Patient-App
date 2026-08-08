import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingBag, Search, Plus, Minus, ShoppingCart, CheckCircle, XCircle, FileText } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const PharmacyShopPage = () => {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('742 Evergreen Terrace, Springfield');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, [category, search]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/pharmacy/products', {
        params: { category, search }
      });
      setProducts(res.data || []);
    } catch (err) {
      console.error('Fetch products error:', err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setMessage(`Added ${product.name} to cart.`);
  };

  const updateQuantity = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const totalCartAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const res = await axios.post('/api/pharmacy/orders', {
        cart_items: cart,
        total_amount: totalCartAmount,
        delivery_address: deliveryAddress
      });

      setMessage(`Order placed successfully! Order Number: ${res.data.order_number}`);
      setCart([]);
      setShowCartDrawer(false);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>E-Commerce Pharmacy Store</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Browse OTC & prescription medications for home delivery</p>
        </div>

        <button onClick={() => setShowCartDrawer(true)} className="btn btn-primary" style={{ position: 'relative' }}>
          <ShoppingCart size={18} /> Cart ({cart.reduce((sum, i) => sum + i.quantity, 0)})
          {cart.length > 0 && (
            <span style={{ background: 'var(--accent-gold)', color: '#ffffff', fontSize: '0.75rem', padding: '0.1rem 0.4rem', borderRadius: 'var(--radius-full)', marginLeft: '0.3rem' }}>
              ${totalCartAmount.toFixed(2)}
            </span>
          )}
        </button>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--ink-subtle)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medicine by name, manufacturer, or ailment..."
              className="form-input"
              style={{ paddingLeft: '2.4rem' }}
            />
          </div>

          <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-select">
            <option value="">All Categories</option>
            <option value="Analgesics & Antipyretics">Analgesics & Fever</option>
            <option value="Antibiotics">Antibiotics</option>
            <option value="Gastrointestinal">Gastrointestinal</option>
            <option value="Cardiovascular">Cardiovascular</option>
            <option value="Supplements">Supplements & Vitamins</option>
            <option value="Antihistamines">Antihistamines</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
        {products.map(p => (
          <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ height: '160px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: '1rem', background: 'var(--paper-bg)' }}>
                <img src={p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>

              <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>{p.category}</span>
              <h4 style={{ fontSize: '1.05rem', color: 'var(--ink-main)', marginBottom: '0.4rem' }}>{p.name}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '0.8rem', lineHeight: '1.4' }}>
                {p.description}
              </p>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary-teal)' }}>${p.price.toFixed(2)}</span>
                <span style={{ fontSize: '0.82rem', color: p.stock_quantity > p.low_stock_threshold ? 'var(--ink-muted)' : '#c82323', fontWeight: 600 }}>
                  {p.stock_quantity > 0 ? `${p.stock_quantity} in stock` : 'Out of Stock'}
                </span>
              </div>

              <button
                onClick={() => addToCart(p)}
                disabled={p.stock_quantity <= 0}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                <Plus size={16} /> Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Drawer / Modal */}
      {showCartDrawer && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '540px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingCart size={22} style={{ color: 'var(--primary-teal)' }} /> Your Shopping Cart
              </h3>
              <button onClick={() => setShowCartDrawer(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            {cart.length > 0 ? (
              <form onSubmit={handleCheckoutSubmit}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem', maxHeight: '280px', overflowY: 'auto' }}>
                  {cart.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem', background: 'var(--paper-bg)', borderRadius: 'var(--radius-sm)' }}>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.95rem' }}>{item.name}</strong>
                        <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>${item.price.toFixed(2)} each</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <button type="button" onClick={() => updateQuantity(item.id, -1)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', minHeight: '32px' }}>
                          <Minus size={14} />
                        </button>
                        <span style={{ fontWeight: 700 }}>{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.id, 1)} className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', minHeight: '32px' }}>
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="form-group">
                  <label className="form-label">Delivery Address</label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', paddingTop: '0.8rem', borderTop: '1px solid var(--border-hairline)' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>Total Amount:</span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-teal)' }}>${totalCartAmount.toFixed(2)}</span>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <CheckCircle size={18} /> Confirm Order & Checkout
                </button>
              </form>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: '2rem' }}>Your shopping cart is empty.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacyShopPage;
