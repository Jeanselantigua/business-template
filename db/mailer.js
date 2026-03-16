const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host:   process.env.EMAIL_HOST,
  port:   parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

function itemsTable(items) {
  return items.map(i =>
    `  • ${i.name} x${i.qty}  —  $${(i.price * i.qty).toFixed(2)}`
  ).join('\n');
}

// ─── Notify owner of new order ───────────────
async function sendOwnerNotification(order) {
  const paymentLabel = order.payment === 'paid' ? '✅ Paid online' : '💵 Pay on pickup';
  await transporter.sendMail({
    from:    process.env.EMAIL_FROM,
    to:      process.env.EMAIL_TO,
    subject: `New Order ${order.ref} — ${order.name}`,
    text: `
New order received!

Order: ${order.ref}
Customer: ${order.name}
Email: ${order.email}
Phone: ${order.phone}
Pickup: ${order.pickup_date}
Payment: ${paymentLabel}
Notes: ${order.notes || 'None'}

Items:
${itemsTable(order.items)}

Total: $${order.subtotal.toFixed(2)}

Manage this order at your dashboard.
    `.trim(),
    html: `
<div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#2E2016;">
  <div style="background:#8B5E3C;padding:24px 32px;border-radius:8px 8px 0 0;">
    <h2 style="color:#FAF6EF;margin:0;font-size:22px;">New Order — ${order.ref}</h2>
  </div>
  <div style="background:#FAF6EF;padding:24px 32px;border-radius:0 0 8px 8px;border:1px solid #E0CEBA;border-top:none;">
    <table style="width:100%;font-size:15px;border-collapse:collapse;">
      <tr><td style="padding:6px 0;color:#7A6352;width:120px;">Customer</td><td style="font-weight:bold;">${order.name}</td></tr>
      <tr><td style="padding:6px 0;color:#7A6352;">Email</td><td>${order.email}</td></tr>
      <tr><td style="padding:6px 0;color:#7A6352;">Phone</td><td>${order.phone}</td></tr>
      <tr><td style="padding:6px 0;color:#7A6352;">Pickup</td><td>${order.pickup_date}</td></tr>
      <tr><td style="padding:6px 0;color:#7A6352;">Payment</td><td>${order.payment === 'paid' ? '✅ Paid online' : '💵 Pay on pickup'}</td></tr>
      <tr><td style="padding:6px 0;color:#7A6352;vertical-align:top;">Notes</td><td>${order.notes || '—'}</td></tr>
    </table>
    <hr style="border:none;border-top:1px solid #E0CEBA;margin:16px 0;">
    <h3 style="margin:0 0 12px;font-size:15px;color:#5C3A1E;">Items</h3>
    ${order.items.map(i => `
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #E0CEBA;font-size:14px;">
        <span>${i.name} × ${i.qty}</span>
        <span style="font-weight:bold;">$${(i.price * i.qty).toFixed(2)}</span>
      </div>
    `).join('')}
    <div style="display:flex;justify-content:space-between;padding:12px 0 0;font-size:16px;font-weight:bold;color:#5C3A1E;">
      <span>Total</span><span>$${order.subtotal.toFixed(2)}</span>
    </div>
  </div>
</div>
    `,
  });
}

// ─── Confirmation email to customer ──────────
async function sendCustomerConfirmation(order) {
  const payInstructions = order.payment === 'paid'
    ? 'Your payment has been received. Nothing more to do!'
    : 'Please bring cash or card when you pick up your order.';

  await transporter.sendMail({
    from:    process.env.EMAIL_FROM,
    to:      order.email,
    subject: `Your Order is Confirmed — ${order.ref}`,
    text: `
Hi ${order.name},

Thanks for your order! Here's your summary:

Order: ${order.ref}
Pickup: ${order.pickup_date}
${payInstructions}

Items:
${itemsTable(order.items)}

Total: $${order.subtotal.toFixed(2)}

Questions? Reply to this email or call us.
    `.trim(),
    html: `
<div style="font-family:sans-serif;max-width:520px;margin:0 auto;color:#2E2016;">
  <div style="background:#8B5E3C;padding:24px 32px;border-radius:8px 8px 0 0;">
    <h2 style="color:#FAF6EF;margin:0;">Thanks for your order!</h2>
    <p style="color:#F0E8D8;margin:8px 0 0;font-size:15px;">Order ${order.ref}</p>
  </div>
  <div style="background:#FAF6EF;padding:24px 32px;border-radius:0 0 8px 8px;border:1px solid #E0CEBA;border-top:none;">
    <p style="margin:0 0 16px;">Hi <strong>${order.name}</strong>, your order is confirmed for pickup on <strong>${order.pickup_date}</strong>.</p>
    <p style="background:#F0E8D8;padding:12px 16px;border-radius:6px;font-size:14px;margin:0 0 20px;">${payInstructions}</p>
    <h3 style="margin:0 0 12px;font-size:15px;color:#5C3A1E;">Your Items</h3>
    ${order.items.map(i => `
      <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #E0CEBA;font-size:14px;">
        <span>${i.name} × ${i.qty}</span>
        <span style="font-weight:bold;">$${(i.price * i.qty).toFixed(2)}</span>
      </div>
    `).join('')}
    <div style="display:flex;justify-content:space-between;padding:12px 0 0;font-size:16px;font-weight:bold;color:#5C3A1E;">
      <span>Total</span><span>$${order.subtotal.toFixed(2)}</span>
    </div>
  </div>
</div>
    `,
  });
}

module.exports = { sendOwnerNotification, sendCustomerConfirmation };
