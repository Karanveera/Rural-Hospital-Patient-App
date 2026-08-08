import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, PackageCheck, Truck, CheckCircle, Clock } from 'lucide-react';
import AlertMessage from '../../components/AlertMessage';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/api/pharmacy/orders');
      setOrders(res.data || []);
    } catch (err) {
      console.error('Fetch orders error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`/api/pharmacy/orders/${orderId}/status`, { status: newStatus });
      setMessage(`Order status updated to ${newStatus}.`);
      fetchOrders();
    } catch (err) {
      setError('Failed to update status.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      <div>
        <h2>Patient Pharmacy Orders & Fulfillment</h2>
        <p style={{ color: 'var(--ink-muted)' }}>Manage prescription & OTC medicine order packaging and delivery</p>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={message} onClose={() => setMessage('')} />

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Patient</th>
                <th>Delivery Address</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Update Fulfillment Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(ord => {
                let itemsList = [];
                try {
                  itemsList = JSON.parse(ord.items_json);
                } catch (e) {}

                return (
                  <tr key={ord.id}>
                    <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>{ord.order_number}</td>
                    <td>
                      <strong style={{ display: 'block' }}>{ord.patient_name}</strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{ord.patient_phone}</span>
                    </td>
                    <td>{ord.delivery_address}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-teal)' }}>${ord.total_amount.toFixed(2)}</td>
                    <td>
                      <span className={`badge ${ord.status === 'delivered' ? 'badge-success' : ord.status === 'pending' ? 'badge-warning' : 'badge-gold'}`}>
                        {ord.status}
                      </span>
                    </td>
                    <td>
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateStatus(ord.id, e.target.value)}
                        className="form-select"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.85rem' }}
                      >
                        <option value="pending">Pending</option>
                        <option value="packed">Packed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--ink-muted)' }}>
                    No patient orders received yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrdersPage;
