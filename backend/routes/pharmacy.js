const express = require('express');
const router = express.Router();
const { dbGet, dbRun, dbAll } = require('../database');
const { verifyAccessToken, requireRole } = require('../middleware/auth');

// Get product catalog
router.get('/products', async (req, res) => {
  try {
    const { category, search, low_stock_only } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      query += ' AND (name LIKE ? OR description LIKE ? OR manufacturer LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (low_stock_only === 'true') {
      query += ' AND stock_quantity <= low_stock_threshold';
    }

    query += ' ORDER BY name ASC';
    const products = await dbAll(query, params);
    return res.json(products);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch pharmacy products.' });
  }
});

// Add new product (Pharmacy / Admin)
router.post('/products', verifyAccessToken, requireRole(['pharmacy', 'admin']), async (req, res) => {
  try {
    const { name, category, description, price, stock_quantity, low_stock_threshold, manufacturer, dosage_form, image_url, prescription_required } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ error: 'Name, Category, and Price are required.' });
    }

    const defaultImg = image_url || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400';

    const result = await dbRun(
      `INSERT INTO products (name, category, description, price, stock_quantity, low_stock_threshold, manufacturer, dosage_form, image_url, prescription_required)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        category,
        description || '',
        parseFloat(price),
        parseInt(stock_quantity || 0),
        parseInt(low_stock_threshold || 15),
        manufacturer || 'HealNova Pharma',
        dosage_form || 'Tablet',
        defaultImg,
        prescription_required ? 1 : 0
      ]
    );

    return res.status(201).json({ message: 'Product added successfully.', productId: result.lastID });
  } catch (err) {
    console.error('Add Product Error:', err);
    return res.status(500).json({ error: 'Failed to add product.' });
  }
});

// Update product stock / details
router.put('/products/:id', verifyAccessToken, requireRole(['pharmacy', 'admin']), async (req, res) => {
  try {
    const { name, category, description, price, stock_quantity, low_stock_threshold, manufacturer, dosage_form, image_url, prescription_required } = req.body;

    await dbRun(
      `UPDATE products 
       SET name = ?, category = ?, description = ?, price = ?, stock_quantity = ?, low_stock_threshold = ?, manufacturer = ?, dosage_form = ?, image_url = ?, prescription_required = ?
       WHERE id = ?`,
      [
        name,
        category,
        description,
        parseFloat(price),
        parseInt(stock_quantity),
        parseInt(low_stock_threshold),
        manufacturer,
        dosage_form,
        image_url,
        prescription_required ? 1 : 0,
        req.params.id
      ]
    );

    return res.json({ message: 'Product updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update product.' });
  }
});

// Create Stock-In Invoice (Pharmacy)
router.post('/stock-in', verifyAccessToken, requireRole(['pharmacy', 'admin']), async (req, res) => {
  try {
    const { supplier_name, items, total_amount } = req.body;
    // items: array of { product_id, added_quantity }

    if (!supplier_name || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Supplier name and items list are required.' });
    }

    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceDate = new Date().toISOString().split('T')[0];

    let itemsSummaryList = [];

    for (const item of items) {
      const product = await dbGet('SELECT * FROM products WHERE id = ?', [item.product_id]);
      if (product) {
        const newQty = product.stock_quantity + parseInt(item.added_quantity);
        await dbRun('UPDATE products SET stock_quantity = ? WHERE id = ?', [newQty, item.product_id]);
        itemsSummaryList.push(`${product.name} (+${item.added_quantity})`);
      }
    }

    await dbRun(
      `INSERT INTO stock_invoices (invoice_number, supplier_name, total_amount, invoice_date, items_summary, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [invoiceNumber, supplier_name, parseFloat(total_amount || 0), invoiceDate, itemsSummaryList.join(', '), req.user.name]
    );

    return res.status(201).json({
      message: 'Stock-in invoice recorded and inventory updated successfully!',
      invoice_number: invoiceNumber
    });
  } catch (err) {
    console.error('Stock-In Error:', err);
    return res.status(500).json({ error: 'Failed to process stock-in invoice.' });
  }
});

// Get stock invoices
router.get('/invoices', verifyAccessToken, requireRole(['pharmacy', 'admin']), async (req, res) => {
  try {
    const invoices = await dbAll('SELECT * FROM stock_invoices ORDER BY invoice_date DESC, id DESC');
    return res.json(invoices);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch invoices.' });
  }
});

// Patient Place Order
router.post('/orders', verifyAccessToken, requireRole('patient'), async (req, res) => {
  try {
    const { cart_items, total_amount, delivery_address } = req.body;
    if (!cart_items || cart_items.length === 0 || !delivery_address) {
      return res.status(400).json({ error: 'Cart items and delivery address are required.' });
    }

    const orderNumber = `HN-ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    // Deduct stock
    for (const item of cart_items) {
      const p = await dbGet('SELECT stock_quantity FROM products WHERE id = ?', [item.id]);
      if (p) {
        const updatedQty = Math.max(0, p.stock_quantity - item.quantity);
        await dbRun('UPDATE products SET stock_quantity = ? WHERE id = ?', [updatedQty, item.id]);
      }
    }

    await dbRun(
      `INSERT INTO orders (order_number, patient_id, total_amount, items_json, delivery_address, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [orderNumber, req.user.id, parseFloat(total_amount), JSON.stringify(cart_items), delivery_address]
    );

    return res.status(201).json({ message: 'Order placed successfully!', order_number: orderNumber });
  } catch (err) {
    console.error('Order Placement Error:', err);
    return res.status(500).json({ error: 'Failed to place order.' });
  }
});

// Get Orders (Patient / Pharmacy / Admin)
router.get('/orders', verifyAccessToken, async (req, res) => {
  try {
    let query = `
      SELECT o.*, u.name as patient_name, u.email as patient_email, u.phone as patient_phone
      FROM orders o
      JOIN users u ON o.patient_id = u.id
    `;
    const params = [];

    if (req.user.role === 'patient') {
      query += ' WHERE o.patient_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY o.created_at DESC';
    const orders = await dbAll(query, params);
    return res.json(orders);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// Update order status (Pharmacy / Admin)
router.put('/orders/:id/status', verifyAccessToken, requireRole(['pharmacy', 'admin']), async (req, res) => {
  try {
    const { status } = req.body;
    await dbRun('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    return res.json({ message: 'Order status updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update order status.' });
  }
});

module.exports = router;
