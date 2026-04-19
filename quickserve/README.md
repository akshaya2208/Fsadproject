# Quick Serve - Restaurant Ordering & Management System

A complete full-stack real-time restaurant ordering platform that reduces waiting time by allowing customers to pre-order or order from their table and track order status live.

## 🚀 Features

### Customer Side (No Password Login)
- **Simple Login**: Phone number + name (no password required)
- **Interactive Menu**: Browse categorized menu with realistic food images
- **Shopping Cart**: Add/remove items, update quantities
- **Smart Table Selection**: Only available tables shown
- **Real-time Order Tracking**: Live status updates (Pending → Preparing → Ready → Delivered)
- **Special Instructions**: Add preferences for each order
- **Pre-order Feature**: Schedule orders for later

### Staff Side (Role-Based Access)

#### Admin Panel
- Create and manage Chef & Waiter accounts
- Manage menu items and categories
- View all orders and table status
- Full system oversight

#### Chef Panel
- View incoming orders
- See order details (items, table, preferences)
- Update order status (Pending → Preparing → Ready)

#### Waiter Panel
- View ready orders
- Deliver food to tables
- Mark orders as delivered
- Clear tables after delivery

### System Features
- **Table Management**: 20 fixed tables with availability tracking
- **Real-time Updates**: Socket.IO for instant status changes
- **Role-Based Access Control**: Secure authentication for different user types
- **Responsive Design**: Works on desktop, tablet, and mobile

## 📋 Tech Stack

### Frontend
- React 18.2.0
- React Router DOM 6.20.1
- Axios (API calls)
- Socket.IO Client (Real-time)
- React Hot Toast (Notifications)
- Tailwind CSS (Styling)
- Lucide React (Icons)

### Backend
- Node.js with Express 4.18.2
- MySQL 2 (Database)
- Socket.IO 4.6.2 (Real-time)
- JWT (Authentication)
- Bcrypt (Password hashing)
- Helmet (Security)
- Morgan (Logging)

### Database
- MySQL

## 📁 Project Structure

```
quick-serve/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── customerAuthController.js
│   │   ├── staffAuthController.js
│   │   ├── menuController.js
│   │   ├── tableController.js
│   │   └── orderController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   └── api.js
│   ├── scripts/
│   │   └── init-database.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── CustomerLogin.js
│   │   │   ├── CustomerMenu.js
│   │   │   ├── CustomerCheckout.js
│   │   │   └── StaffLogin.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── socket.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── .env
│   ├── package.json
│   └── tailwind.config.js
└── database-schema.sql
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd quick-serve
```

### Step 2: Database Setup

1. **Create MySQL Database**
   ```bash
   mysql -u root -p
   ```

2. **Execute the schema file**
   ```sql
   source database-schema.sql
   ```
   
   Or import via command line:
   ```bash
   mysql -u root -p < database-schema.sql
   ```

### Step 3: Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your MySQL credentials:
   ```env
   PORT=5000
   NODE_ENV=development
   
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=quick_serve
   DB_PORT=3306
   
   JWT_SECRET=your_super_secret_jwt_key_change_this
   JWT_EXPIRES_IN=7d
   
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Initialize database with hashed passwords**
   ```bash
   npm run init-db
   ```

5. **Start the backend server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

   Server will run on `http://localhost:5000`

### Step 4: Frontend Setup

1. **Navigate to frontend directory** (in a new terminal)
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment** (already created)
   The `.env` file should contain:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SOCKET_URL=http://localhost:5000
   ```

4. **Start the frontend**
   ```bash
   npm start
   ```

   Frontend will open at `http://localhost:3000`

## 🔐 Default Login Credentials

### Customer Login (No Password)
- Phone: Any 10-digit number (starting with 6-9)
- Name: Any name

### Staff Login (Password Protected)

#### Admin
- Staff ID: `admin001`
- Password: `password123`

#### Chefs
- Staff ID: `chef001` or `chef002`
- Password: `password123`

#### Waiters
- Staff ID: `waiter001` or `waiter002`
- Password: `password123`

⚠️ **Important**: Change these passwords immediately in production!

## 📡 API Endpoints

### Customer APIs
```
POST   /api/customer/login          - Customer login
GET    /api/customer/profile        - Get customer profile
GET    /api/customer/orders         - Get customer order history
```

### Staff APIs
```
POST   /api/staff/login             - Staff login
GET    /api/staff/profile           - Get staff profile
POST   /api/staff/create            - Create staff (Admin only)
GET    /api/staff/all               - Get all staff (Admin only)
PATCH  /api/staff/:id/status        - Update staff status (Admin only)
```

### Menu APIs
```
GET    /api/menu/categories         - Get menu with categories
GET    /api/menu/items/:id          - Get menu item
POST   /api/menu/items              - Create menu item (Admin only)
PUT    /api/menu/items/:id          - Update menu item (Admin only)
DELETE /api/menu/items/:id          - Delete menu item (Admin only)
```

### Table APIs
```
GET    /api/tables                  - Get all tables (Staff only)
GET    /api/tables/available        - Get available tables
GET    /api/tables/:id              - Get table details
PATCH  /api/tables/:id/status       - Update table status (Staff only)
POST   /api/tables/:id/clear        - Clear table (Waiter/Admin only)
```

### Order APIs
```
POST   /api/orders                  - Place order (Customer)
GET    /api/orders/:id              - Get order details
GET    /api/orders                  - Get all orders (with filters)
PATCH  /api/orders/:id/status       - Update order status (Staff only)
POST   /api/orders/:id/cancel       - Cancel order
GET    /api/orders/:id/history      - Get order status history
```

## 🔄 Order Workflow

1. **Customer** places order → Order status: **Pending**
2. **Chef** accepts and starts preparing → Status: **Preparing**
3. **Chef** marks food ready → Status: **Ready**
4. **Waiter** delivers to table → Status: **Delivered**
5. System automatically frees the table

## 🎨 User Interface

### Customer Interface
- Modern, clean design with orange/red gradient theme
- Easy-to-use menu browsing
- Visual food images
- Intuitive cart management
- Real-time order tracking

### Staff Interface
- Professional dark theme
- Role-specific dashboards
- Quick action buttons
- Real-time order updates

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API routes
- CORS configuration
- Helmet security headers
- SQL injection prevention
- Input validation

## 🚦 Real-Time Features

- Order status updates
- Table availability changes
- New order notifications for kitchen
- Ready order alerts for waiters
- Live dashboard updates

## 📱 Responsive Design

- Mobile-friendly layouts
- Touch-optimized buttons
- Adaptive grid systems
- Smooth animations

## 🐛 Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solution**: Make sure MySQL is running and credentials in `.env` are correct.

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Change PORT in backend `.env` file or kill the process using that port.

### CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution**: Check CORS_ORIGIN in backend `.env` matches frontend URL.

### API 500 Error
**Solution**: Check backend logs. Usually database connection or missing environment variables.

## 📈 Future Enhancements

- Payment gateway integration
- SMS/Email notifications
- Order history analytics
- Customer ratings & reviews
- Kitchen display system
- Inventory management
- Multi-restaurant support
- Mobile apps (iOS/Android)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is open-source and available under the MIT License.

## 👥 Support

For issues or questions:
- Check the troubleshooting section
- Review API documentation
- Check database schema

## 🎯 Best Practices

- Always use HTTPS in production
- Change default passwords
- Set strong JWT secret
- Enable database backups
- Monitor server logs
- Implement rate limiting
- Use environment-specific configs

---

**Built with ❤️ using React, Node.js, Express, and MySQL**
