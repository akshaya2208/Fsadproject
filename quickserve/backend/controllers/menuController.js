const db = require('../config/database');

const getMenu = async (req, res) => {
  try {
    // ✅ FIXED TABLE NAME
    const [categories] = await db.query(
      'SELECT * FROM menu_categories ORDER BY id'
    );

    const [items] = await db.query(
      'SELECT * FROM menu_items WHERE is_available = 1 ORDER BY category_id, name'
    );

    const menu = categories.map(cat => ({
      ...cat,
      items: items.filter(item => item.category_id === cat.id)
    }));

    res.json({ success: true, data: menu });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch menu', error: err.message });
  }
};

const getMenuItems = async (req, res) => {
  try {
    const [items] = await db.query(
      'SELECT * FROM menu_items WHERE is_available = 1'
    );
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch items', error: err.message });
  }
};

const addMenuItem = async (req, res) => {
  const { category_id, name, description, price, emoji, is_veg, is_spicy, is_popular } = req.body;

  try {
    const [result] = await db.query(
      `INSERT INTO menu_items 
      (category_id, name, description, price, emoji, is_veg, is_spicy, is_popular) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [category_id, name, description, price, emoji, is_veg || 0, is_spicy || 0, is_popular || 0]
    );

    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add item', error: err.message });
  }
};

const updateMenuItem = async (req, res) => {
  const { id } = req.params;
  const fields = req.body;

  try {
    const updates = Object.keys(fields).map(k => `${k}=?`).join(',');
    await db.query(
      `UPDATE menu_items SET ${updates} WHERE id=?`,
      [...Object.values(fields), id]
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update item', error: err.message });
  }
};

const deleteMenuItem = async (req, res) => {
  try {
    await db.query(
      'UPDATE menu_items SET is_available = 0 WHERE id = ?',
      [req.params.id]
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete item', error: err.message });
  }
};

module.exports = {
  getMenu,
  getMenuItems,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem
};