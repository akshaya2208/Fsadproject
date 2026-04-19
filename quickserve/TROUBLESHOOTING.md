# Troubleshooting Guide - Fix "Request failed with status code 500"

## The Error You're Seeing

```
ERROR
Request failed with status code 500
AxiosError: Request failed with status code 500
```

This means the frontend is trying to connect to the backend API, but the backend is either:
1. Not running
2. Has a database connection error
3. Has missing environment variables

## ✅ Solution Steps

### Step 1: Check if Backend is Running

```bash
# Open a new terminal
cd backend

# Check if server is running
# You should see a process
ps aux | grep node

# If not running, start it
npm start
```

**What you should see when backend starts correctly:**
```
===========================================
🚀 Quick Serve API Server Started
===========================================
Environment: development
Server running on: http://localhost:5000
Socket.IO enabled for real-time updates
===========================================
```

### Step 2: Test Backend Health

```bash
# In a new terminal or browser, test:
curl http://localhost:5000/api/health

# OR visit in browser:
# http://localhost:5000/api/health

# Expected response:
# {"success":true,"message":"Quick Serve API is running","timestamp":"..."}
```

### Step 3: Check Database Connection

The most common cause of 500 errors is database connection issues.

```bash
# Verify MySQL is running
sudo systemctl status mysql     # Linux
brew services list | grep mysql # Mac
# Or check Windows Services

# Test MySQL connection
mysql -u root -p
# Enter your password

# Check if database exists
SHOW DATABASES LIKE 'quick_serve';

# If database doesn't exist, create it:
source /path/to/database-schema.sql
# OR
mysql -u root -p < database-schema.sql
```

### Step 4: Verify Backend .env File

```bash
cd backend

# Check if .env file exists
ls -la | grep .env

# If not, create it:
cp .env.example .env

# Edit .env and update these values:
nano .env   # or use your preferred editor
```

**Required .env values:**
```env
PORT=5000
NODE_ENV=development

# IMPORTANT: Update these with YOUR values
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_ACTUAL_MYSQL_PASSWORD
DB_NAME=quick_serve
DB_PORT=3306

# Change this to a random string
JWT_SECRET=your_super_secret_jwt_key_change_this

JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

### Step 5: Initialize Database Properly

```bash
cd backend

# Install dependencies if not done
npm install

# Run database initialization script
npm run init-db
```

**Expected output:**
```
Connecting to MySQL server...
✓ Connected to MySQL server
Reading database schema...
✓ Generated secure password hash
Executing database schema...
✓ Database schema executed successfully
✓ Database initialized successfully!
```

### Step 6: Check Backend Logs

When you run `npm start` in the backend folder, watch for these:

**✅ GOOD - Everything working:**
```
✓ Database connected successfully
🚀 Quick Serve API Server Started
Server running on: http://localhost:5000
```

**❌ BAD - Database connection failed:**
```
✗ Database connection failed: connect ECONNREFUSED 127.0.0.1:3306
```
**Fix**: MySQL not running or wrong credentials in .env

**❌ BAD - Database doesn't exist:**
```
✗ Database connection failed: Unknown database 'quick_serve'
```
**Fix**: Run `npm run init-db` or import database-schema.sql

**❌ BAD - Access denied:**
```
✗ Database connection failed: Access denied for user 'root'@'localhost'
```
**Fix**: Wrong DB_PASSWORD in .env file

### Step 7: Restart Everything

```bash
# Stop frontend (Ctrl+C in frontend terminal)
# Stop backend (Ctrl+C in backend terminal)

# Terminal 1 - Backend
cd backend
npm start

# Wait for:
# ✓ Database connected successfully
# 🚀 Quick Serve API Server Started

# Terminal 2 - Frontend
cd frontend
npm start

# Browser should open at http://localhost:3000
```

### Step 8: Test API Endpoints

```bash
# Test health check
curl http://localhost:5000/api/health

