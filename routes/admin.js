const express = require('express');
const router  = express.Router();
const db      = require('../db/database');

function requireAuth(req, res, next) {
  if (req.session && req.session.admin) return next();
  res.redirect('/admin/login');
}

router.get('/login', (req, res) => res.send(loginPage(req.query.error)));

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
    req.session.admin = true;
    res.redirect('/admin');
  } else {
    res.redirect('/admin/login?error=1');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

router.get('/', requireAuth, async (req, res) => {
  const { status = 'all', search = '', page = 1 } = req.query;
  const [stats, { orders, total, pages }] = await Promise.all([
    db.getStats(),
    db.getAllOrders({ status, search, page: parseInt(page) }),
  ]);
  res.send(dashboardPage({ stats, orders, total, pages, status, search, page: parseInt(page) }));
});

router.post('/orders/:ref/status', requireAuth, async (req, res) => {
  await db.updateOrderStatus(req.params.ref, req.body.status);
  res.redirect(req.headers.referer || '/admin');
});

module.exports = router;

/* ════════════════════════════════════════════
   HTML TEMPLATES
   ════════════════════════════════════════════ */

function shell(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — Bakery Admin</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600&family=Lato:wght@300;400;700&display=swap" rel="stylesheet">
<style>
  :root{--brown:#8B5E3C;--brown-dark:#5C3A1E;--cream:#FAF6EF;--cream-dark:#F0E8D8;--border:#E0CEBA;--text:#2E2016;--muted:#7A6352;}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Lato',sans-serif;background:#F5F0E8;color:var(--text);font-size:15px}
  a{color:inherit;text-decoration:none}
  .topbar{background:var(--brown-dark);color:var(--cream);display:flex;align-items:center;justify-content:space-between;padding:0 2rem;height:56px}
  .topbar-logo{font-family:'Playfair Display',serif;font-size:1.3rem}
  .topbar-links{display:flex;gap:1.5rem;font-size:.85rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#C9A87C}
  .topbar-links a:hover{color:#FAF6EF}
  .page{max-width:1200px;margin:0 auto;padding:2rem 1.5rem}
  .stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem;margin-bottom:2rem}
  .stat{background:#fff;border:1px solid var(--border);border-radius:10px;padding:1.25rem 1.5rem}
  .stat-label{font-size:.75rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.3rem}
  .stat-value{font-family:'Playfair Display',serif;font-size:1.9rem;color:var(--brown-dark)}
  .toolbar{display:flex;gap:.75rem;align-items:center;flex-wrap:wrap;margin-bottom:1.5rem}
  .toolbar input[type=text]{padding:.5rem .9rem;border:1.5px solid var(--border);border-radius:6px;font-family:inherit;font-size:.9rem;color:var(--text);background:#fff;width:220px}
  .toolbar input[type=text]:focus{outline:none;border-color:var(--brown)}
  .tab-pills{display:flex;gap:.4rem;flex-wrap:wrap}
  .pill{padding:.4rem 1rem;border-radius:2rem;border:1.5px solid var(--border);font-size:.82rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);cursor:pointer;background:#fff;transition:.15s}
  .pill:hover,.pill.active{background:var(--brown);color:#fff;border-color:var(--brown)}
  .orders-table{width:100%;background:#fff;border:1px solid var(--border);border-radius:10px;overflow:hidden;border-collapse:collapse}
  .orders-table th{background:var(--cream-dark);font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:.75rem 1rem;text-align:left;border-bottom:1px solid var(--border)}
  .orders-table td{padding:.85rem 1rem;border-bottom:1px solid var(--border);vertical-align:middle;font-size:.9rem}
  .orders-table tr:last-child td{border-bottom:none}
  .orders-table tr:hover td{background:#FDFAF5}
  .badge{display:inline-block;padding:.25rem .7rem;border-radius:2rem;font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
  .badge-paid{background:#D1ECE1;color:#155724}
  .badge-unpaid{background:#F8D7DA;color:#721C24}
  .status-form{display:flex;gap:.4rem;align-items:center}
  .status-form select{border:1.5px solid var(--border);border-radius:5px;padding:.3rem .6rem;font-size:.82rem;font-family:inherit;color:var(--text);background:#fff;cursor:pointer}
  .status-form select:focus{outline:none;border-color:var(--brown)}
  .status-form button{padding:.3rem .8rem;background:var(--brown);color:#fff;border:none;border-radius:5px;font-size:.8rem;font-weight:700;cursor:pointer}
  .status-form button:hover{background:var(--brown-dark)}
  .pagination{display:flex;gap:.4rem;margin-top:1.5rem;justify-content:center}
  .pagination a{padding:.4rem .85rem;border:1.5px solid var(--border);border-radius:5px;font-size:.85rem;font-weight:700;color:var(--muted);background:#fff}
  .pagination a.active,.pagination a:hover{background:var(--brown);color:#fff;border-color:var(--brown)}
  .empty{text-align:center;padding:3rem;color:var(--muted);font-style:italic}
  .items-list{font-size:.82rem;color:var(--muted);line-height:1.6}
</style>
</head>
<body>
<div class="topbar">
  <span class="topbar-logo">[Bakery Name] Admin</span>
  <div class="topbar-links">
    <a href="/">← Store</a>
    <a href="/admin">Orders</a>
    <a href="/admin/logout">Logout</a>
  </div>
</div>
${body}
</body></html>`;
}

function loginPage(error) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Admin Login</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600&family=Lato:wght@400;700&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Lato',sans-serif;background:#F5F0E8;display:flex;align-items:center;justify-content:center;min-height:100vh}
  .card{background:#FAF6EF;border:1px solid #E0CEBA;border-radius:14px;padding:2.5rem;width:340px;text-align:center}
  h1{font-family:'Playfair Display',serif;color:#5C3A1E;font-size:1.7rem;margin-bottom:.4rem}
  p.sub{font-size:.88rem;color:#7A6352;margin-bottom:1.8rem}
  label{display:block;text-align:left;font-size:.78rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8B5E3C;margin-bottom:.35rem}
  input{width:100%;padding:.65rem .9rem;border:1.5px solid #E0CEBA;border-radius:6px;font-size:.95rem;margin-bottom:1rem;font-family:inherit}
  input:focus{outline:none;border-color:#8B5E3C}
  button{width:100%;padding:.8rem;background:#8B5E3C;color:#fff;border:none;border-radius:6px;font-size:.95rem;font-weight:700;cursor:pointer}
  button:hover{background:#5C3A1E}
  .err{background:#F8D7DA;color:#721C24;padding:.6rem 1rem;border-radius:6px;font-size:.88rem;margin-bottom:1rem}
</style>
</head>
<body>
<div class="card">
  <h1>Admin Login</h1>
  <p class="sub">Bakery dashboard</p>
  ${error ? '<div class="err">Incorrect username or password.</div>' : ''}
  <form method="POST" action="/admin/login">
    <label for="u">Username</label>
    <input id="u" type="text" name="username" autocomplete="username" required>
    <label for="p">Password</label>
    <input id="p" type="password" name="password" autocomplete="current-password" required>
    <button type="submit">Sign In</button>
  </form>
</div>
</body></html>`;
}

function dashboardPage({ stats, orders, total, pages, status, search, page }) {
  const statuses = ['all','pending','confirmed','ready','completed'];

  const rows = orders.length
    ? orders.map(o => {
        const items = Array.isArray(o.items) ? o.items : JSON.parse(o.items);
        const createdAt = new Date(o.created_at).toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' });
        return `
        <tr>
          <td><strong>${o.ref}</strong><br><span style="font-size:.8rem;color:var(--muted)">${createdAt}</span></td>
          <td>${o.name}<br><span style="font-size:.8rem;color:var(--muted)">${o.email}</span></td>
          <td>${o.phone}</td>
          <td>${o.pickup_date}</td>
          <td><div class="items-list">${items.map(i=>`${i.name} ×${i.qty}`).join('<br>')}</div></td>
          <td><strong>$${parseFloat(o.subtotal).toFixed(2)}</strong></td>
          <td><span class="badge badge-${o.payment}">${o.payment}</span></td>
          <td>
            <form class="status-form" method="POST" action="/admin/orders/${o.ref}/status">
              <select name="status">
                ${['pending','confirmed','ready','completed'].map(s=>`<option value="${s}"${o.status===s?' selected':''}>${s}</option>`).join('')}
              </select>
              <button type="submit">Save</button>
            </form>
          </td>
          <td>${o.notes ? `<span title="${o.notes}" style="cursor:help;color:var(--muted)">📝</span>` : '—'}</td>
        </tr>`;
      }).join('')
    : `<tr><td colspan="9" class="empty">No orders found.</td></tr>`;

  const paginationLinks = Array.from({ length: pages }, (_, i) => i + 1)
    .map(p => `<a href="/admin?status=${status}&search=${encodeURIComponent(search)}&page=${p}" class="${p===page?'active':''}">${p}</a>`)
    .join('');

  return shell('Dashboard', `
<div class="page">
  <div class="stat-grid">
    <div class="stat"><div class="stat-label">Total Orders</div><div class="stat-value">${stats.total}</div></div>
    <div class="stat"><div class="stat-label">Pending</div><div class="stat-value">${stats.pending}</div></div>
    <div class="stat"><div class="stat-label">Confirmed</div><div class="stat-value">${stats.confirmed}</div></div>
    <div class="stat"><div class="stat-label">Revenue (paid)</div><div class="stat-value">$${stats.revenue.toFixed(2)}</div></div>
  </div>

  <div class="toolbar">
    <form method="GET" action="/admin" style="display:flex;gap:.75rem;flex-wrap:wrap;align-items:center;width:100%">
      <div class="tab-pills">
        ${statuses.map(s=>`<a class="pill${status===s?' active':''}" href="/admin?status=${s}&search=${encodeURIComponent(search)}">${s}</a>`).join('')}
      </div>
      <input type="text" name="search" value="${search}" placeholder="Search name, email, ref…">
      <input type="hidden" name="status" value="${status}">
      <button type="submit" style="padding:.5rem 1.1rem;background:var(--brown);color:#fff;border:none;border-radius:6px;font-weight:700;cursor:pointer;font-size:.9rem">Search</button>
    </form>
  </div>

  <p style="margin-bottom:.75rem;font-size:.88rem;color:var(--muted)">${total} order${total!==1?'s':''} found</p>

  <table class="orders-table">
    <thead>
      <tr>
        <th>Order</th><th>Customer</th><th>Phone</th><th>Pickup</th>
        <th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Notes</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  ${pages > 1 ? `<div class="pagination">${paginationLinks}</div>` : ''}
</div>`);
}
