let allOrders = [];

function showAdminTab(tab, btn) {
  document.querySelectorAll('.admin-nav-item').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('adminOrders').style.display = tab === 'orders' ? 'block' : 'none';
  document.getElementById('adminReviews').style.display = tab === 'reviews' ? 'block' : 'none';
  document.getElementById('adminUsers').style.display = tab === 'users' ? 'block' : 'none';
  if (tab === 'orders') loadAdminOrders();
  if (tab === 'reviews') loadAdminReviews();
  if (tab === 'users') loadAdminUsers();
}

async function loadAdminOrders() {
  try {
    const res = await fetch('/api/orders/admin/all');
    if (res.status === 403) {
      document.getElementById('adminOrdersList').innerHTML = '<div class="alert-custom alert-error" style="display:block;">Admin access required.</div>';
      return;
    }
    const data = await res.json();
    allOrders = data.orders || [];
    renderOrders(allOrders);
  } catch (err) {
    document.getElementById('adminOrdersList').innerHTML = '<p class="text-muted">Failed to load orders.</p>';
  }
}

function renderOrders(orders) {
  if (orders.length === 0) {
    document.getElementById('adminOrdersList').innerHTML = '<p class="text-muted">No orders found.</p>';
    return;
  }
  document.getElementById('adminOrdersList').innerHTML = `
    <div style="overflow-x:auto;">
    <table class="admin-table">
      <thead><tr>
        <th>Client</th><th>Service</th><th>Package</th><th>Price</th><th>Status</th><th>Date</th><th>Actions</th>
      </tr></thead>
      <tbody>
        ${orders.map(o => `
          <tr>
            <td><div>${o.userName || '—'}</div><div class="text-muted" style="font-size:0.75rem;">${o.userEmail || ''}</div></td>
            <td><div>${o.service}</div><div class="text-muted" style="font-size:0.75rem;">${o.category}</div></td>
            <td>${o.package}</td>
            <td>$${o.price}</td>
            <td><span class="order-status-badge status-${o.status.toLowerCase().replace(' ','')}">${o.status}</span></td>
            <td>${new Date(o.createdAt).toLocaleDateString()}</td>
            <td>
              <select class="status-select" onchange="updateOrderStatus('${o._id}', this.value)">
                <option value="">Update...</option>
                <option value="Accepted">Accept</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Declined">Decline</option>
                <option value="Cancelled">Cancel</option>
              </select>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    </div>
  `;
}

function filterOrders(status) {
  if (status === 'all') renderOrders(allOrders);
  else renderOrders(allOrders.filter(o => o.status === status));
}

async function updateOrderStatus(id, status) {
  if (!status) return;
  try {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    loadAdminOrders();
  } catch (err) { alert('Failed to update status.'); }
}

async function loadAdminReviews() {
  try {
    const res = await fetch('/api/reviews');
    const data = await res.json();
    const reviews = data.reviews || [];
    if (reviews.length === 0) {
      document.getElementById('adminReviewsList').innerHTML = '<p class="text-muted">No reviews yet.</p>';
      return;
    }
    document.getElementById('adminReviewsList').innerHTML = `
      <div style="overflow-x:auto;">
      <table class="admin-table">
        <thead><tr><th>User</th><th>Service</th><th>Rating</th><th>Comment</th><th>Date</th><th>Action</th></tr></thead>
        <tbody>
          ${reviews.map(r => `
            <tr>
              <td>${r.userName || '—'}</td>
              <td>${r.service}</td>
              <td style="color:var(--olive);">${'★'.repeat(r.rating)}</td>
              <td>${r.comment}</td>
              <td>${new Date(r.createdAt).toLocaleDateString()}</td>
              <td><button class="btn-action btn-delete" onclick="deleteReview('${r._id}')">Delete</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      </div>
    `;
  } catch (err) {
    document.getElementById('adminReviewsList').innerHTML = '<p class="text-muted">Failed to load reviews.</p>';
  }
}

async function deleteReview(id) {
  if (!confirm('Delete this review?')) return;
  try {
    await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
    loadAdminReviews();
  } catch (err) { alert('Failed to delete review.'); }
}

async function loadAdminUsers() {
  try {
    const res = await fetch('/api/auth/users');
    if (res.status === 403) {
      document.getElementById('adminUsersList').innerHTML = '<div class="alert-custom alert-error" style="display:block;">Admin access required.</div>';
      return;
    }
    const data = await res.json();
    const users = data.users || [];
    document.getElementById('adminUsersList').innerHTML = `
      <div style="overflow-x:auto;">
      <table class="admin-table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td>${u.name}</td>
              <td>${u.email}</td>
              <td><span class="order-status-badge ${u.role === 'admin' ? 'status-accepted' : 'status-pending'}">${u.role}</span></td>
              <td>${new Date(u.createdAt).toLocaleDateString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      </div>
    `;
  } catch (err) {
    document.getElementById('adminUsersList').innerHTML = '<p class="text-muted">Failed to load users.</p>';
  }
}

document.addEventListener('DOMContentLoaded', loadAdminOrders);