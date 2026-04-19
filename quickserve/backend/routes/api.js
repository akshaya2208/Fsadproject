const express = require('express');
const router = express.Router();

/* ---------------- LOGIN ---------------- */
let staffUsers = [
  {
    id: 1,
    name: "Admin",
    email: "admin@spice.com",
    password: "1234",
    role: "admin"
  }
];
router.post('/staff/add', (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = staffUsers.find(u => u.email === email);
  if (exists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const newStaff = {
    id: staffUsers.length + 1,
    name,
    email,
    password,
    role: role || 'staff'
  };

  staffUsers.push(newStaff);

  res.json({
    message: 'Staff added successfully',
    staff: newStaff
  });
});
router.post('/staff/login', (req, res) => {
  const { email, password } = req.body;

  const user = staffUsers.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({
    token: 'fake-jwt-token',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
});

/* ---------------- MENU ---------------- */
router.get('/menu', (req, res) => {
  res.json([
    {
      id: 1,
      name: 'Main Course',
      icon: '🍛',
      items: [
        { id: 101, name: 'Chicken Biryani', price: 180, emoji: '🍗', description: 'Spicy Hyderabadi biryani', is_veg: false, is_spicy: true, is_popular: true },
        { id: 102, name: 'Veg Biryani', price: 150, emoji: '🥦', description: 'Aromatic veg biryani', is_veg: true },
        { id: 103, name: 'Butter Chicken', price: 220, emoji: '🍗', description: 'Creamy butter chicken', is_veg: false, is_popular: true },
        { id: 104, name: 'Paneer Butter Masala', price: 200, emoji: '🧀', description: 'Rich paneer curry', is_veg: true, is_popular: true },
        { id: 105, name: 'Chicken Curry', price: 190, emoji: '🍛', description: 'Traditional chicken curry', is_veg: false },
        { id: 106, name: 'Veg Fried Rice', price: 120, emoji: '🍚', description: 'Chinese style fried rice', is_veg: true },
        { id: 107, name: 'Chicken Fried Rice', price: 150, emoji: '🍚', description: 'Egg & chicken fried rice', is_veg: false },
        { id: 108, name: 'Pasta Alfredo', price: 160, emoji: '🍝', description: 'Creamy white sauce pasta', is_veg: true }
      ]
    },
    {
      id: 2,
      name: 'Fast Food',
      icon: '🍔',
      items: [
        { id: 201, name: 'Burger', price: 120, emoji: '🍔', description: 'Cheesy burger', is_veg: false, is_popular: true },
        { id: 202, name: 'Veg Burger', price: 100, emoji: '🍔', description: 'Veg patty burger', is_veg: true },
        { id: 203, name: 'French Fries', price: 80, emoji: '🍟', description: 'Crispy fries', is_veg: true },
        { id: 204, name: 'Sandwich', price: 90, emoji: '🥪', description: 'Grilled sandwich', is_veg: true },
        { id: 205, name: 'Cheese Pizza', price: 250, emoji: '🍕', description: 'Cheesy delight', is_veg: true, is_popular: true }
      ]
    },
    {
      id: 3,
      name: 'Drinks',
      icon: '🥤',
      items: [
        { id: 301, name: 'Coke', price: 40, emoji: '🥤', description: 'Cold drink', is_veg: true },
        { id: 302, name: 'Pepsi', price: 40, emoji: '🥤', description: 'Refreshing soda', is_veg: true },
        { id: 303, name: 'Cold Coffee', price: 80, emoji: '☕', description: 'Iced coffee', is_veg: true },
        { id: 304, name: 'Lemon Juice', price: 50, emoji: '🍋', description: 'Fresh lemon drink', is_veg: true },
        { id: 305, name: 'Mojito', price: 90, emoji: '🍹', description: 'Mint refreshing drink', is_veg: true }
      ]
    },
    {
      id: 4,
      name: 'Desserts',
      icon: '🍰',
      items: [
        { id: 401, name: 'Ice Cream', price: 80, emoji: '🍨', description: 'Vanilla ice cream', is_veg: true, is_popular: true },
        { id: 402, name: 'Chocolate Cake', price: 120, emoji: '🎂', description: 'Rich chocolate cake', is_veg: true },
        { id: 403, name: 'Brownie', price: 100, emoji: '🍫', description: 'Chocolate brownie', is_veg: true },
        { id: 404, name: 'Gulab Jamun', price: 60, emoji: '🍯', description: 'Indian sweet dessert', is_veg: true }
      ]
    }
  ]);
});
/* ---------------- TABLES ---------------- */
router.get('/tables', (req, res) => {
  res.json([
    { id: 1, number: 1, status: 'free' },
    { id: 2, number: 2, status: 'occupied' }
  ]);
});

/* ---------------- ORDERS ---------------- */
router.get('/orders', (req, res) => {
  res.json([
    { id: 1, item: 'Burger', status: 'pending' }
  ]);
});

router.post('/orders', (req, res) => {
  res.json({ message: 'Order placed successfully' });
});

module.exports = router;