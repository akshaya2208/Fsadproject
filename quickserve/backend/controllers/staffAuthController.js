const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const staffLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  try {
    const [staff] = await db.query('SELECT * FROM staff WHERE email=? AND is_active=1', [email]);
    if (!staff.length) return res.status(401).json({ message: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, staff[0].password_hash);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign(
      { id: staff[0].id, email: staff[0].email, role: staff[0].role, type: 'staff' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    res.json({ success: true, token, user: { id: staff[0].id, name: staff[0].name, email: staff[0].email, role: staff[0].role } });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

const registerStaff = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO staff (name,email,password_hash,role) VALUES (?,?,?,?)',
      [name, email, hash, role || 'waiter']
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email already exists' });
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const [staff] = await db.query('SELECT id,name,email,role FROM staff WHERE id=?', [req.user.id]);
    res.json({ success: true, data: staff[0] });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};

module.exports = { staffLogin, registerStaff, getProfile };
