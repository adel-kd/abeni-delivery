# 🚀 Abeni Delivery - Hawassa University

A comprehensive delivery platform built for Hawassa University, connecting students, campus shop owners, and delivery drivers in a seamless digital ecosystem.

## 🏛️ Overview

Abeni Delivery digitizes the manual delivery service within the campus (main, techno, wondo) using the MERN stack (MongoDB, Express, React, Node.js). The platform aims to help students get any product (food, clothing, electronics, etc.) delivered to their dorm or cafeteria.

## 🎯 Core Features

### For Students (Customers)
- Browse and search items from campus shops
- Add items to cart and place orders
- Track delivery status in real-time
- Earn reward points (1 point per 10 ETB)
- Save favorite items for quick reordering

### For Shop Owners (Admin)
- Manage shop information and locations
- Add, edit, and manage items
- View analytics and order statistics
- Manage delivery drivers
- Track revenue and performance

### For Delivery Drivers
- View available orders
- Accept and complete deliveries
- Track earnings and performance
- Manage delivery status

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **JWT Authentication**
- **Bcrypt** for password hashing
- **Haversine formula** for distance calculations

### Frontend
- **React** + **Vite**
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **React Hot Toast** for notifications
- **Recharts** for analytics

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb+srv://abenidb:naelabenidbpass@cluster0.6r2khjk.mongodb.net/?appName=Cluster0

# JWT Configuration
JWT_SECRET=abeni-delivery-super-secret-key


```

4. Start the backend server:
```bash
npm run dev
```

The backend will be running on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be running on `http://localhost:3000`

## 🗄️ Database Models

### User Model
- Customer, Driver, and Admin roles
- Location tracking for delivery
- Points system for customers
- Vehicle information for drivers

### Shop Model
- Shop information and location
- Shop type (restaurant, clothing, electronics)
- Active status and ratings

### Item Model
- Product information
- Price, weight, and stock
- Category and availability
- Shop association

### Order Model
- Order details and items
- Delivery fee calculation
- Driver and company revenue sharing
- Status tracking and timestamps

## 💰 Pricing & Revenue Model

### Delivery Fee Calculation
- **Food**: 5 ETB base + 2 ETB/km + 0.5 ETB/kg
- **Clothing**: 8 ETB base + 3 ETB/km + 0.8 ETB/kg
- **Electronics**: 12 ETB base + 4 ETB/km + 1.0 ETB/kg

### Revenue Sharing
- **Driver**: 40% of delivery fee
- **Company**: 60% of delivery fee
- **Customer**: 1 point per 10 ETB spent

## 🚀 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new customer
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Shops
- `GET /api/shops` - Get all shops
- `GET /api/shops/:id` - Get shop by ID
- `POST /api/shops` - Create shop (Admin)
- `PUT /api/shops/:id` - Update shop (Admin)
- `DELETE /api/shops/:id` - Delete shop (Admin)

### Items
- `GET /api/items` - Get all items
- `GET /api/items/search` - Search items
- `GET /api/items/:id` - Get item by ID
- `POST /api/items` - Create item (Admin)
- `PUT /api/items/:id` - Update item (Admin)
- `DELETE /api/items/:id` - Delete item (Admin)

### Orders
- `POST /api/orders/calculate-delivery-fee` - Calculate delivery fee
- `POST /api/orders` - Create order (Customer)
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders` - Get all orders (Admin)
- `PUT /api/orders/:id/status` - Update order status

### Drivers
- `GET /api/drivers` - Get all drivers (Admin)
- `POST /api/drivers` - Create driver (Admin)
- `GET /api/drivers/available-orders` - Get available orders (Driver)
- `POST /api/drivers/:id/accept` - Accept order (Driver)

## 📱 Mobile Responsiveness

The application is fully responsive and optimized for mobile devices, ensuring a seamless experience across all screen sizes.

## 🔮 Future Enhancements

- Google Maps integration for real-time location tracking
- Telebirr/CBE Birr payment integration
- Push notifications for order updates
- React Native mobile app
- Real-time chat between customers and drivers
- Advanced analytics and reporting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Team

Developed for Hawassa University students and campus community.

---

**Abeni Delivery** - Making campus life more convenient, one delivery at a time! 🎓📦
# abeni-delivery
