# 🛠️ Service Organizer System

A full-stack web application built with the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) that allows customers to book services online and enables administrators to manage services, customers, bookings, and billing from a single dashboard.

---

## 🌐 Live Demo

> 🔗 **Frontend:** (https://serviceorganzier.netlify.app/login)
> 
> 🔗 **Backend CODE:** (https://github.com/Guhan-M/service_organzier_backend)

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | Admin@123 |
| Customer | customer@demo.com | Customer@123 |

---

## 📋 Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Database Design](#database-design)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## 📌 About the Project

The **Service Organizer System** is a complete service booking and management platform. It solves the common problem of unorganized, manual service booking by giving customers a simple online platform to browse and book services, while giving administrators full control over service listings, customer records, bookings, and billing — all from one place.

This project was developed as a final-year academic project using the MERN stack to demonstrate full-stack web development capabilities.

---

## ✨ Features

### 👤 Customer Side
- Register and log in securely
- Browse all available services
- Book a service with preferred date and time
- Track booking status in real time
- View generated bills after service completion

### 🔧 Admin Side
- Secure admin dashboard
- Add, update, and delete services
- View and manage all customer records
- Handle and update booking statuses
- Auto-generated billing after service completion
- View service usage, booking, and revenue reports

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcrypt |
| API Communication | REST API, Axios |
| State Management | React Context API |
| Deployment (Frontend) | Vercel |
| Deployment (Backend) | Render |
| Database Hosting | MongoDB Atlas |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENT SIDE                        │
│                      React.js App                       │
│   ┌──────────┐  ┌──────────┐  ┌───────────────────┐   │
│   │  Customer │  │  Admin   │  │  Auth (JWT Token)  │   │
│   │   Pages  │  │ Dashboard│  │   Context API      │   │
│   └────┬─────┘  └────┬─────┘  └─────────┬─────────┘   │
│        └─────────────┴──────────────────┘              │
│                   Axios (REST API Calls)                │
└────────────────────────────┬────────────────────────────┘
                             │ HTTP Requests
┌────────────────────────────▼────────────────────────────┐
│                      SERVER SIDE                        │
│                 Node.js + Express.js                    │
│   ┌───────────┐  ┌───────────┐  ┌──────────────────┐  │
│   │  Routes   │  │Middleware │  │   Controllers     │  │
│   │ /auth     │  │ JWT Auth  │  │  Business Logic   │  │
│   │ /services │  │ Error     │  │                  │  │
│   │ /bookings │  │ Handler   │  │                  │  │
│   │ /billing  │  └───────────┘  └──────────────────┘  │
│   │ /reports  │                                        │
│   └─────┬─────┘                                        │
│         │ Mongoose ODM                                  │
└─────────┼───────────────────────────────────────────────┘
          │
┌─────────▼───────────────────────────────────────────────┐
│                       DATABASE                          │
│                    MongoDB Atlas                        │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐  │
│  │  Users  │ │ Services │ │ Bookings │ │  Billing  │  │
│  └─────────┘ └──────────┘ └──────────┘ └───────────┘  │
│                    ┌─────────────┐                      │
│                    │  Customers  │                      │
│                    └─────────────┘                      │
└─────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Design

### Collections

#### Users
```json
{
  "_id": "ObjectId",
  "name": "String",
  "email": "String (unique)",
  "password": "String (hashed)",
  "role": "String (customer | admin)",
  "createdAt": "Date"
}
```

#### Services
```json
{
  "_id": "ObjectId",
  "name": "String",
  "description": "String",
  "price": "Number",
  "isActive": "Boolean",
  "createdAt": "Date"
}
```

#### Customers
```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (ref: Users)",
  "phone": "String",
  "address": "String",
  "createdAt": "Date"
}
```

#### Bookings
```json
{
  "_id": "ObjectId",
  "customerId": "ObjectId (ref: Customers)",
  "serviceId": "ObjectId (ref: Services)",
  "preferredDate": "Date",
  "preferredTime": "String",
  "notes": "String",
  "status": "String (pending | confirmed | in-progress | completed | cancelled)",
  "createdAt": "Date"
}
```

#### Billing
```json
{
  "_id": "ObjectId",
  "bookingId": "ObjectId (ref: Bookings)",
  "amount": "Number",
  "tax": "Number",
  "totalAmount": "Number",
  "generatedAt": "Date"
}
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine:

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [MongoDB](https://www.mongodb.com/) (local) or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
- [Git](https://git-scm.com/)

---

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/your-username/service-organizer-system.git
cd service-organizer-system
```

#### 2. Backend Setup

```bash
# Navigate to the backend folder
cd backend

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
# Then fill in your values in .env (see Environment Variables section)

# Start the backend server
npm run dev
```

The backend will run at `http://localhost:5000`

#### 3. Frontend Setup

```bash
# Open a new terminal and navigate to the frontend folder
cd frontend

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api

# Start the frontend
npm run dev
```

The frontend will run at `http://localhost:5173`

---

## 🔐 Environment Variables

### Backend `.env`

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/service-organizer

# JWT
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Auth Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register a new customer | No |
| POST | `/auth/login` | Login (admin or customer) | No |
| GET | `/auth/me` | Get current logged-in user | Yes |

### Service Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/services` | Get all active services | No |
| POST | `/services` | Add a new service | Admin |
| PUT | `/services/:id` | Update a service | Admin |
| DELETE | `/services/:id` | Delete a service | Admin |

### Booking Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/bookings` | Create a new booking | Customer |
| GET | `/bookings/my` | Get current customer's bookings | Customer |
| GET | `/bookings` | Get all bookings | Admin |
| PUT | `/bookings/:id/status` | Update booking status | Admin |

### Customer Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/customers` | Get all customers | Admin |
| GET | `/customers/:id` | Get single customer details | Admin |

### Billing Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/billing/my` | Get current customer's bills | Customer |
| GET | `/billing` | Get all billing records | Admin |
| GET | `/billing/:bookingId` | Get bill for a specific booking | Admin |

### Report Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/reports/services` | Service usage report | Admin |
| GET | `/reports/bookings` | Booking summary report | Admin |
| GET | `/reports/revenue` | Revenue report | Admin |

---

## 🖼️ Screenshots

> Add your screenshots to a `/screenshots` folder and update the paths below.

| Page | Preview |
|------|---------|
| Home / Landing | ![Home](screenshots/home.png) |
| Customer Login | ![Login](screenshots/login.png) |
| Services Page | ![Services](screenshots/services.png) |
| Booking Form | ![Booking](screenshots/booking.png) |
| Customer Dashboard | ![Customer Dashboard](screenshots/customer-dashboard.png) |
| Admin Dashboard | ![Admin Dashboard](screenshots/admin-dashboard.png) |
| Billing View | ![Billing](screenshots/billing.png) |
| Reports | ![Reports](screenshots/reports.png) |

---

## 📁 Project Structure

```
service-organizer-system/
│
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── serviceController.js
│   │   ├── bookingController.js
│   │   ├── customerController.js
│   │   ├── billingController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification
│   │   ├── adminMiddleware.js      # Admin role check
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Service.js
│   │   ├── Customer.js
│   │   ├── Booking.js
│   │   └── Billing.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── customerRoutes.js
│   │   ├── billingRoutes.js
│   │   └── reportRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js            # Axios instance with base URL
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ServiceCard.jsx
│   │   │   ├── BookingForm.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # JWT auth state
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Services.jsx
│   │   │   ├── BookingPage.jsx
│   │   │   ├── CustomerDashboard.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── ManageServices.jsx
│   │   │       ├── ManageBookings.jsx
│   │   │       ├── ManageCustomers.jsx
│   │   │       └── Reports.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
│
├── screenshots/
├── README.md
└── .gitignore
```

---

## 🤝 Contributing

Contributions are welcome. If you find a bug or want to suggest a feature, feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "Add: your feature description"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Guhan**  
MCA Graduate | Full-Stack Developer  
📍 Chennai, Tamil Nadu  

---

> ⭐ If you found this project helpful, please consider giving it a star on GitHub!
