# Leaf & Kettle — E-Commerce Store

A full-stack e-commerce website built with **React (Vite + Tailwind CSS)** on the frontend and **Node.js (Express + PostgreSQL)** on the backend.

---

## Project Structure (Where Everything Lives)

```text
ecommerce/
├── backend/
│   ├── app.js               # Main Express server, security, and route setup
│   ├── auth.js              # Login, signup, JWT cookies, and admin/customer roles
│   ├── shop.js              # Products, categories, orders, Razorpay, and admin APIs
│   ├── modules/advanced.js  # Reviews, loyalty points, subscriptions, gift cards, support
│   ├── db.js                # PostgreSQL connection (with automatic in-memory fallback)
│   ├── mail.js              # Gmail SMTP email templates (Nodemailer)
│   └── schema.sql           # Database tables
├── frontend/
│   ├── index.html           # Page title, SEO meta tags, and favicon
│   └── src/
│       ├── main.jsx         # React entry point
│       ├── index.css        # Tailwind CSS theme colors & animations
│       ├── api.js           # Axios client & INR (₹) price formatter
│       ├── App.jsx          # Storefront, Cart, Checkout, Orders, Profile, Admin Portal
│       └── pages/Modules.jsx# Rewards, Subscriptions, Gift Cards, and Help Center pages
├── vercel.json              # Vercel multi-service deployment config
└── .env.example             # Example environment variables
```

---

## Run Locally

1. **Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open **http://localhost:5173/** in your browser.
4. Register with the email set in `ADMIN_EMAIL` (`ogprimegod@gmail.com`) to access the **Admin Portal** (`/admin`).
