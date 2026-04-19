-- Restaurant Ordering System Database Schema
CREATE DATABASE IF NOT EXISTS restaurant_db;
USE restaurant_db;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(10),
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  emoji VARCHAR(10),
  is_veg BOOLEAN DEFAULT FALSE,
  is_spicy BOOLEAN DEFAULT FALSE,
  is_popular BOOLEAN DEFAULT FALSE,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_number VARCHAR(10) NOT NULL UNIQUE,
  capacity INT DEFAULT 4,
  status ENUM('available','occupied','reserved') DEFAULT 'available'
);

CREATE TABLE IF NOT EXISTS staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','manager','waiter','kitchen') DEFAULT 'waiter',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  phone VARCHAR(20),
  email VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(20) NOT NULL UNIQUE,
  table_id INT,
  customer_id INT,
  staff_id INT,
  status ENUM('pending','preparing','ready','delivered','cancelled') DEFAULT 'pending',
  total_amount DECIMAL(10,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (table_id) REFERENCES tables(id),
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (staff_id) REFERENCES staff(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_item_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  notes TEXT,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- Seed data
INSERT INTO categories (name, icon, display_order) VALUES
('Starters', '🌿', 1), ('Mains', '🍛', 2),
('Breads', '🫓', 3), ('Desserts', '🍮', 4), ('Drinks', '☕', 5);

INSERT INTO tables (table_number, capacity) VALUES
('T1',4),('T2',4),('T3',2),('T4',6),('T5',4),('T6',2),('T7',8),('T8',4);

INSERT INTO menu_items (category_id,name,description,price,emoji,is_veg,is_spicy,is_popular) VALUES
(1,'Hara Bhara Kebab','Spinach & pea patties, mint chutney',220,'🌿',1,0,1),
(1,'Chicken Tikka','Marinated char-grilled chicken pieces',320,'🍗',0,1,1),
(1,'Paneer Tikka','Cottage cheese with bell peppers & spices',280,'🧀',1,0,1),
(1,'Fish Amritsari','Crispy battered fish with tamarind',340,'🐟',0,1,0),
(2,'Butter Chicken','Creamy tomato gravy, tender chicken',380,'🍛',0,0,1),
(2,'Dal Makhani','Slow cooked black lentils, cream',280,'🫘',1,0,1),
(2,'Lamb Rogan Josh','Kashmiri spiced braised lamb',440,'🍖',0,1,0),
(2,'Palak Paneer','Fresh spinach with cottage cheese',300,'🥬',1,0,0),
(2,'Prawn Masala','Tiger prawns in coastal spice gravy',460,'🦐',0,1,0),
(3,'Garlic Naan','Tandoor-baked with butter & garlic',80,'🫓',1,0,0),
(3,'Laccha Paratha','Flaky whole wheat layered bread',70,'🫓',1,0,0),
(3,'Peshwari Naan','Stuffed with almonds, coconut, raisins',110,'🫓',1,0,1),
(4,'Gulab Jamun','Rose syrup soaked milk dumplings',120,'🍮',1,0,1),
(4,'Kulfi Falooda','Pistachio ice cream with rose vermicelli',160,'🍦',1,0,0),
(5,'Mango Lassi','Chilled yogurt mango blend',120,'🥭',1,0,1),
(5,'Masala Chai','Spiced milk tea, cardamom',60,'☕',1,0,0),
(5,'Fresh Lime Soda','Sparkling lime with mint & salt',80,'🍋',1,0,0);
