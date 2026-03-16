document.addEventListener('DOMContentLoaded', () => {

  /* ─── Footer Year ─── */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ─── Set min pickup date to tomorrow ─── */
  const pickupInput = document.getElementById('o-pickup');
  if (pickupInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    pickupInput.min = tomorrow.toISOString().split('T')[0];
  }

  /* ─── Render Products ─── */
  function renderProducts(category = 'all') {
    const grid = document.getElementById('productGrid');
    const filtered = category === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === category);
    grid.innerHTML = filtered.map(p => `
      <div class="product-card">
        <div class="product-img">
          ${p.image
            ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;">`
            : `<span>${p.emoji}</span>`}
        </div>
        <div class="product-body">
          <div class="product-category">${p.category}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-desc">${p.desc}</div>
          <div class="product-footer">
            <span class="product-price">$${p.price.toFixed(2)}</span>
            <button class="add-btn" onclick="handleAddToCart(this, '${p.id}')">Add to cart</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderProducts();

  /* ─── Category Tabs ─── */
  document.getElementById('categoryTabs').addEventListener('click', e => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderProducts(btn.dataset.category);
  });

  /* ─── Cart Drawer ─── */
  const cartDrawer  = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');

  function openCart() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  /* ─── Add to Cart ─── */
  window.handleAddToCart = function(btn, id) {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return;
    Cart.add(product);
    btn.textContent = '✓ Added';
    btn.classList.add('added');
    setTimeout(() => { btn.textContent = 'Add to cart'; btn.classList.remove('added'); }, 1400);
    openCart();
  };

  /* ─── Checkout Modal ─── */
  const modal        = document.getElementById('checkoutModal');
  const modalOverlay = document.getElementById('modalOverlay');

  function openModal() {
    closeCart();
    modal.classList.add('open');
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    document.getElementById('modalTotal').textContent = '$' + Cart.total().toFixed(2);
  }

  function closeModal() {
    modal.classList.remove('open');
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
    document.getElementById('modalError').textContent = '';
  }

  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (Cart.getItems().length === 0) return;
    openModal();
  });

  document.getElementById('modalClose').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', closeModal);

  /* ─── Submit Order ─── */
  document.getElementById('checkoutForm').addEventListener('submit', async e => {
    e.preventDefault();
    const form   = e.target;
    const btn    = document.getElementById('submitOrderBtn');
    const errEl  = document.getElementById('modalError');
    errEl.textContent = '';

    const payMethod = form.querySelector('input[name="payMethod"]:checked').value;

    const payload = {
      name:        form.name.value.trim(),
      email:       form.email.value.trim(),
      phone:       form.phone.value.trim(),
      pickup_date: form.pickup_date.value,
      notes:       form.notes.value.trim(),
      items:       Cart.getItems().map(i => ({ id: i.id, qty: i.qty })),
      payMethod,
    };

    btn.textContent = 'Processing…';
    btn.disabled = true;

    try {
      const res  = await fetch('/api/checkout', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.error || 'Something went wrong');

      Cart.clear();
      closeModal();

      if (data.stripeUrl) {
        window.location.href = data.stripeUrl;  // Stripe hosted checkout
      } else {
        window.location.href = data.redirect;   // Pay on pickup confirmation
      }

    } catch (err) {
      errEl.textContent = err.message || 'Order failed. Please try again.';
      btn.textContent = 'Confirm Order';
      btn.disabled = false;
    }
  });

  /* ─── Mobile Nav ─── */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  hamburger.addEventListener('click', () => mobileNav.classList.toggle('open'));
  window.closeMobileNav = () => mobileNav.classList.remove('open');

  /* ─── Contact Form (simple — wire to email service if needed) ─── */
  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('formSuccess').classList.add('visible');
    e.target.reset();
    setTimeout(() => document.getElementById('formSuccess').classList.remove('visible'), 4000);
  });

});
