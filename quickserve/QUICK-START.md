# Quick Start Guide - Quick Serve Restaurant System

## 🚀 Get Started in 5 Minutes

### Prerequisites Checklist
- ✅ Node.js installed (v16+)
- ✅ MySQL installed (v8.0+)
- ✅ MySQL running on port 3306

### Step-by-Step Setup

#### 1️⃣ Database Setup (2 minutes)

```bash
# Login to MySQL
mysql -u root -p

# Execute the schema (inside MySQL)
source /path/to/database-schema.sql

# OR from command line
mysql -u root -p < database-schema.sql

# Verify database created
mysql -u root -p -e "SHOW DATABASES LIKE 'quick_serve';"
```

#### 2️⃣ Backend Setup (1 minute)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Copy and edit environment file
cp .env.example .env

# Edit .env file - UPDATE THESE:
# DB_PASSWORD=your_mysql_password
# JWT_SECRET=change_this_to_random_string

# Initialize database with hashed passwords
npm run init-db

# Start backend server
npm start

# You should see:
# ✓ Database connected successfully
# 🚀 Quick Serve API Server Started
# Server running on: http://localhost:5000
```

#### 3️⃣ Frontend Setup (1 minute)

```bash
# Open NEW terminal
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start frontend (environment already configured)
npm start

# Browser opens at http://localhost:3000
```

### ✅ Verify Installation

1. **Backend Check**: Visit http://localhost:5000/api/health
   - Should see: `{"success":true,"message":"Quick Serve API is running"}`

2. **Frontend Check**: Visit http://localhost:3000
   - Should see Customer Login page

3. **Test Login**: 
   - Phone: 9876543210
   - Name: Test User
   - Click "Continue to Menu"

### 🎯 Test the Full Flow

#### Customer Flow
1. Login with phone + name
2. Browse menu
3. Add items to cart
4. Click "Proceed to Checkout"
5. Select available table
6. Add special instructions (optional)
7. Click "Place Order"
8. View order status

#### Staff Flow
1. Go to http://localhost:3000/staff/login
2. Login as:
   - **Chef**: chef001 / password123
   - **Waiter**: waiter001 / password123
   - **Admin**: admin001 / password123

### 🐛 Common Issues

**Issue**: Database connection failed
```bash
# Solution: Check MySQL is running
sudo systemctl status mysql  # Linux
brew services list | grep mysql  # Mac

# Verify credentials in backend/.env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_actual_password
DB_NAME=quick_serve
```

**Issue**: Port 5000 already in use
```bash
# Solution: Change port in backend/.env
PORT=5001

# Also update frontend/.env
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001
```

**Issue**: Frontend shows "Loading..." forever
```bash
# Solution: Check backend is running
curl http://localhost:5000/api/health

# If not responding, check backend logs
cd backend
npm start
```

**Issue**: Cannot login as customer
```bash
# Solution: Phone must be 10 digits starting with 6-9
# Valid: 9876543210, 8765432109, 7654321098, 6543210987
# Invalid: 1234567890, 5432109876
```

### 📋 Default Test Data

The database comes pre-loaded with:
- **20 Tables** (Table 1-20)
- **5 Staff Members** (1 admin, 2 chefs, 2 waiters)
- **6 Menu Categories**
- **24 Menu Items** with realistic Indian food images
- All tables are initially AVAILABLE

### 🎨 What You'll See

**Customer Side**:
- Orange/red gradient theme
- Clean, modern interface
- Visual food images
- Real-time cart updates

**Staff Side**:
- Professional dark theme
- Role-based dashboards
- Quick action buttons

### 📱 Mobile Testing

1. Find your computer's IP address:
```bash
# Mac/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

2. Update frontend/.env:
```env
REACT_APP_API_URL=http://YOUR_IP:5000/api
REACT_APP_SOCKET_URL=http://YOUR_IP:5000
```

3. Update backend/.env:
```env
CORS_ORIGIN=http://YOUR_IP:3000
```

4. Access from phone: `http://YOUR_IP:3000`

### 🔐 Security Reminder

Before deploying to production:
1. Change all default passwords
2. Update JWT_SECRET to a strong random string
3. Enable HTTPS
4. Set NODE_ENV=production
5. Configure proper database permissions

### 📚 Next Steps

- Read full README.md for detailed documentation
- Check API-DOCUMENTATION.md for API endpoints
- Customize menu items for your restaurant
- Add more staff members via Admin panel
- Test real-time updates with multiple browsers

### 💡 Pro Tips

1. **Test Real-time**: Open two browsers - one as customer, one as chef
2. **Mobile First**: Test on actual mobile devices for best UX
3. **Clean Data**: Use admin panel to manage menu items
4. **Monitor Logs**: Keep terminal windows visible to see real-time activity
5. **Quick Reset**: Run `npm run init-db` to reset database to default state

---

**Need Help?** Check the troubleshooting section in README.md

**Everything Working?** You're ready to customize and deploy! 🎉
