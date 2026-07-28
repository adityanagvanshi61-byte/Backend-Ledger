const apiBase = '/api';

const authForm = document.getElementById('auth-form');
const showRegister = document.getElementById('show-register');
const showLogin = document.getElementById('show-login');
const authMessage = document.getElementById('auth-message');
const logoutButton = document.getElementById('logout');
const dashboard = document.getElementById('dashboard');
const transactionSection = document.getElementById('transaction-section');
const accountsList = document.getElementById('accounts-list');
const transactionForm = document.getElementById('transaction-form');
const fromAccountSelect = document.getElementById('from-account');
const toAccountSelect = document.getElementById('to-account');
const transactionMessage = document.getElementById('transaction-message');
const createAccountButton = document.getElementById('create-account');
const refreshAccountsButton = document.getElementById('refresh-accounts');

let authMode = 'register';

function setMessage(element, text, type = 'success') {
  element.textContent = text;
  element.className = `message ${type}`;
}

function clearMessage(element) {
  element.textContent = '';
  element.className = 'message';
}

function setMode(mode) {
  authMode = mode;
  document.getElementById('name').parentElement.style.display = mode === 'register' ? 'flex' : 'none';
  document.getElementById('submit-auth').textContent = mode === 'register' ? 'Register' : 'Login';
  clearMessage(authMessage);
}

async function request(endpoint, method, body) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include'
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${apiBase}${endpoint}`, options);
  return res.json();
}

async function fetchAccounts() {
  clearMessage(transactionMessage);
  clearMessage(authMessage);
  try {
    const data = await request('/account', 'GET');
    if (data.status === 401) {
      showLoggedOut();
      return;
    }
    renderAccounts(data.accounts || []);
  } catch (err) {
    setMessage(authMessage, 'Could not fetch accounts.', 'error');
  }
}

function renderAccounts(accounts) {
  accountsList.innerHTML = accounts.length ? accounts.map(account => `
      <div class="account-card" data-tilt data-tilt-max="5" data-tilt-speed="400" data-tilt-glare="true" data-tilt-max-glare="0.2">
        <h3>Account Dashboard</h3>
        <p><strong>ID:</strong> ${account._id}</p>
        <p><strong>Status:</strong> ${account.status}</p>
        <p><strong>Currency:</strong> ${account.currency}</p>
        <div class="balance">₹ ${account.balance || '0.00'}</div>
      </div>
    `).join('') : '<div class="account-card"><h3>No accounts yet</h3><p>Create one to start</p></div>';

  fromAccountSelect.innerHTML = accounts.length ? accounts.map(account => `
      <option value="${account._id}">${account._id} (${account.status})</option>
    `).join('') : '<option value="">No accounts available</option>';

  toAccountSelect.innerHTML = accounts.length ? accounts.map(account => `
      <option value="${account._id}">${account._id} (${account.status})</option>
    `).join('') : '<option value="">No accounts available</option>';

  // Re-initialize tilt on new cards
  if (window.VanillaTilt) {
    VanillaTilt.init(document.querySelectorAll(".account-card"));
  }
}

function showLoggedIn() {
  dashboard.hidden = false;
  transactionSection.hidden = false;
  logoutButton.disabled = false;
}

function showLoggedOut() {
  dashboard.hidden = true;
  transactionSection.hidden = true;
  logoutButton.disabled = true;
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  clearMessage(authMessage);

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const name = document.getElementById('name').value.trim();

  if (!email || !password || (authMode === 'register' && !name)) {
    setMessage(authMessage, 'Please fill all required fields.', 'error');
    return;
  }

  const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login';
  const body = authMode === 'register' ? { email, password, name } : { email, password };

  const data = await request(endpoint, 'POST', body);
  if (data.status >= 400) {
    setMessage(authMessage, data.message || 'Auth failed.', 'error');
    return;
  }

  setMessage(authMessage, data.message || 'Authentication successful.', 'success');
  showLoggedIn();
  await fetchAccounts();
}

async function handleLogout() {
  const data = await request('/auth/logout', 'POST');
  showLoggedOut();
  setMessage(authMessage, data.message || 'Logged out successfully.', 'success');
}

async function handleCreateAccount() {
  const data = await request('/account/create', 'POST', {});
  if (data.status >= 400) {
    setMessage(authMessage, data.message || 'Create account failed.', 'error');
    return;
  }
  setMessage(authMessage, data.message || 'Account created.', 'success');
  await fetchAccounts();
}

async function handleTransactionSubmit(event) {
  event.preventDefault();
  clearMessage(transactionMessage);

  const fromAccountId = fromAccountSelect.value;
  const toAccountId = toAccountSelect.value;
  const amount = Number(document.getElementById('amount').value);

  if (!fromAccountId || !toAccountId || !amount) {
    setMessage(transactionMessage, 'Fill in all transaction fields.', 'error');
    return;
  }

  const data = await request('/transaction', 'POST', {
    fromAccountId,
    toAccountId,
    amount,
    idempotencyKey: `${fromAccountId}-${toAccountId}-${Date.now()}`
  });

  if (data.status >= 400) {
    setMessage(transactionMessage, data.message || 'Transaction failed.', 'error');
    return;
  }

  // Trigger 3D Transaction Animation
  transactionSection.classList.add('tx-animate');
  setTimeout(() => {
    transactionSection.classList.remove('tx-animate');
  }, 1500);

  setMessage(transactionMessage, data.message || 'Transaction completed successfully.', 'success');
  
  // Clear inputs
  document.getElementById('to-account').value = '';
  document.getElementById('amount').value = '';

  await fetchAccounts();
}

showRegister.addEventListener('click', () => setMode('register'));
showLogin.addEventListener('click', () => setMode('login'));
logoutButton.addEventListener('click', handleLogout);
authForm.addEventListener('submit', handleAuthSubmit);
transactionForm.addEventListener('submit', handleTransactionSubmit);
createAccountButton.addEventListener('click', handleCreateAccount);
refreshAccountsButton.addEventListener('click', fetchAccounts);

setMode('register');
showLoggedOut();
