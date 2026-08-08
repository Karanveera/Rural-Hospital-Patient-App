import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingBag, Plus, Edit, XCircle } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const ProductCatalogPage = () => {
  const [products, setProducts] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Analgesics & Antipyretics');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState(50);
  const [lowStockThreshold, setLowStockThreshold] = useState(15);
  const [manufacturer, setManufacturer] = useState('HealNova Pharma');
  const [dosageForm, setDosageForm] = useState('Tablet');
  const [imageUrl, setImageUrl] = useState('');
  const [prescriptionRequired, setPrescriptionRequired] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/pharmacy/products');
      setProducts(res.data || []);
    } catch (err) {
      console.error('Fetch products error:', err);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      await axios.post('/api/pharmacy/products', {
        name,
        category,
        description,
        price,
        stock_quantity: stockQuantity,
        low_stock_threshold: lowStockThreshold,
        manufacturer,
        dosage_form: dosageForm,
        image_url: imageUrl,
        prescription_required: prescriptionRequired
      });

      setMessage('New medication added to catalog!');
      setShowAddModal(false);
      setName('');
      setDescription('');
      setPrice('');
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add product.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Product Catalog Management</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Manage pharmaceutical product listings, dosage forms, images, and pricing</p>
        </div>

        <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
          <Plus size={18} /> Add New Medicine
        </button>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      {/* Products Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {products.map(p => (
          <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ height: '140px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: '0.8rem', background: 'var(--paper-bg)' }}>
                <img src={p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>{p.category}</span>
              <h4 style={{ fontSize: '1.05rem', color: 'var(--ink-main)', marginBottom: '0.3rem' }}>{p.name}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '0.6rem' }}>
                Manufacturer: {p.manufacturer} • Form: {p.dosage_form}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.6rem', borderTop: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary-teal)' }}>${p.price.toFixed(2)}</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Qty: {p.stock_quantity}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '540px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Add Product to Catalog</h3>
              <button onClick={() => setShowAddModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label className="form-label">Medicine Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Paracetamol 500mg" className="form-input" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="form-select">
                    <option value="Analgesics & Antipyretics">Analgesics & Fever</option>
                    <option value="Antibiotics">Antibiotics</option>
                    <option value="Gastrointestinal">Gastrointestinal</option>
                    <option value="Cardiovascular">Cardiovascular</option>
                    <option value="Supplements">Supplements & Vitamins</option>
                    <option value="Antihistamines">Antihistamines</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Price ($)</label>
                  <input type="number" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="12.99" className="form-input" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Manufacturer</label>
                  <input type="text" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} className="form-input" />
                </div>

                <div className="form-group">
                  <label className="form-label">Dosage Form</label>
                  <input type="text" value={dosageForm} onChange={(e) => setDosageForm(e.target.value)} placeholder="Tablet / Capsule" className="form-input" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea rows="2" value={description} onChange={(e) => setDescription(e.target.value)} className="form-textarea" />
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://images.unsplash.com/..." className="form-input" />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductCatalogPage;
