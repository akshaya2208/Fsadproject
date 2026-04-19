# Quick Serve API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Success message",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (dev mode only)"
}
```

---

## Customer Endpoints

### 1. Customer Login
**POST** `/customer/login`

**Body:**
```json
{
  "phoneNumber": "9876543210",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "customer": {
      "id": 1,
      "phoneNumber": "9876543210",
      "name": "John Doe"
    }
  }
}
```

### 2. Get Customer Profile
**GET** `/customer/profile`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "customer": {
      "id": 1,
      "phone_number": "9876543210",
      "name": "John Doe",
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

### 3. Get Customer Orders
**GET** `/customer/orders`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": 1,
        "order_number": "ORD-ABC123",
        "status": "delivered",
        "total_amount": 850.00,
        "table_number": 5,
        "item_count": 4,
        "created_at": "2024-01-15T12:00:00.000Z"
      }
    ]
  }
}
```

---

## Staff Endpoints

### 1. Staff Login
**POST** `/staff/login`

**Body:**
```json
{
  "staffId": "admin001",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "staff": {
      "id": 1,
      "staffId": "admin001",
      "name": "Admin User",
      "role": "admin"
    }
  }
}
```

### 2. Create Staff (Admin Only)
**POST** `/staff/create`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "staffId": "chef003",
  "password": "securepassword",
  "name": "New Chef",
  "role": "chef"
}
```

### 3. Get All Staff (Admin Only)
**GET** `/staff/all`

**Headers:** `Authorization: Bearer <token>`

---

## Menu Endpoints

### 1. Get Menu with Categories
**GET** `/menu/categories`

**No authentication required**

**Response:**
```json
{
  "success": true,
  "data": {
    "menu": [
      {
        "id": 1,
        "name": "Starters",
        "display_order": 1,
        "items": [
          {
            "id": 1,
            "name": "Paneer Tikka",
            "description": "Marinated cottage cheese",
            "price": 180.00,
            "image_url": "https://...",
            "is_vegetarian": true,
            "is_spicy": true,
            "preparation_time": 15
          }
        ]
      }
    ]
  }
}
```

### 2. Create Menu Item (Admin Only)
**POST** `/menu/items`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "categoryId": 1,
  "name": "New Dish",
  "description": "Description",
  "price": 250.00,
  "imageUrl": "https://...",
  "preparationTime": 20,
  "isVegetarian": true,
  "isSpicy": false
}
```

---

## Table Endpoints

### 1. Get Available Tables
**GET** `/tables/available`

**No authentication required**

**Response:**
```json
{
  "success": true,
  "data": {
    "tables": [
      {
        "id": 1,
        "table_number": 1,
        "capacity": 2,
        "status": "available"
      }
    ]
  }
}
```

### 2. Get All Tables (Staff Only)
**GET** `/tables`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "tables": [
      {
        "id": 1,
        "table_number": 1,
        "status": "occupied",
        "current_order_id": 5,
        "order_number": "ORD-XYZ789",
        "customer_name": "John Doe"
      }
    ]
  }
}
```

### 3. Clear Table (Waiter/Admin Only)
**POST** `/tables/:id/clear`

**Headers:** `Authorization: Bearer <token>`

---

## Order Endpoints

### 1. Place Order (Customer)
**POST** `/orders`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "tableId": 5,
  "items": [
    {
      "menuItemId": 1,
      "quantity": 2
    },
    {
      "menuItemId": 3,
      "quantity": 1
    }
  ],
  "specialInstructions": "Less spicy please",
  "scheduledTime": null
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "orderId": 15,
    "orderNumber": "ORD-ABC123XYZ"
  }
}
```

### 2. Get Order Details
**GET** `/orders/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "order": {
      "id": 15,
      "order_number": "ORD-ABC123XYZ",
      "status": "preparing",
      "total_amount": 850.00,
      "special_instructions": "Less spicy",
      "table_number": 5,
      "customer_name": "John Doe",
      "estimated_preparation_time": 25,
      "items": [
        {
          "id": 1,
          "item_name": "Paneer Tikka",
          "quantity": 2,
          "unit_price": 180.00,
          "subtotal": 360.00
        }
      ]
    }
  }
}
```

### 3. Get All Orders (Staff Only)
**GET** `/orders?status=pending&role=chef`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by order status
- `role` (optional): Filter for specific role (chef/waiter)

### 4. Update Order Status (Staff Only)
**PATCH** `/orders/:id/status`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "status": "preparing"
}
```

**Valid Status Transitions:**
- `pending` → `preparing` (Chef)
- `preparing` → `ready` (Chef)
- `ready` → `delivered` (Waiter)

### 5. Cancel Order
**POST** `/orders/:id/cancel`

**Headers:** `Authorization: Bearer <token>`

---

## WebSocket Events (Socket.IO)

### Client → Server

#### Join Room
```javascript
socket.emit('join', {
  role: 'customer', // or 'chef', 'waiter', 'admin'
  userId: 123
});
```

### Server → Client

#### New Order (Chef/Admin)
```javascript
socket.on('new-order', (data) => {
  // data contains order details
});
```

#### Order Status Update (Customer)
```javascript
socket.on('order-status-update', (data) => {
  // data contains updated order status
});
```

#### Table Status Update (All Staff)
```javascript
socket.on('table-status-update', (data) => {
  // data contains table status change
});
```

#### Order Ready (Waiter)
```javascript
socket.on('order-ready', (data) => {
  // data contains ready order details
});
```

---

## Error Codes

- `400` - Bad Request (validation error)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `409` - Conflict (e.g., duplicate staff ID)
- `500` - Internal Server Error

## Rate Limiting

Currently no rate limiting implemented. Consider adding in production.

## Notes

- All timestamps are in ISO 8601 format
- Prices are in INR (₹)
- Phone numbers must be 10 digits starting with 6-9
- JWT tokens expire after 7 days (configurable)
- All decimal values use 2 decimal places
