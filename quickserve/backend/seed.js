require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/database');

async function seedStaff() {
  const staff = [
    { name: 'Admin User',   email: 'admin@spiceroute.com',   password: 'admin123',   role: 'admin' },
    { name: 'Kitchen Staff', email: 'kitchen@spiceroute.com', password: 'kitchen123', role: 'kitchen' },
    { name: 'Waiter One',   email: 'waiter@spiceroute.com',  password: 'waiter123',  role: 'waiter' },
  ];

  for (const s of staff) {
    const hash = await bcrypt.hash(s.password, 10);
    await db.query(
      'INSERT IGNORE INTO staff (name, email, password_hash, role) VALUES (?,?,?,?)',
      [s.name, s.email, hash, s.role]
    );
    console.log(`✓ Staff seeded: ${s.email}`);
  }

  console.log('\nAll staff seeded successfully!');
  console.log('Login credentials:');
  staff.forEach(s => console.log(`  ${s.role}: ${s.email} / ${s.password}`));
  process.exit(0);
}

seedStaff().catch(err => { console.error(err); process.exit(1); });
