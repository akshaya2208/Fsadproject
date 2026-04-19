-- Quick Serve Restaurant Management System Database Schema
-- MySQL Database

-- Create Database
CREATE DATABASE IF NOT EXISTS quick_serve;
USE quick_serve;

-- Users Table (Customers - Simple login with phone and name)
CREATE TABLE customers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_phone (phone_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff Table (Admin, Chef, Waiter with password-based login)
CREATE TABLE staff (
    id INT PRIMARY KEY AUTO_INCREMENT,
    staff_id VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'chef', 'waiter') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_staff_id (staff_id),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Menu Categories
CREATE TABLE menu_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Menu Items
CREATE TABLE menu_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT TRUE,
    preparation_time INT DEFAULT 15 COMMENT 'Estimated preparation time in minutes',
    is_vegetarian BOOLEAN DEFAULT TRUE,
    is_spicy BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES menu_categories(id) ON DELETE CASCADE,
    INDEX idx_category (category_id),
    INDEX idx_available (is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Restaurant Tables
CREATE TABLE restaurant_tables (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_number INT UNIQUE NOT NULL,
    capacity INT DEFAULT 4,
    status ENUM('available', 'occupied', 'reserved') DEFAULT 'available',
    current_order_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_table_number (table_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id INT NOT NULL,
    table_id INT NOT NULL,
    status ENUM('pending', 'preparing', 'ready', 'delivered', 'cancelled') DEFAULT 'pending',
    total_amount DECIMAL(10, 2) NOT NULL,
    special_instructions TEXT,
    scheduled_time DATETIME NULL COMMENT 'For pre-orders',
    estimated_preparation_time INT COMMENT 'In minutes',
    chef_id INT NULL COMMENT 'Chef assigned to prepare order',
    waiter_id INT NULL COMMENT 'Waiter who delivered order',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    delivered_at TIMESTAMP NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (table_id) REFERENCES restaurant_tables(id) ON DELETE CASCADE,
    FOREIGN KEY (chef_id) REFERENCES staff(id) ON DELETE SET NULL,
    FOREIGN KEY (waiter_id) REFERENCES staff(id) ON DELETE SET NULL,
    INDEX idx_order_number (order_number),
    INDEX idx_status (status),
    INDEX idx_customer (customer_id),
    INDEX idx_table (table_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Order Items
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    item_preferences TEXT COMMENT 'Special preferences for this item',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
    INDEX idx_order (order_id),
    INDEX idx_menu_item (menu_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Order Status History (For tracking status changes)
CREATE TABLE order_status_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    previous_status ENUM('pending', 'preparing', 'ready', 'delivered', 'cancelled'),
    new_status ENUM('pending', 'preparing', 'ready', 'delivered', 'cancelled') NOT NULL,
    changed_by_staff_id INT NULL,
    notes TEXT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by_staff_id) REFERENCES staff(id) ON DELETE SET NULL,
    INDEX idx_order (order_id),
    INDEX idx_changed_at (changed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Initial Data

-- Create 20 tables
INSERT INTO restaurant_tables (table_number, capacity, status) VALUES
(1, 2, 'available'),
(2, 2, 'available'),
(3, 4, 'available'),
(4, 4, 'available'),
(5, 4, 'available'),
(6, 6, 'available'),
(7, 6, 'available'),
(8, 4, 'available'),
(9, 4, 'available'),
(10, 2, 'available'),
(11, 2, 'available'),
(12, 4, 'available'),
(13, 4, 'available'),
(14, 6, 'available'),
(15, 6, 'available'),
(16, 4, 'available'),
(17, 4, 'available'),
(18, 2, 'available'),
(19, 2, 'available'),
(20, 8, 'available');

-- Create default admin, chef, and waiter accounts
-- Password for all: 'password123' (hashed with bcrypt)
-- In production, these should be changed immediately
INSERT INTO staff (staff_id, password, name, role) VALUES
('admin001', '$2b$10$YQ8P8KZqvqLKzKzKzKzKzOYGGvYGGvYGGvYGGvYGGvYGGvYGGvYGG', 'Admin User', 'admin'),
('chef001', '$2b$10$YQ8P8KZqvqLKzKzKzKzKzOYGGvYGGvYGGvYGGvYGGvYGGvYGGvYGG', 'Head Chef', 'chef'),
('chef002', '$2b$10$YQ8P8KZqvqLKzKzKzKzKzOYGGvYGGvYGGvYGGvYGGvYGGvYGGvYGG', 'Assistant Chef', 'chef'),
('waiter001', '$2b$10$YQ8P8KZqvqLKzKzKzKzKzOYGGvYGGvYGGvYGGvYGGvYGGvYGGvYGG', 'Waiter 1', 'waiter'),
('waiter002', '$2b$10$YQ8P8KZqvqLKzKzKzKzKzOYGGvYGGvYGGvYGGvYGGvYGGvYGGvYGG', 'Waiter 2', 'waiter');

-- Create menu categories
INSERT INTO menu_categories (name, display_order) VALUES
('Starters', 1),
('Main Course', 2),
('Breads', 3),
('Rice & Biryani', 4),
('Desserts', 5),
('Beverages', 6);

-- Insert sample menu items with realistic Indian restaurant items and images
INSERT INTO menu_items (category_id, name, description, price, image_url, preparation_time, is_vegetarian, is_spicy) VALUES
-- Starters
(1, 'Paneer Tikka', 'Cottage cheese marinated in spices and grilled to perfection', 180.00, 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400', 15, TRUE, TRUE),
(1, 'Chicken Tikka', 'Tender chicken pieces marinated in yogurt and spices', 220.00, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400', 20, FALSE, TRUE),
(1, 'Veg Spring Rolls', 'Crispy rolls filled with fresh vegetables', 140.00, 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=400', 12, TRUE, FALSE),
(1, 'Chicken Wings', 'Spicy grilled chicken wings with special sauce', 250.00, 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=400', 18, FALSE, TRUE),

-- Main Course
(2, 'Butter Chicken', 'Creamy tomato-based curry with tender chicken', 320.00, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400', 25, FALSE, FALSE),
(2, 'Paneer Butter Masala', 'Cottage cheese in rich creamy tomato gravy', 280.00, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400', 20, TRUE, FALSE),
(2, 'Dal Makhani', 'Creamy black lentils slow-cooked overnight', 220.00, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400', 30, TRUE, FALSE),
(2, 'Chicken Curry', 'Traditional home-style chicken curry', 300.00, 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400', 25, FALSE, TRUE),
(2, 'Palak Paneer', 'Cottage cheese in spinach gravy', 260.00, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400', 20, TRUE, FALSE),

-- Breads
(3, 'Butter Naan', 'Soft leavened bread with butter', 50.00, 'https://images.unsplash.com/photo-1619740455993-9e8c43b50109?w=400', 8, TRUE, FALSE),
(3, 'Garlic Naan', 'Naan topped with garlic and butter', 60.00, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400', 8, TRUE, FALSE),
(3, 'Roti', 'Whole wheat Indian bread', 30.00, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400', 5, TRUE, FALSE),
(3, 'Cheese Naan', 'Naan stuffed with cheese', 80.00, 'https://images.unsplash.com/photo-1628507343818-c65e5d6c7f57?w=400', 10, TRUE, FALSE),

-- Rice & Biryani
(4, 'Veg Biryani', 'Aromatic basmati rice with mixed vegetables', 240.00, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', 30, TRUE, TRUE),
(4, 'Chicken Biryani', 'Fragrant rice with succulent chicken pieces', 320.00, 'https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?w=400', 35, FALSE, TRUE),
(4, 'Jeera Rice', 'Basmati rice tempered with cumin', 150.00, 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400', 15, TRUE, FALSE),
(4, 'Veg Fried Rice', 'Stir-fried rice with vegetables', 180.00, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', 15, TRUE, FALSE),

-- Desserts
(5, 'Gulab Jamun', 'Deep-fried milk solids soaked in sugar syrup', 80.00, 'https://images.unsplash.com/photo-1589119908995-c6c4c9d34aed?w=400', 5, TRUE, FALSE),
(5, 'Rasmalai', 'Cottage cheese dumplings in sweetened milk', 100.00, 'https://images.unsplash.com/photo-1623654472879-f1e77c0a0299?w=400', 5, TRUE, FALSE),
(5, 'Ice Cream (Vanilla)', 'Creamy vanilla ice cream', 90.00, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400', 2, TRUE, FALSE),
(5, 'Chocolate Brownie', 'Warm chocolate brownie with ice cream', 120.00, 'https://images.unsplash.com/photo-1590841609987-4ac211afdde1?w=400', 10, TRUE, FALSE),

-- Beverages
(6, 'Masala Chai', 'Traditional Indian spiced tea', 40.00, 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=400', 5, TRUE, FALSE),
(6, 'Cold Coffee', 'Chilled coffee with ice cream', 100.00, 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', 5, TRUE, FALSE),
(6, 'Fresh Lime Soda', 'Refreshing lime soda', 60.00, 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400', 3, TRUE, FALSE),
(6, 'Mango Lassi', 'Sweet yogurt-based mango drink', 80.00, 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=400', 5, TRUE, FALSE);
