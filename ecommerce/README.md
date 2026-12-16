# Leaf & Kettle – full-stack store
Stack: React (Vite) + Tailwind, Express, PostgreSQL, Razorpay, Gmail (Nodemailer).
## Run locally
1. Create a Postgres DB, then `psql $DATABASE_URL -f backend/schema.sql`
2. Copy `.env.example` to `backend/.env` and fill it. Generate JWT_SECRET with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Gmail needs 2-Step Verification and an App Password. Use Razorpay TEST keys.
3. `cd backend && npm i && npm run dev`   |   `cd frontend && npm i && npm run dev`
4. Register with the email set as ADMIN_EMAIL to get the admin role.
## Razorpay webhook
Dashboard > Webhooks > URL `https://YOUR-API/api/webhooks/razorpay`, events `payment.captured`, `payment.failed`, `order.paid`, and put the secret in RAZORPAY_WEBHOOK_SECRET. For local testing use a tunnel such as ngrok.
## Deploy
- Backend on Render (root `backend`, start `npm start`), managed Postgres, same env vars, NODE_ENV=production, CLIENT_URL = your Vercel URL.
- Frontend on Vercel (root `frontend`), env `VITE_API_URL` = your Render URL.
## Admin API
`GET /api/admin/stats`, `POST /api/admin/products`, `PATCH /api/admin/orders/:id`, `POST /api/admin/orders/:id/refund` (admin cookie required).
