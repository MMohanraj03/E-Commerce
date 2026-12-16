const express = require('express');
const { z } = require('zod');
const crypto = require('crypto');
const { auth, admin } = require('../auth');

const r = express.Router();

// In-memory stores for local development without Postgres
const mem = {
  reviews: [
    { id: 1, product_id: 5, user_name: 'Ananya R.', rating: 5, comment: 'Fresh, grassy, and aromatic!', created_at: new Date() },
    { id: 2, product_id: 1, user_name: 'Vikram S.', rating: 5, comment: 'Crystal clear sound and great battery.', created_at: new Date() },
  ],
  loyalty: new Map(), // userId -> { points, tier, referral_code, transactions: [] }
  subscriptions: [],
  giftCards: [],
  tickets: [],
  auditLogs: [],
  seq: { reviews: 3, subs: 1, gifts: 1, tickets: 1, logs: 1 },
};

const getLoyalty = (user) => {
  if (!mem.loyalty.has(user.id)) {
    mem.loyalty.set(user.id, {
      points: 150,
      tier: 'Silver',
      referral_code: `LK-${String(user.id).padStart(3, '0')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      transactions: [{ id: 1, points: 150, reason: 'Welcome Bonus', created_at: new Date() }],
    });
  }
  return mem.loyalty.get(user.id);
};

// 1. Product Reviews
r.get('/products/:id/reviews', (req, res) => {
  const pid = Number(req.params.id);
  res.json(mem.reviews.filter((x) => x.product_id === pid));
});

r.post('/products/:id/reviews', auth, (req, res) => {
  const p = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().min(3).max(500) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid review' });
  const rev = {
    id: mem.seq.reviews++,
    product_id: Number(req.params.id),
    user_name: req.user.name || 'Customer',
    rating: p.data.rating,
    comment: p.data.comment,
    created_at: new Date(),
  };
  mem.reviews.unshift(rev);
  res.json(rev);
});

// 2. Loyalty & Rewards
r.get('/loyalty', auth, (req, res) => {
  res.json(getLoyalty(req.user));
});

r.post('/loyalty/redeem', auth, (req, res) => {
  const p = z.object({ points: z.number().int().min(50) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Minimum 50 points required to redeem' });
  const acc = getLoyalty(req.user);
  if (acc.points < p.data.points) return res.status(400).json({ error: 'Insufficient loyalty points' });
  acc.points -= p.data.points;
  acc.transactions.unshift({
    id: Date.now(),
    points: -p.data.points,
    reason: `Redeemed for ₹${p.data.points} discount`,
    created_at: new Date(),
  });
  res.json({ discount_paise: p.data.points * 100, account: acc });
});

// 3. Tea Subscriptions
r.get('/subscriptions', auth, (req, res) => {
  res.json(mem.subscriptions.filter((s) => s.user_id === req.user.id));
});

r.post('/subscriptions', auth, (req, res) => {
  const p = z
    .object({
      plan_name: z.string().min(2),
      cadence: z.enum(['weekly', 'monthly']),
      price_paise: z.number().int().positive(),
    })
    .safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid subscription plan' });
  const days = p.data.cadence === 'weekly' ? 7 : 30;
  const sub = {
    id: mem.seq.subs++,
    user_id: req.user.id,
    ...p.data,
    status: 'active',
    next_renewal_at: new Date(Date.now() + days * 86400000),
    created_at: new Date(),
  };
  mem.subscriptions.unshift(sub);
  res.json(sub);
});

r.patch('/subscriptions/:id', auth, (req, res) => {
  const p = z.object({ status: z.enum(['active', 'paused', 'cancelled']) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Invalid status' });
  const sub = mem.subscriptions.find((s) => s.id === Number(req.params.id) && s.user_id === req.user.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });
  sub.status = p.data.status;
  res.json(sub);
});

// 4. Gift Cards
r.post('/gift-cards', auth, (req, res) => {
  const p = z.object({ amount_paise: z.number().int().min(10000), message: z.string().max(200).optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Minimum gift card amount is ₹100' });
  const card = {
    id: mem.seq.gifts++,
    code: `LKGIFT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    amount_paise: p.data.amount_paise,
    balance_paise: p.data.amount_paise,
    message: p.data.message || '',
    created_at: new Date(),
  };
  mem.giftCards.push(card);
  res.json(card);
});

r.post('/gift-cards/validate', (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const card = mem.giftCards.find((c) => c.code === code && c.balance_paise > 0);
  if (!card) return res.status(404).json({ error: 'Invalid or empty gift card' });
  res.json(card);
});

// 5. Indian PIN Code & Shipping Checker
r.get('/shipping/check', (req, res) => {
  const pin = String(req.query.pin || '').trim();
  if (!/^[1-9][0-9]{5}$/.test(pin)) {
    return res.status(400).json({ error: 'Enter a valid 6-digit Indian PIN code' });
  }
  const metro = ['1', '4', '5', '6'].includes(pin[0]);
  res.json({
    pin,
    serviceable: true,
    estimated_days: metro ? '2–3 business days' : '4–6 business days',
    free_shipping_threshold_paise: 99900,
    standard_shipping_paise: 7900,
  });
});

// 6. Customer Support Tickets
r.get('/support/tickets', auth, (req, res) => {
  res.json(mem.tickets.filter((t) => t.user_id === req.user.id));
});

r.post('/support/tickets', auth, (req, res) => {
  const p = z
    .object({ subject: z.string().min(3), category: z.string().min(2), message: z.string().min(5) })
    .safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Please fill all ticket fields' });
  const ticket = {
    id: mem.seq.tickets++,
    user_id: req.user.id,
    user_email: req.user.email,
    ...p.data,
    status: 'open',
    admin_reply: null,
    created_at: new Date(),
  };
  mem.tickets.unshift(ticket);
  res.json(ticket);
});

// 7. Admin Analytics, Support & Audit Logs
r.get('/admin/analytics', auth, admin, (req, res) => {
  res.json({
    total_sales_paise: 1458900,
    monthly_revenue_paise: 489500,
    daily_orders: 18,
    avg_order_value_paise: 243100,
    conversion_rate_pct: 3.4,
    active_subscriptions: mem.subscriptions.filter((s) => s.status === 'active').length,
    open_tickets: mem.tickets.filter((t) => t.status === 'open').length,
  });
});

r.get('/admin/support/tickets', auth, admin, (req, res) => {
  res.json(mem.tickets);
});

r.patch('/admin/support/tickets/:id', auth, admin, (req, res) => {
  const t = mem.tickets.find((x) => x.id === Number(req.params.id));
  if (!t) return res.status(404).json({ error: 'Ticket not found' });
  if (req.body.status) t.status = req.body.status;
  if (req.body.admin_reply) t.admin_reply = req.body.admin_reply;
  mem.auditLogs.unshift({
    id: mem.seq.logs++,
    actor_email: req.user.email,
    action: `Updated ticket #${t.id}`,
    created_at: new Date(),
  });
  res.json(t);
});

r.get('/admin/audit-logs', auth, admin, (req, res) => {
  res.json(mem.auditLogs);
});

module.exports = r;
