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

document.addEventListener('DOMContentLoaded', () => {

  checkSession();

  const loginForm = document.getElementById('loginFormEl');
  const registerForm = document.getElementById('registerFormEl');

  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (registerForm) registerForm.addEventListener('submit', handleRegister);

  // CHAT SYSTEM

  const chatBubble = document.getElementById("chatBubble");
  const chatWindow = document.getElementById("chatWindow");
  const closeChat = document.getElementById("closeChat");

  const sendBtn = document.getElementById("sendBtn");
  const chatInput = document.getElementById("chatInput");
  const chatMessages = document.querySelector(".chat-messages");

  // Open Chat
  if(chatBubble){
    chatBubble.addEventListener("click", () => {
      chatWindow.style.display = "flex";
    });
  }

  // Close Chat
  if(closeChat){
    closeChat.addEventListener("click", () => {
      chatWindow.style.display = "none";
    });
  }

  // Send Message
  if(sendBtn){
  sendBtn.addEventListener("click", () => {
    const text = chatInput.value.trim();
    if(text === "") return;

    // User message
    const msg = document.createElement("div");
    msg.classList.add("user-msg");
    msg.textContent = text;
    chatMessages.appendChild(msg);
    chatInput.value = "";
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Typing indicator
    const typing = document.createElement("div");
    typing.classList.add("bot-msg");
    typing.textContent = "Support is typing...";
    typing.id = "typingIndicator";
    chatMessages.appendChild(typing);

    // Auto reply after 1.5 seconds
    setTimeout(() => {
      typing.remove();
      const reply = document.createElement("div");
      reply.classList.add("bot-msg");
      reply.textContent = getAutoReply(text);
      chatMessages.appendChild(reply);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1500);
  });
}

});

function getAutoReply(message) {
  const msg = message.toLowerCase();
  if (msg.includes("price") || msg.includes("cost") || msg.includes("how much"))
    return "Our prices start from $10! Check our Pricing page for details. 😊";
  if (msg.includes("order") || msg.includes("place"))
    return "You can place an order from our Orders page. Login required!";
  if (msg.includes("how long") || msg.includes("delivery") || msg.includes("time"))
    return "Delivery takes 3-7 days depending on your package.";
  if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey"))
    return "Hello! Welcome to Luminary Arts Studio. How can I help you? 😊";
  if (msg.includes("cancel"))
    return "You can cancel a Pending order from your Orders page.";
  if (msg.includes("contact") || msg.includes("email"))
    return "You can reach us at hello@luminary.studio or via the Contact page!";
  return "Thanks for your message! Our team will get back to you shortly. 😊";
}