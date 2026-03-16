const Cart = (() => {
  let items = [];

  function getItem(id) { return items.find(i => i.id === id); }

  function add(product) {
    const existing = getItem(product.id);
    if (existing) existing.qty += 1;
    else items.push({ ...product, qty: 1 });
    render();
  }

  function changeQty(id, delta) {
    const item = getItem(id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) items = items.filter(i => i.id !== id);
    render();
  }

  function getItems() { return items; }

  function total() {
    return items.reduce((s, i) => s + i.price * i.qty, 0);
  }

  function totalCount() {
    return items.reduce((s, i) => s + i.qty, 0);
  }

  function clear() {
    items = [];
    render();
  }

  function render() {
    const container = document.getElementById('cartItems');
    const footer    = document.getElementById('cartFooter');
    const totalEl   = document.getElementById('cartTotal');
    const countEl   = document.getElementById('cartCount');
    const modalTotalEl = document.getElementById('modalTotal');

    const count = totalCount();
    countEl.textContent = count;
    countEl.classList.toggle('visible', count > 0);

    if (modalTotalEl) modalTotalEl.textContent = '$' + total().toFixed(2);

    if (items.length === 0) {
      container.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
      footer.style.display = 'none';
      return;
    }

    footer.style.display = 'block';
    totalEl.textContent = '$' + total().toFixed(2);

    container.innerHTML = items.map(item => `
      <div class="cart-item">
        <div class="cart-item-emoji">${item.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="Cart.changeQty('${item.id}', -1)">−</button>
          <span class="qty-display">${item.qty}</span>
          <button class="qty-btn" onclick="Cart.changeQty('${item.id}', 1)">+</button>
        </div>
      </div>
    `).join('');
  }

  return { add, changeQty, getItems, total, clear, render };
})();
