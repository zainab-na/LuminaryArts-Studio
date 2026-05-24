const serviceMap = {
  '2D Art & Game Design': ['Character Design','Background Design','Sprite Animation','UI Design','2D Environment Design'],
  '3D Art & Modeling': ['3D Character Modeling','Environment Design','Props & Assets','Weapon Design','Vehicle Design'],
  'Illustration Services': ['Story Illustration','Book Cover Illustration','Comic Art','Concept Art'],
  'Graphic Design': ['Logo Design','Business Card Design','Brochure Design','Poster Design','Social Media Posts','Banner Design'],
  'Merchandise Design': ['T-Shirt Design','Mug Design','Sticker Design'],
  'Novel & Book Design': ['Novel Cover Design','Book Layout Design','Typography Design']
};

const priceMap = {
  '2D Art & Game Design':   { Basic: 15, Standard: 35, Pro: 70 },
  '3D Art & Modeling':      { Basic: 40, Standard: 90, Pro: 180 },
  'Illustration Services':  { Basic: 20, Standard: 45, Pro: 90 },
  'Graphic Design':         { Basic: 10, Standard: 25, Pro: 55 },
  'Merchandise Design':     { Basic: 12, Standard: 28, Pro: 55 },
  'Novel & Book Design':    { Basic: 18, Standard: 40, Pro: 80 }
};

function updateServices() {
  const cat = document.getElementById('orderCategory').value;
  const sel = document.getElementById('orderService');
  sel.innerHTML = serviceMap[cat] ? serviceMap[cat].map(s => `<option>${s}</option>`).join('') : '<option>— Select Category First —</option>';
  updatePrice();
}

function updatePrice() {
  const cat = document.getElementById('orderCategory').value;
  const pkg = document.getElementById('orderPackage').value;
  const price = priceMap[cat] ? priceMap[cat][pkg] : 0;
  document.getElementById('priceDisplay').textContent = price ? `$${price}` : '—';
}

function formatCard(input) {
  let v = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = v.replace(/(.{4})/g, '$1 ').trim();
}

function showOrderTab(tab, btn) {
  document.querySelectorAll('.order-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('placeOrderSection').style.display = tab === 'place' ? 'block' : 'none';
  document.getElementById('trackOrderSection').style.display = tab === 'track' ? 'block' : 'none';
  if (tab === 'track') loadOrders();
}

async function placeOrder() {
  const alert = document.getElementById('orderAlert');
  const success = document.getElementById('orderSuccess');
  alert.style.display = 'none';

  const category = document.getElementById('orderCategory').value;
  const service = document.getElementById('orderService').value;
  const pkg = document.getElementById('orderPackage').value;
  const description = document.getElementById('orderDescription').value;
  const cardNumber = document.getElementById('cardNumber').value;

  if (!category || !service || !description) {
    alert.textContent = 'Please fill in all fields.';
    alert.className = 'alert-custom alert-error';
    alert.style.display = 'block';
    return;
  }
  if (!cardNumber || cardNumber.replace(/\s/g,'').length < 16) {
    alert.textContent = 'Please enter a valid card number.';
    alert.className = 'alert-custom alert-error';
    alert.style.display = 'block';
    return;
  }

  const price = priceMap[category] ? priceMap[category][pkg] : 0;

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service, category, description, package: pkg, price })
    });
    const data = await res.json();
    if (res.ok) {
      success.textContent = '✅ Order placed successfully! Order ID: ' + data.order._id;
      success.style.display = 'block';
      document.getElementById('orderDescription').value = '';
      document.getElementById('cardNumber').value = '';
      document.getElementById('cardExpiry').value = '';
      document.getElementById('cardCVV').value = '';
    } else {
      alert.textContent = data.message || 'Please login to place an order.';
      alert.className = 'alert-custom alert-error';
      alert.style.display = 'block';
    }
  } catch (err) {
    alert.textContent = 'Something went wrong. Try again.';
    alert.className = 'alert-custom alert-error';
    alert.style.display = 'block';
  }
}

async function loadOrders() {
  const list = document.getElementById('ordersList');
  const alertEl = document.getElementById('ordersListAlert');
  try {
    const res = await fetch('/api/orders/my');
    const data = await res.json();
    if (!res.ok) {
      alertEl.style.display = 'block';
      return;
    }
    alertEl.style.display = 'none';
    if (data.orders.length === 0) {
      list.innerHTML = '<p class="text-muted">You have no orders yet. <a href="/orders">Place one!</a></p>';
      return;
    }
    list.innerHTML = data.orders.map(o => `
      <div class="order-card">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <strong>${o.service}</strong>
            <span class="text-muted small ms-2">${o.category}</span>
          </div>
          <span class="order-status-badge status-${o.status.toLowerCase().replace(' ','')}">
            ${o.status}
          </span>
        </div>
        <div class="mt-2 small text-muted">${o.description}</div>
        <div class="mt-2 d-flex gap-3 small">
          <span><strong>Package:</strong> ${o.package}</span>
          <span><strong>Price:</strong> $${o.price}</span>
          <span><strong>Date:</strong> ${new Date(o.createdAt).toLocaleDateString()}</span>
        </div>
        ${o.status === 'Pending' ? `<button class="btn-outline-custom mt-3" style="font-size:0.8rem;padding:0.3rem 1rem;" onclick="cancelOrder('${o._id}')">Cancel Order</button>` : ''}
      </div>
    `).join('');
  } catch (err) {
    alertEl.textContent = 'Failed to load orders.';
    alertEl.style.display = 'block';
  }
}

async function cancelOrder(id) {
  if (!confirm('Are you sure you want to cancel this order?')) return;
  try {
    const res = await fetch(`/api/orders/${id}/cancel`, { method: 'PATCH' });
    if (res.ok) loadOrders();
  } catch (err) { alert('Failed to cancel order.'); }
}

document.addEventListener('DOMContentLoaded', updatePrice);