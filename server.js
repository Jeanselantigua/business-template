require('dotenv').config();
const express        = require('express');
const session        = require('express-session');
const path           = require('path');
const { migrate }    = require('./db/database');
const apiRouter      = require('./routes/api');
const adminRouter    = require('./routes/admin');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Stripe webhook needs raw body — must come BEFORE express.json() ───
app.use('/api/webhook', express.raw({ type: 'application/json' }));

// ─── Middleware ─────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 8 * 60 * 60 * 1000,
  },
}));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Routes ─────────────────────────────────────────────────────────────
app.use('/api', apiRouter);
app.use('/admin', adminRouter);

// Order confirmed page
app.get('/order-confirmed', (req, res) => {
  const { ref, paid } = req.query;
  res.send(orderConfirmedPage(ref, paid === '1'));
});

// All other routes → SPA index
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Start after DB is ready ─────────────────────────────────────────────
migrate()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Bakery server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Database migration failed:', err);
    process.exit(1);
  });

/* ─── Order confirmed page ──────────────────── */
function orderConfirmedPage(ref, paid) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Order Confirmed</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;1,400&family=Lato:wght@400;700&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Lato',sans-serif;background:#FAF6EF;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:2rem}
  .card{background:#fff;border:1px solid #E0CEBA;border-radius:16px;padding:3rem 2.5rem;max-width:460px;width:100%;text-align:center}
  .icon{font-size:3.5rem;margin-bottom:1.2rem}
  h1{font-family:'Playfair Display',serif;color:#5C3A1E;font-size:2rem;margin-bottom:.6rem}
  .ref{display:inline-block;background:#F0E8D8;color:#8B5E3C;font-weight:700;padding:.4rem 1.1rem;border-radius:2rem;font-size:.92rem;margin-bottom:1.2rem;letter-spacing:.06em}
  p{color:#7A6352;margin-bottom:.75rem;font-size:.97rem;line-height:1.6}
  .pay-note{background:${paid?'#D1ECE1':'#FFF3CD'};color:${paid?'#155724':'#856404'};padding:.8rem 1.2rem;border-radius:8px;font-size:.9rem;font-weight:700;margin:1.2rem 0}
  a.btn{display:inline-block;margin-top:1.5rem;padding:.8rem 2rem;background:#8B5E3C;color:#fff;border-radius:6px;font-weight:700;font-size:.95rem}
  a.btn:hover{background:#5C3A1E}
</style>
</head>
<body>
<div class="card">
  <div class="icon">${paid ? '🎉' : '✅'}</div>
  <h1>Order confirmed!</h1>
  <div class="ref">${ref || ''}</div>
  <p>Thanks for your order. You'll receive a confirmation email shortly.</p>
  <div class="pay-note">${paid ? "✅ Payment received — you're all set!" : '💵 Please bring cash or card to pay on pickup.'}</div>
  <p>We'll have everything ready for you on your selected pickup date.</p>
  <a class="btn" href="/">Back to store</a>
</div>
</body></html>`;
}
