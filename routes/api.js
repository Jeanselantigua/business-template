const express  = require('express');
const router   = express.Router();
const stripe   = require('stripe')(process.env.STRIPE_SECRET_KEY);
const db       = require('../db/database');
const { sendOwnerNotification, sendCustomerConfirmation } = require('../db/mailer');
const PRODUCTS = require('../public/js/products-data');

// ─── POST /api/checkout ──────────────────────────────────────────────────
router.post('/checkout', async (req, res) => {
  try {
    const { name, email, phone, pickup_date, notes, items, payMethod } = req.body;

    if (!items || !items.length) return res.status(400).json({ error: 'Cart is empty' });

    // Validate & reprice server-side
    const validated = items.map(item => {
      const product = PRODUCTS.find(p => p.id === item.id);
      if (!product) throw new Error(`Unknown product: ${item.id}`);
      const qty = Math.max(1, parseInt(item.qty) || 1);
      return { id: product.id, name: product.name, price: product.price, emoji: product.emoji, qty };
    });

    const subtotal = validated.reduce((s, i) => s + i.price * i.qty, 0);

    const ref = await db.createOrder({
      name, email, phone, pickup_date,
      notes: notes || '',
      items: validated,
      subtotal,
      payment: 'unpaid',
    });

    const order = await db.getOrderByRef(ref);

    if (payMethod === 'pickup') {
      await sendOwnerNotification(order);
      await sendCustomerConfirmation(order);
      return res.json({ success: true, ref, redirect: `/order-confirmed?ref=${ref}` });
    }

    // Stripe Checkout
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: email,
      line_items: validated.map(i => ({
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(i.price * 100),
          product_data: { name: i.name },
        },
        quantity: i.qty,
      })),
      metadata: { ref },
      success_url: `${process.env.BASE_URL}/order-confirmed?ref=${ref}&paid=1`,
      cancel_url:  `${process.env.BASE_URL}/?canceled=1`,
    });

    await db.updateOrderStripeId(ref, session.id);
    res.json({ success: true, ref, stripeUrl: session.url });

  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ error: err.message || 'Checkout failed' });
  }
});

// ─── POST /api/webhook ───────────────────────────────────────────────────
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    await db.markOrderPaid(session.id);
    const order = await db.getOrderByStripeId(session.id);
    if (order) {
      await sendOwnerNotification(order);
      await sendCustomerConfirmation(order);
    }
  }

  res.json({ received: true });
});

// ─── GET /api/order/:ref ─────────────────────────────────────────────────
router.get('/order/:ref', async (req, res) => {
  const order = await db.getOrderByRef(req.params.ref);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

module.exports = router;