# Test menu endpoint (should work without auth)
curl http://localhost:5000/api/menu/categories

# Expected: JSON response with menu categories and items
```

## 🔍 Detailed Error Diagnosis

### If Backend Won't Start

```bash
# Check if port 5000 is in use
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# If port is in use, either:
# 1. Kill the process
kill -9 <PID>

# 2. Or change port in backend/.env
PORT=5001

# AND in frontend/.env
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001
```

### If Database Connection Fails

```bash
# Verify MySQL credentials work
mysql -h localhost -u root -p
# Enter password from your .env file

# If can't connect, reset MySQL password
# (varies by OS - search for your specific OS method)

# Once connected, verify database exists
SHOW DATABASES;
USE quick_serve;
SHOW TABLES;

# Should see tables: customers, staff, menu_items, orders, etc.
```

### If Frontend Shows CORS Error

```bash
# Check backend .env has correct CORS_ORIGIN
cd backend
cat .env | grep CORS

# Should be:
CORS_ORIGIN=http://localhost:3000

# If different, update and restart backend
```

## 📋 Complete Startup Checklist

Before opening the app, verify:

- [ ] MySQL is running
- [ ] Database 'quick_serve' exists with all tables
- [ ] backend/.env file exists with correct DB credentials
- [ ] backend/node_modules folder exists (run `npm install` if not)
- [ ] Backend server starts without errors
- [ ] http://localhost:5000/api/health returns success
- [ ] frontend/node_modules folder exists (run `npm install` if not)
- [ ] Frontend starts and opens in browser

## 🎯 Quick Fix Commands

```bash
# Complete reset (if nothing works)

# 1. Stop all Node processes
killall node  # Mac/Linux
# Windows: End all Node.js processes in Task Manager

# 2. Reinitialize database
cd backend
mysql -u root -p < ../database-schema.sql
npm run init-db

# 3. Clean install backend
rm -rf node_modules package-lock.json
npm install

# 4. Clean install frontend
cd ../frontend
rm -rf node_modules package-lock.json
npm install

# 5. Start backend
cd ../backend
npm start

# 6. In new terminal, start frontend
cd ../frontend
npm start
```

## 📞 Still Having Issues?

### Check These Common Mistakes

1. **Wrong directory**: Make sure you're in the backend folder when running backend commands
2. **MySQL not started**: Verify with `sudo systemctl status mysql`
3. **Firewall blocking**: Temporarily disable firewall for testing
4. **Antivirus blocking**: Allow Node.js through antivirus
5. **Old Node version**: Run `node --version` (need v16+)
6. **Spaces in path**: Avoid folder paths with spaces

### Verify Installation

```bash
# Check Node.js version
node --version  # Should be v16 or higher

# Check npm version
npm --version   # Should be 8 or higher

# Check MySQL version
mysql --version  # Should be 8.0 or higher
```

## 💡 Understanding the Error

The "500" error means "Internal Server Error" on the backend. Common causes:

1. **Database not connected** (most common)
2. **Environment variables missing**
3. **Database query failed**
4. **Missing npm packages**
5. **Code error in backend**

The error happens at:
```
http://localhost:3000/static/js/bundle.js
```

This is the frontend trying to call the backend API, which is failing.

## ✅ Success Indicators

When everything works, you should see:

**Backend Terminal:**
```
✓ Database connected successfully
🚀 Quick Serve API Server Started
Server running on: http://localhost:5000
Socket.IO enabled for real-time updates
```

**Frontend Browser:**
- No red errors in console
- Login page displays correctly
- Can see food images
- Can login with phone number

**Test Flow:**
1. Login works ✓
2. Menu loads ✓
3. Can add to cart ✓
4. Can see available tables ✓
5. Can place order ✓

---

**If you've followed all steps and still have issues, the problem is likely with your MySQL installation or credentials. Double-check the DB_PASSWORD in backend/.env matches your actual MySQL root password.**
