import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ShoppingBag, AlertTriangle, PackageCheck, FileText, Plus, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PharmacyDashboard = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, invRes, ordRes] = await Promise.all([
          axios.get('/api/pharmacy/products'),
          axios.get('/api/pharmacy/invoices'),
          axios.get('/api/pharmacy/orders')
        ]);
        setProducts(prodRes.data || []);
        setInvoices(invRes.data || []);
        setOrders(ordRes.data || []);
      } catch (err) {
        console.error('Fetch pharmacy dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const lowStockItems = products.filter(p => p.stock_quantity <= p.low_stock_threshold);
  const pendingOrders = orders.filter(o => o.status === 'pending');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner with Purple Accent */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #4c2678 0%, #6b3fa0 100%)', color: '#ffffff', border: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="role-badge pharmacy" style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', marginBottom: '0.6rem' }}>
              Pharmacy & Inventory Portal
            </span>
            <h1 style={{ color: '#ffffff', fontSize: '2.1rem', marginBottom: '0.4rem' }}>
              Apex Medical Pharmacy Overview
            </h1>
            <p style={{ opacity: 0.9, fontSize: '0.98rem' }}>
              Inventory tracking, stock-in supplier invoicing, and patient order fulfillment.
            </p>
          </div>

          <Link to="/pharmacy/inventory" className="btn btn-gold" style={{ padding: '0.8rem 1.4rem' }}>
            <Plus size={18} /> New Stock-In Invoice
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.2rem' }}>
        <div className="card" style={{ borderLeft: '4px solid #6b3fa0' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Total Products</span>
          <h2 style={{ fontSize: '1.8rem', color: '#6b3fa0', margin: '0.3rem 0' }}>{products.length}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>Active Medicine SKUs</span>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #c82323' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Low Stock Warnings</span>
          <h2 style={{ fontSize: '1.8rem', color: '#c82323', margin: '0.3rem 0' }}>{lowStockItems.length}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>Items Below Re-order Level</span>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--accent-gold)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Pending Orders</span>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--accent-gold)', margin: '0.3rem 0' }}>{pendingOrders.length}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>Awaiting Packaging</span>
        </div>
      </div>

      {/* Main Grid: Low Stock Alert Warning Box & Recent Invoices */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
        {/* Low Stock Alerts */}
        <div className="card">
          <div className="card-header">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#c82323' }}>
              <AlertTriangle size={20} /> Low Stock Warnings
            </h3>
            <Link to="/pharmacy/inventory" style={{ fontSize: '0.88rem', fontWeight: 600 }}>Update Stock</Link>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Threshold</th>
                </tr>
              </thead>
              <tbody>
                {lowStockItems.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td style={{ color: '#c82323', fontWeight: 700 }}>{p.stock_quantity} left</td>
                    <td>{p.low_stock_threshold}</td>
                  </tr>
                ))}
                {lowStockItems.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--ink-muted)' }}>
                      All products are adequately stocked!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Stock-In Invoices */}
        <div className="card">
          <div className="card-header">
            <h3>Recent Supplier Invoices</h3>
            <Link to="/pharmacy/inventory" style={{ fontSize: '0.88rem', fontWeight: 600 }}>View Invoices</Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {invoices.map(inv => (
              <div key={inv.id} style={{ padding: '0.85rem', background: 'var(--paper-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-hairline)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <strong style={{ fontSize: '0.95rem' }}>{inv.invoice_number}</strong>
                  <span style={{ fontWeight: 700, color: 'var(--primary-teal)' }}>${inv.total_amount.toFixed(2)}</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', marginBottom: '0.2rem' }}>
                  Supplier: {inv.supplier_name} • Date: {inv.invoice_date}
                </p>
                <p style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>
                  Items: {inv.items_summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PharmacyDashboard;
