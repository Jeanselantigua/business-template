const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// ─── Run migrations on startup ────────────────
async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id          SERIAL PRIMARY KEY,
      ref         TEXT    NOT NULL UNIQUE,
      name        TEXT    NOT NULL,
      email       TEXT    NOT NULL,
      phone       TEXT    NOT NULL,
      pickup_date TEXT    NOT NULL,
      notes       TEXT,
      items       JSONB   NOT NULL,
      subtotal    NUMERIC(10,2) NOT NULL,
      status      TEXT    NOT NULL DEFAULT 'pending',
      payment     TEXT    NOT NULL DEFAULT 'unpaid',
      stripe_id   TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  console.log('Database ready.');
}

// ─── Helpers ──────────────────────────────────

async function createOrder(data) {
  const ref = 'ORD-' + Date.now().toString(36).toUpperCase();
  await pool.query(
    `INSERT INTO orders (ref, name, email, phone, pickup_date, notes, items, subtotal, payment)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [ref, data.name, data.email, data.phone, data.pickup_date,
     data.notes || '', JSON.stringify(data.items), data.subtotal, data.payment]
  );
  return ref;
}

async function getOrderByRef(ref) {
  const { rows } = await pool.query('SELECT * FROM orders WHERE ref = $1', [ref]);
  return rows[0] || null;
}

async function getOrderByStripeId(stripeId) {
  const { rows } = await pool.query('SELECT * FROM orders WHERE stripe_id = $1', [stripeId]);
  return rows[0] || null;
}

async function updateOrderStripeId(ref, stripeId) {
  await pool.query('UPDATE orders SET stripe_id = $1 WHERE ref = $2', [stripeId, ref]);
}

async function markOrderPaid(stripeId) {
  await pool.query(
    "UPDATE orders SET payment = 'paid', status = 'confirmed' WHERE stripe_id = $1",
    [stripeId]
  );
}

async function getAllOrders({ status, search, page = 1, limit = 20 } = {}) {
  const conditions = [];
  const params = [];
  let i = 1;

  if (status && status !== 'all') {
    conditions.push(`status = $${i++}`);
    params.push(status);
  }
  if (search) {
    conditions.push(`(name ILIKE $${i} OR email ILIKE $${i} OR ref ILIKE $${i})`);
    params.push(`%${search}%`);
    i++;
  }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  const countRes = await pool.query(`SELECT COUNT(*) FROM orders ${where}`, params);
  const total = parseInt(countRes.rows[0].count);

  const dataParams = [...params, limit, (page - 1) * limit];
  const { rows } = await pool.query(
    `SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT $${i} OFFSET $${i + 1}`,
    dataParams
  );

  return { orders: rows, total, pages: Math.ceil(total / limit) };
}

async function updateOrderStatus(ref, status) {
  await pool.query('UPDATE orders SET status = $1 WHERE ref = $2', [status, ref]);
}

async function getStats() {
  const { rows } = await pool.query(`
    SELECT
      COUNT(*)                                          AS total,
      COUNT(*) FILTER (WHERE status = 'pending')        AS pending,
      COUNT(*) FILTER (WHERE status = 'confirmed')      AS confirmed,
      COALESCE(SUM(subtotal) FILTER (WHERE payment = 'paid'), 0) AS revenue
    FROM orders
  `);
  const r = rows[0];
  return {
    total:     parseInt(r.total),
    pending:   parseInt(r.pending),
    confirmed: parseInt(r.confirmed),
    revenue:   parseFloat(r.revenue),
  };
}

module.exports = {
  migrate,
  createOrder, getOrderByRef, getOrderByStripeId,
  updateOrderStripeId, markOrderPaid,
  getAllOrders, updateOrderStatus, getStats,
};
