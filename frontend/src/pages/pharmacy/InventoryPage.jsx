import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PackageCheck, Plus, AlertTriangle, FileText, XCircle, CheckCircle } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const InventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [showStockInModal, setShowStockInModal] = useState(false);

  // Form State
  const [supplierName, setSupplierName] = useState('PharmaGlobal Wholesale Ltd.');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [addedQuantity, setAddedQuantity] = useState(50);
  const [totalAmount, setTotalAmount] = useState(500);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, invRes] = await Promise.all([
        axios.get('/api/pharmacy/products'),
        axios.get('/api/pharmacy/invoices')
      ]);
      setProducts(prodRes.data || []);
      setInvoices(invRes.data || []);
      if (prodRes.data && prodRes.data.length > 0) {
        setSelectedProductId(prodRes.data[0].id);
      }
    } catch (err) {
      console.error('Fetch inventory error:', err);
    }
  };

  const handleStockInSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const res = await axios.post('/api/pharmacy/stock-in', {
        supplier_name: supplierName,
        total_amount: parseFloat(totalAmount),
        items: [
          { product_id: selectedProductId, added_quantity: parseInt(addedQuantity) }
        ]
      });

      setMessage(res.data.message);
      setShowStockInModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record stock-in invoice.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2>Stock-In Invoicing & Inventory Levels</h2>
          <p style={{ color: 'var(--ink-muted)' }}>Generate supplier stock invoices and monitor re-order thresholds</p>
        </div>

        <button onClick={() => setShowStockInModal(true)} className="btn btn-primary">
          <Plus size={18} /> Record Stock-In Invoice
        </button>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      {/* Inventory Stock Levels Table */}
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Medicine Stock Levels</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Current Stock</th>
                <th>Re-Order Level</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => {
                const isLow = p.stock_quantity <= p.low_stock_threshold;
                return (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td>${p.price.toFixed(2)}</td>
                    <td style={{ fontWeight: 700, color: isLow ? '#c82323' : 'var(--ink-main)' }}>
                      {p.stock_quantity}
                    </td>
                    <td>{p.low_stock_threshold}</td>
                    <td>
                      {isLow ? (
                        <span className="badge badge-danger">
                          <AlertTriangle size={14} /> Low Stock Alert
                        </span>
                      ) : (
                        <span className="badge badge-success">Sufficient Stock</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock-In Invoice Modal */}
      {showStockInModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>Generate Stock-In Supplier Invoice</h3>
              <button onClick={() => setShowStockInModal(false)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', minHeight: '36px' }}>
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleStockInSubmit}>
              <div className="form-group">
                <label className="form-label">Supplier / Distributor Name</label>
                <input
                  type="text"
                  required
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Select Product to Restock</label>
                <select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} className="form-select">
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Current: {p.stock_quantity})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                <div className="form-group">
                  <label className="form-label">Quantity Restocked</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={addedQuantity}
                    onChange={(e) => setAddedQuantity(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Invoice Total ($)</label>
                  <input
                    type="number"
                    required
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <CheckCircle size={18} /> Record Invoice & Update Stock
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
