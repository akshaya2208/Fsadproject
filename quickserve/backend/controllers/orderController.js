const db = require('../config/database');

const generateOrderNumber = () => {
  return 'ORD-' + Date.now().toString().slice(-6) + Math.floor(Math.random()*100);
};

const createOrder = async (req, res) => {
  const { table_id, items, notes, customer_name, customer_phone } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    let customer_id = null;
    if (customer_name || customer_phone) {
      const [custResult] = await conn.query(
        'INSERT INTO customers (name, phone) VALUES (?,?)',
        [customer_name || null, customer_phone || null]
      );
      customer_id = custResult.insertId;
    }
    // Calculate total
    const itemIds = items.map(i => i.menu_item_id);
    const [menuItems] = await conn.query(
      `SELECT id, price FROM menu_items WHERE id IN (${itemIds.map(()=>'?').join(',')})`, itemIds
    );
    const priceMap = {};
    menuItems.forEach(m => priceMap[m.id] = m.price);
    let total = 0;
    const orderItems = items.map(i => {
      const unit_price = priceMap[i.menu_item_id];
      const subtotal = unit_price * i.quantity;
      total += subtotal;
      return [null, i.menu_item_id, i.quantity, unit_price, subtotal, i.notes || null];
    });

    const order_number = generateOrderNumber();
    const [orderResult] = await conn.query(
      'INSERT INTO orders (order_number,table_id,customer_id,total_amount,notes) VALUES (?,?,?,?,?)',
      [order_number, table_id || null, customer_id, total, notes || null]
    );
    const order_id = orderResult.insertId;
    orderItems.forEach(oi => oi[0] = order_id);
    await conn.query(
      'INSERT INTO order_items (order_id,menu_item_id,quantity,unit_price,subtotal,notes) VALUES ?',
      [orderItems]
    );
    await conn.commit();
    res.status(201).json({ success: true, order_id, order_number, total });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: 'Failed to create order', error: err.message });
  } finally {
    conn.release();
  }
};

const getOrders = async (req, res) => {
  try {
    const { status, table_id, date } = req.query;
    let query = `SELECT o.*, t.table_number, c.name as customer_name 
      FROM orders o 
      LEFT JOIN tables t ON o.table_id=t.id 
      LEFT JOIN customers c ON o.customer_id=c.id WHERE 1=1`;
    const params = [];
    if (status) { query += ' AND o.status=?'; params.push(status); }
    if (table_id) { query += ' AND o.table_id=?'; params.push(table_id); }
    if (date) { query += ' AND DATE(o.created_at)=?'; params.push(date); }
    query += ' ORDER BY o.created_at DESC';
    const [orders] = await db.query(query, params);
    // Get items for each order
    if (orders.length > 0) {
      const orderIds = orders.map(o => o.id);
      const [orderItems] = await db.query(
        `SELECT oi.*, m.name, m.emoji FROM order_items oi 
         JOIN menu_items m ON oi.menu_item_id=m.id 
         WHERE oi.order_id IN (${orderIds.map(()=>'?').join(',')})`,
        orderIds
      );
      orders.forEach(o => {
        o.items = orderItems.filter(i => i.order_id === o.id);
      });
    }
    res.json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, t.table_number FROM orders o LEFT JOIN tables t ON o.table_id=t.id WHERE o.id=?`,
      [req.params.id]
    );
    if (!orders.length) return res.status(404).json({ message: 'Order not found' });
    const [items] = await db.query(
      `SELECT oi.*, m.name, m.emoji FROM order_items oi JOIN menu_items m ON oi.menu_item_id=m.id WHERE oi.order_id=?`,
      [req.params.id]
    );
    res.json({ success: true, data: { ...orders[0], items } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch order', error: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending','preparing','ready','delivered','cancelled'];
  if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  try {
    await db.query('UPDATE orders SET status=? WHERE id=?', [status, req.params.id]);
    req.io && req.io.emit('orderStatusUpdate', { order_id: req.params.id, status });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status', error: err.message });
  }
};

const getStats = async (req, res) => {
  try {
    const [totals] = await db.query(
      `SELECT COUNT(*) as total_orders, 
       SUM(CASE WHEN status='delivered' THEN total_amount ELSE 0 END) as revenue,
       SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending,
       SUM(CASE WHEN status='preparing' THEN 1 ELSE 0 END) as preparing
       FROM orders WHERE DATE(created_at) = CURDATE()`
    );
    res.json({ success: true, data: totals[0] });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats', error: err.message });
  }
};

module.exports = { createOrder, getOrders, getOrderById, updateOrderStatus, getStats };
