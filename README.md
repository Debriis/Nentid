# 🔷 Nexus – One ID for Everything

A full-stack DBMS web application where users register once and receive a unique **Nexus ID** used across all services (profile, payments, records).

---

## 📁 Project Structure

```
nexus/
├── backend/
│   ├── server.js          ← Express API (all routes)
│   ├── db.js              ← MySQL connection pool
│   ├── schema.sql         ← Run this to set up the database
│   ├── package.json
│   └── .env.example       ← Copy to .env and fill in your DB credentials
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx            ← Routes
        ├── index.css          ← Tailwind + custom styles
        ├── api/
        │   └── nexusApi.js    ← Axios API calls
        ├── components/
        │   ├── NexusLogo.jsx
        │   └── Navbar.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── DashboardPage.jsx
            └── PaymentPage.jsx
```

---

## 🗄️ Database Schema

### `users` table
| Column      | Type         | Description                         |
|-------------|--------------|-------------------------------------|
| nexus_id    | VARCHAR(20)  | PRIMARY KEY — e.g. NXS-AB12-CD34-EF56 |
| name        | VARCHAR(100) | Full name                           |
| email       | VARCHAR(150) | UNIQUE                              |
| phone       | VARCHAR(20)  | Phone number                        |
| password    | VARCHAR(255) | bcrypt hashed                       |
| created_at  | TIMESTAMP    | Auto-set on insert                  |

### `payments` table
| Column      | Type           | Description                    |
|-------------|----------------|--------------------------------|
| payment_id  | VARCHAR(20)    | PRIMARY KEY — e.g. PAY-A1B2C3D4 |
| nexus_id    | VARCHAR(20)    | FOREIGN KEY → users.nexus_id  |
| amount      | DECIMAL(10,2)  | Payment amount                 |
| description | VARCHAR(255)   | Payment description            |
| date        | TIMESTAMP      | Auto-set on insert             |

---

## 🚀 Setup & Run Locally

### Prerequisites
- Node.js v18+
- MySQL 8.0+
- npm

---

### Step 1 – Set up MySQL Database

Open MySQL and run the schema file:

```bash
mysql -u root -p < backend/schema.sql
```

Or copy-paste the contents of `backend/schema.sql` into MySQL Workbench / phpMyAdmin.

---

### Step 2 – Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=nexus_db
JWT_SECRET=nexus_super_secret_key_change_this
PORT=5000
```

---

### Step 3 – Install & Run Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### Step 4 – Install & Run Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

## 🔌 API Endpoints

| Method | Endpoint              | Auth? | Description              |
|--------|-----------------------|-------|--------------------------|
| POST   | `/register`           | No    | Register new user        |
| POST   | `/login`              | No    | Login, returns JWT token |
| GET    | `/user/:nexus_id`     | Yes   | Get user profile         |
| POST   | `/payment`            | Yes   | Record a payment         |
| GET    | `/payments/:nexus_id` | Yes   | Get payment history      |

Protected routes require: `Authorization: Bearer <token>` header.

---

## ✨ Features

- **Auto-generated Nexus ID** in format `NXS-XXXX-XXXX-XXXX`
- **bcrypt password hashing** (salt rounds: 12)
- **JWT authentication** (7-day expiry)
- **Protected routes** on both frontend and backend
- **Payment simulation** with history, filters, totals
- **Dark futuristic UI** with animated effects

---

## 🛠️ Tech Stack

| Layer     | Technology                    |
|-----------|-------------------------------|
| Frontend  | React 18 + Vite + Tailwind CSS |
| Backend   | Node.js + Express.js          |
| Database  | MySQL 8                       |
| Auth      | JWT + bcryptjs                |
| HTTP      | Axios                         |
