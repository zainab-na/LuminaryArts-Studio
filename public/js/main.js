// ─── MAIN.JS — runs on every page ───────────────────────────────

async function checkSession() {
  try {
    const res = await fetch('/api/auth/check');
    const data = await res.json();
    const navButtons = document.getElementById('navButtons');
    if (!navButtons) return;

   if (data.loggedIn) {
  const adminLink = data.role === 'admin' ? `<a href="/admin" class="btn-nav-login nav-link" style="background:var(--sky);color:var(--navy);">Admin</a>` : '';
  navButtons.innerHTML = `
    <span style="color:var(--sky-light);font-size:0.85rem;">Hi, ${data.userName}</span>
    ${adminLink}
    <a href="#" class="btn-nav-login nav-link" onclick="logout()">Logout</a>
  `;
  window.userRole = data.role;
  window.userLoggedIn = true;
  window.userName = data.userName;
} else {
      navButtons.innerHTML = `
        <a href="#" class="btn-nav-login nav-link" onclick="showLoginModal()">Login</a>
      `;
      window.userLoggedIn = false;
    }
  } catch (err) {
    console.log('Session check failed');
  }
}

async function logout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  window.location.href = '/';
}

function showLoginModal() {
  const modal = new bootstrap.Modal(document.getElementById('authModal'));
  modal.show();
}

function switchTab(tab) {
  document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const alertEl = document.getElementById('loginAlert');
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
  bootstrap.Modal.getInstance(document.getElementById('authModal')).hide();
  if (data.role === 'admin') {
    window.location.href = '/admin';
  } else {
    window.location.reload();
  }
} 
  } catch (err) {
    alertEl.textContent = 'Something went wrong.';
    alertEl.style.display = 'block';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const alertEl = document.getElementById('registerAlert');
  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (res.ok) {
      bootstrap.Modal.getInstance(document.getElementById('authModal')).hide();
      window.location.reload();
    } else {
      alertEl.textContent = data.message || 'Registration failed';
      alertEl.className = 'alert-custom alert-error';
      alertEl.style.display = 'block';
    }
  } catch (err) {
    alertEl.textContent = 'Something went wrong.';
    alertEl.style.display = 'block';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  checkSession();
  const loginForm = document.getElementById('loginFormEl');
  const registerForm = document.getElementById('registerFormEl');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (registerForm) registerForm.addEventListener('submit', handleRegister);
});