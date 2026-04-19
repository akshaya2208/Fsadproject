const db = require('../config/database');

// Get all tables
const getTables = async (req, res) => {
  try {
    // ✅ FIXED TABLE NAME
    const [tables] = await db.query(
      'SELECT * FROM restaurant_tables ORDER BY table_number'
    );

    res.json({ success: true, data: tables });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tables', error: err.message });
  }
};

// Update table status
const updateTableStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    await db.query(
      'UPDATE restaurant_tables SET status = ? WHERE id = ?',
      [status, id]
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update table', error: err.message });
  }
};

module.exports = {
  getTables,
  updateTableStatus
};