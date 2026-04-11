// ===== CampusSkill Admin Panel - Core JavaScript =====

const API_BASE = 'https://lightgrey-dogfish-642647.hostingersite.com/api/admin';
const TOKEN_KEY = 'campusskill_admin_token';

// ===== Auth Utilities =====
const Auth = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = 'index.html';
  },

  requireAuth() {
    if (!this.getToken()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  },

  redirectIfLoggedIn() {
    if (this.getToken()) {
      window.location.href = 'dashboard.html';
    }
  }
};

// ===== API Helper =====
const API = {
  async request(endpoint, options = {}) {
    const token = Auth.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    };

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
      });

      // Handle unauthorized
      if (response.status === 401 || response.status === 403) {
        Toast.error('Session expired. Please login again.');
        setTimeout(() => Auth.logout(), 1500);
        return null;
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Error:', error);
      Toast.error('Network error. Please try again.');
      return null;
    }
  },

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};

// ===== Toast Notification System =====
const Toast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'info') {
    this.init();

    const icons = {
      success: '<span class="material-symbols-outlined" style="font-size:18px">check_circle</span>',
      error: '<span class="material-symbols-outlined" style="font-size:18px">close</span>',
      info: '<span class="material-symbols-outlined" style="font-size:18px">info</span>'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="Toast.remove(this.parentElement)">✕</button>
    `;

    this.container.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => this.remove(toast), 4000);
  },

  remove(toast) {
    if (!toast || toast.classList.contains('removing')) return;
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  },

  success(msg) { this.show(msg, 'success'); },
  error(msg) { this.show(msg, 'error'); },
  info(msg) { this.show(msg, 'info'); }
};

// ===== Modal System =====
const Modal = {
  show(options) {
    const { title, message, icon = '<span class="material-symbols-outlined">warning</span>', iconClass = 'warning', confirmText = 'Confirm', cancelText = 'Cancel', onConfirm, onCancel } = options;

    // Remove existing modals
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-icon ${iconClass}">${icon}</div>
        <h3>${title}</h3>
        <p>${message}</p>
        <div class="modal-actions">
          <button class="btn btn-outline" id="modal-cancel">${cancelText}</button>
          <button class="btn btn-danger" id="modal-confirm">${confirmText}</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    // Animate in
    requestAnimationFrame(() => overlay.classList.add('show'));

    // Events
    overlay.querySelector('#modal-cancel').onclick = () => {
      this.close(overlay);
      if (onCancel) onCancel();
    };
    overlay.querySelector('#modal-confirm').onclick = () => {
      this.close(overlay);
      if (onConfirm) onConfirm();
    };
    overlay.onclick = (e) => {
      if (e.target === overlay) {
        this.close(overlay);
        if (onCancel) onCancel();
      }
    };
  },

  close(overlay) {
    overlay.classList.remove('show');
    setTimeout(() => overlay.remove(), 300);
  }
};

// ===== Sidebar & Navigation =====
const Sidebar = {
  init() {
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('show');
      });
    }

    if (overlay) {
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
      });
    }

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        Modal.show({
          title: 'Logout',
          message: 'Are you sure you want to logout?',
          icon: '<span class="material-symbols-outlined" style="font-size:32px">logout</span>',
          iconClass: 'warning',
          confirmText: 'Logout',
          onConfirm: () => Auth.logout()
        });
      });
    }
  }
};

// ===== Loading Helper =====
function showLoading(containerId) {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = `
      <div class="loading-overlay">
        <div class="spinner"></div>
        <span class="loading-text">Loading data...</span>
      </div>
    `;
  }
}

function showEmpty(containerId, icon = '<span class="material-symbols-outlined" style="font-size:48px">inbox</span>', title = 'No data found', message = '') {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${icon}</div>
        <h3>${title}</h3>
        <p>${message}</p>
      </div>
    `;
  }
}

// ===== Utility Functions =====
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

function getStatusClass(status) {
  if (!status) return '';
  const s = status.toLowerCase().replace(/\s+/g, '_');
  const map = {
    'active': 'active',
    'blocked': 'blocked',
    'pending': 'pending',
    'completed': 'completed',
    'cancelled': 'cancelled',
    'in_progress': 'in_progress',
    'delivered': 'delivered',
    'accepted': 'accepted'
  };
  return map[s] || 'pending';
}

// ===== Deep Token Finder =====
function findToken(obj, depth = 0) {
  if (!obj || typeof obj !== 'object' || depth > 3) return null;
  for (const key of Object.keys(obj)) {
    if (key.toLowerCase().includes('token') && typeof obj[key] === 'string' && obj[key].length > 10) {
      return obj[key];
    }
    if (typeof obj[key] === 'object') {
      const found = findToken(obj[key], depth + 1);
      if (found) return found;
    }
  }
  return null;
}

// ===== LOGIN PAGE =====
function initLoginPage() {
  Auth.redirectIfLoggedIn();

  const form = document.getElementById('login-form');
  const submitBtn = document.getElementById('login-btn');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      Toast.error('Please fill in all fields.');
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<div class="spinner sm"></div> Signing in...';

    const data = await API.post('/login', { email, password });

    // Debug: log the full response to help identify token location
    console.log('Login response:', JSON.stringify(data));

    // Check multiple possible token locations
    const token = data?.token || data?.data?.token || data?.access_token || data?.data?.access_token || data?.auth_token;

    if (data && token) {
      Auth.setToken(token);
      Toast.success('Login successful! Redirecting...');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 800);
    } else if (data && data.message && data.message.toLowerCase().includes('success')) {
      // API says success but token is in an unexpected location — try to find it
      const deepToken = findToken(data);
      if (deepToken) {
        Auth.setToken(deepToken);
        Toast.success('Login successful! Redirecting...');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 800);
      } else {
        // Success message but no token found — log for debugging
        console.warn('Login succeeded but no token found in response:', data);
        Toast.error('Login succeeded but session token is missing. Please contact support.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '🔐 Sign In';
      }
    } else if (data && data.message) {
      Toast.error(data.message);
      submitBtn.disabled = false;
      submitBtn.innerHTML = '🔐 Sign In';
    } else {
      Toast.error('Login failed. Please check your credentials.');
      submitBtn.disabled = false;
      submitBtn.innerHTML = '🔐 Sign In';
    }
  });
}

// ===== DASHBOARD PAGE =====
async function initDashboard() {
  if (!Auth.requireAuth()) return;
  Sidebar.init();

  // Fetch users and orders in parallel
  showLoading('stats-container');

  const [usersData, ordersData] = await Promise.all([
    API.get('/users'),
    API.get('/orders')
  ]);

  const users = Array.isArray(usersData) ? usersData : (usersData?.data || usersData?.users || []);
  const orders = Array.isArray(ordersData) ? ordersData : (ordersData?.data || ordersData?.orders || []);

  const totalUsers = users.length;
  const totalOrders = orders.length;
  const activeUsers = users.filter(u => u.status && u.status.toLowerCase() === 'active').length;
  const blockedUsers = users.filter(u => u.status && u.status.toLowerCase() === 'blocked').length;

  // Render stats
  const statsContainer = document.getElementById('stats-container');
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="stat-card purple">
        <div class="stat-icon"><span class="material-symbols-outlined">group</span></div>
        <div class="stat-value">${totalUsers}</div>
        <div class="stat-label">Total Users</div>
      </div>
      <div class="stat-card teal">
        <div class="stat-icon"><span class="material-symbols-outlined">inventory_2</span></div>
        <div class="stat-value">${totalOrders}</div>
        <div class="stat-label">Total Orders</div>
      </div>
      <div class="stat-card green">
        <div class="stat-icon"><span class="material-symbols-outlined">check_circle</span></div>
        <div class="stat-value">${activeUsers}</div>
        <div class="stat-label">Active Users</div>
      </div>
      <div class="stat-card red">
        <div class="stat-icon"><span class="material-symbols-outlined">block</span></div>
        <div class="stat-value">${blockedUsers}</div>
        <div class="stat-label">Blocked Users</div>
      </div>
    `;
  }

  // Render recent users table
  const recentUsers = users.slice(0, 5);
  const tableBody = document.getElementById('recent-users-body');
  if (tableBody) {
    if (recentUsers.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-muted" style="padding:30px;">No users found</td></tr>`;
    } else {
      tableBody.innerHTML = recentUsers.map(user => `
        <tr>
          <td>${escapeHtml(String(user.id || ''))}</td>
          <td>${escapeHtml(user.name || user.full_name || '—')}</td>
          <td>${escapeHtml(user.email || '—')}</td>
          <td>${escapeHtml(user.department || '—')}</td>
          <td>${user.total_completed_orders ?? 0}</td>
          <td>${user.leaderboard_score ?? 0}</td>
          <td>${formatDate(user.created_at)}</td>
          <td><span class="status-badge ${getStatusClass(user.status)}">${escapeHtml(user.status || 'active')}</span></td>
        </tr>
      `).join('');
    }
  }
}

// ===== USERS PAGE =====
let allUsers = [];

async function initUsersPage() {
  if (!Auth.requireAuth()) return;
  Sidebar.init();

  showLoading('users-table-body');
  await loadUsers();

  // Search functionality
  const searchInput = document.getElementById('user-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      const filtered = allUsers.filter(u =>
        (u.name || u.full_name || '').toLowerCase().includes(query) ||
        (u.email || '').toLowerCase().includes(query) ||
        (u.department || '').toLowerCase().includes(query) ||
        String(u.id || '').includes(query)
      );
      renderUsersTable(filtered);
    });
  }
}

async function loadUsers() {
  const data = await API.get('/users');
  allUsers = Array.isArray(data) ? data : (data?.data || data?.users || []);
  renderUsersTable(allUsers);
}

function renderUsersTable(users) {
  const tableBody = document.getElementById('users-table-body');
  if (!tableBody) return;

  if (users.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="9" class="text-center text-muted" style="padding:40px;">No users found</td></tr>`;
    return;
  }

  tableBody.innerHTML = users.map(user => {
    const isActive = user.status && user.status.toLowerCase() === 'active';
    return `
      <tr>
        <td>${escapeHtml(String(user.id || ''))}</td>
        <td>${escapeHtml(user.name || user.full_name || '—')}</td>
        <td>${escapeHtml(user.email || '—')}</td>
        <td>${escapeHtml(user.department || '—')}</td>
        <td>${user.total_completed_orders ?? 0}</td>
        <td>${user.leaderboard_score ?? 0}</td>
        <td>${formatDate(user.created_at)}</td>
        <td><span class="status-badge ${getStatusClass(user.status)}">${escapeHtml(user.status || 'active')}</span></td>
        <td>
          <label class="toggle-switch" title="${isActive ? 'Click to block' : 'Click to unblock'}">
            <input type="checkbox" ${isActive ? 'checked' : ''} onchange="toggleUserStatus(${user.id}, this.checked)">
            <span class="toggle-slider"></span>
          </label>
        </td>
      </tr>
    `;
  }).join('');
}

async function toggleUserStatus(userId, isChecked) {
  const newStatus = isChecked ? 'active' : 'blocked';
  const action = isChecked ? 'unblock' : 'block';

  Modal.show({
    title: `${isChecked ? 'Unblock' : 'Block'} User`,
    message: `Are you sure you want to ${action} user #${userId}?`,
    icon: isChecked ? '<span class="material-symbols-outlined" style="font-size:32px">check_circle</span>' : '<span class="material-symbols-outlined" style="font-size:32px">block</span>',
    iconClass: isChecked ? 'warning' : 'danger',
    confirmText: `Yes, ${action}`,
    onConfirm: async () => {
      const data = await API.put('/user/status', {
        user_id: userId,
        status: newStatus
      });

      if (data) {
        Toast.success(`User #${userId} has been ${action}ed.`);
        await loadUsers();
      } else {
        Toast.error(`Failed to ${action} user.`);
        await loadUsers();
      }
    },
    onCancel: async () => {
      // Revert the toggle visually since they cancelled
      await loadUsers();
    }
  });
}

// ===== ORDERS PAGE =====
async function initOrdersPage() {
  if (!Auth.requireAuth()) return;
  Sidebar.init();

  showLoading('orders-table-body');

  const data = await API.get('/orders');
  const orders = Array.isArray(data) ? data : (data?.data || data?.orders || []);

  const tableBody = document.getElementById('orders-table-body');
  if (!tableBody) return;

  if (orders.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" class="text-center text-muted" style="padding:40px;">No orders found</td></tr>`;
    return;
  }

  tableBody.innerHTML = orders.map(order => `
    <tr>
      <td>#${escapeHtml(String(order.id || order.order_id || ''))}</td>
      <td>${escapeHtml(String(order.service_id || '—'))}</td>
      <td><a href="#" class="profile-link" onclick="showUserProfile(${order.buyer_id}); return false;">#${escapeHtml(String(order.buyer_id || '—'))}</a></td>
      <td><a href="#" class="profile-link" onclick="showUserProfile(${order.seller_id}); return false;">#${escapeHtml(String(order.seller_id || '—'))}</a></td>
      <td>₹${escapeHtml(String(order.amount || '0.00'))}</td>
      <td><span class="status-badge ${getStatusClass(order.status)}">${escapeHtml(order.status || '—')}</span></td>
      <td>${formatDate(order.created_at || order.date || order.order_date)}</td>
    </tr>
  `).join('');
}

// ===== USER PROFILE POPUP =====
async function showUserProfile(userId) {
  if (!userId) return;

  // Remove any existing profile modal
  document.querySelectorAll('.profile-modal-overlay').forEach(m => m.remove());

  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'profile-modal-overlay';
  overlay.innerHTML = `
    <div class="profile-modal">
      <div style="text-align:center; padding:40px;">
        <div class="spinner"></div>
        <p style="margin-top:12px; color:var(--text-muted); font-size:14px;">Loading profile...</p>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('show'));

  // Close on overlay click
  overlay.onclick = (e) => {
    if (e.target === overlay) {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 300);
    }
  };

  // Fetch public profile (non-admin endpoint)
  const API_ROOT = API_BASE.replace('/admin', '');
  try {
    const response = await fetch(`${API_ROOT}/user/profile?id=${userId}`, {
      headers: { 'Content-Type': 'application/json' }
    });
    const result = await response.json();
    const user = result?.data || result;

    // Build full image URL if the API returns a relative path
    const SERVER_ROOT = API_BASE.replace('/api/admin', '');
    let imgUrl = user.profile_image;
    if (imgUrl && !imgUrl.startsWith('http')) {
      imgUrl = SERVER_ROOT + (imgUrl.startsWith('/') ? '' : '/') + imgUrl;
    }

    const profileImg = imgUrl
      ? `<img src="${imgUrl}" alt="${escapeHtml(user.name)}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:3px solid var(--primary-light);">`
      : `<div style="width:72px;height:72px;border-radius:50%;background:var(--primary);display:flex;align-items:center;justify-content:center;color:white;font-size:28px;font-weight:700;">${escapeHtml((user.name || '?')[0].toUpperCase())}</div>`;

    overlay.querySelector('.profile-modal').innerHTML = `
      <button class="profile-close" onclick="this.closest('.profile-modal-overlay').classList.remove('show'); setTimeout(() => this.closest('.profile-modal-overlay').remove(), 300);">
        <span class="material-symbols-outlined">close</span>
      </button>
      <div class="profile-card-header">
        ${profileImg}
        <h3>${escapeHtml(user.name || 'Unknown')}</h3>
        <p style="color:var(--text-secondary); font-size:13px;">${escapeHtml(user.department || '—')} · User #${user.id || userId}</p>
      </div>
      <div class="profile-stats-grid">
        <div class="profile-stat">
          <span class="material-symbols-outlined" style="color:var(--primary); font-size:20px;">check_circle</span>
          <div class="profile-stat-value">${user.total_completed_orders ?? 0}</div>
          <div class="profile-stat-label">Completed</div>
        </div>
        <div class="profile-stat">
          <span class="material-symbols-outlined" style="color:var(--warning); font-size:20px;">star</span>
          <div class="profile-stat-value">${user.average_rating ?? 0}</div>
          <div class="profile-stat-label">Rating</div>
        </div>
        <div class="profile-stat">
          <span class="material-symbols-outlined" style="color:var(--success); font-size:20px;">speed</span>
          <div class="profile-stat-value">${user.response_rate ?? 0}%</div>
          <div class="profile-stat-label">Response</div>
        </div>
      </div>
      <div style="text-align:center; margin-top:16px; font-size:12px; color:var(--text-muted);">
        <span class="material-symbols-outlined" style="font-size:14px; vertical-align:middle;">calendar_today</span> Joined ${formatDate(user.created_at)}
      </div>
    `;
  } catch (err) {
    overlay.querySelector('.profile-modal').innerHTML = `
      <div style="text-align:center; padding:32px;">
        <span class="material-symbols-outlined" style="font-size:48px; color:var(--danger); opacity:0.5;">error</span>
        <h3 style="margin-top:12px;">Failed to load profile</h3>
        <p style="color:var(--text-muted); font-size:14px;">Could not fetch user #${userId}'s profile.</p>
        <button class="btn btn-outline" style="margin-top:16px;" onclick="this.closest('.profile-modal-overlay').classList.remove('show'); setTimeout(() => this.closest('.profile-modal-overlay').remove(), 300);">Close</button>
      </div>
    `;
  }
}

// ===== SERVICES PAGE =====
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

async function initServicesPage() {
  if (!Auth.requireAuth()) return;
  Sidebar.init();

  const searchInput = document.getElementById('service-search');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(() => loadServices(searchInput.value), 500));
  }

  await loadServices();
}

async function loadServices(searchQuery = '') {
  showLoading('services-table-body');
  const API_ROOT = API_BASE.replace('/admin', '');
  const SERVER_ROOT = API_BASE.replace('/api/admin', '');

  let url = `${API_ROOT}/services`;
  if (searchQuery) url += `?search=${encodeURIComponent(searchQuery)}`;

  try {
    const response = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
    const result = await response.json();
    const services = Array.isArray(result) ? result : (result?.data || []);

    const tableBody = document.getElementById('services-table-body');
    if (!tableBody) return;

    if (services.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" class="text-center text-muted" style="padding:40px;">No services found</td></tr>`;
      return;
    }

    tableBody.innerHTML = services.map(service => {
      let imgUrl = service.thumbnail;
      if (imgUrl && !imgUrl.startsWith('http')) {
        imgUrl = SERVER_ROOT + (imgUrl.startsWith('/') ? '' : '/') + imgUrl;
      }

      const imgHtml = imgUrl
        ? `<img src="${imgUrl}" alt="Thumbnail" style="width:48px;height:48px;object-fit:cover;border-radius:4px;">`
        : `<div style="width:48px;height:48px;background:var(--bg-input);border-radius:4px;display:flex;align-items:center;justify-content:center;"><span class="material-symbols-outlined" style="color:var(--text-muted);">image</span></div>`;

      return `
        <tr>
          <td>#${escapeHtml(String(service.id))}</td>
          <td>${imgHtml}</td>
          <td style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${escapeHtml(service.title || '')}">${escapeHtml(service.title || '—')}</td>
          <td>₹${escapeHtml(String(service.price || '0.00'))}</td>
          <td>${escapeHtml(String(service.delivery_time || '0'))} days</td>
          <td>${escapeHtml(service.category || '—')}</td>
          <td><a href="#" class="profile-link" onclick="showUserProfile(${service.seller_id}); return false;">${escapeHtml(service.seller_name || '—')}</a></td>
          <td><span class="material-symbols-outlined" style="font-size:16px;color:var(--warning);vertical-align:text-bottom;">star</span> ${service.average_rating || 0}</td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="deleteServiceFromList(${service.id})" style="padding:6px 12px;">
              <span class="material-symbols-outlined" style="font-size:16px;">delete</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    console.error('Failed to load services:', err);
    Toast.error('Failed to load services from server.');
  }
}

function deleteServiceFromList(serviceId) {
  Modal.show({
    title: 'Delete Service',
    message: `This will permanently delete service #${escapeHtml(serviceId)}. This action cannot be undone.`,
    icon: '<span class="material-symbols-outlined" style="font-size:32px;">delete_forever</span>',
    iconClass: 'danger',
    confirmText: 'Delete',
    onConfirm: async () => {
      const data = await API.delete(`/service/delete?id=${encodeURIComponent(serviceId)}`);

      if (data) {
        Toast.success(`Service #${serviceId} deleted successfully.`);
        await loadServices(document.getElementById('service-search')?.value);
      } else {
        Toast.error('Failed to delete service. Please check the ID.');
      }
    }
  });
}

// ===== CATEGORIES PAGE =====
function initCategoriesPage() {
  if (!Auth.requireAuth()) return;
  Sidebar.init();

  const createForm = document.getElementById('category-create-form');
  if (!createForm) return;

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('category-name-input');
    const submitBtn = document.getElementById('category-submit-btn');
    const categoryName = nameInput.value.trim();

    if (!categoryName) {
      Toast.error('Please enter a category name.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<div class="spinner sm" style="width:16px;height:16px;border-width:2px;"></div> Creating...';

    // The user specified this endpoint for creation
    const data = await API.post('/category/create', { name: categoryName });

    submitBtn.disabled = false;
    submitBtn.innerHTML = '➕ Create Category';

    // Handle reasonable success responses
    if (data && (data.success || data.message || data.id || data.name)) {
      Toast.success(`Category "${categoryName}" created successfully!`);
      nameInput.value = '';
      loadCategories(); // refresh list
    } else {
      Toast.error(data?.message || 'Failed to create category. Please try again.');
    }
  });

  // Attempt to load categories
  loadCategories();
}

async function loadCategories() {
  const tableBody = document.getElementById('categories-table-body');
  if (!tableBody) return;

  tableBody.innerHTML = `<tr><td class="text-center"><div class="spinner" style="margin: 0 auto;"></div></td></tr>`;

  try {
    // Fetch directly from the public GET categories API endpoint (just like Android does!)
    const API_ROOT = API_BASE.replace('/admin', '');
    const response = await fetch(`${API_ROOT}/categories`, { headers: { 'Content-Type': 'application/json' } });
    const result = await response.json();
    const categories = Array.isArray(result) ? result : (result?.data || []);

    if (categories.length === 0) {
      tableBody.innerHTML = `<tr><td class="text-center text-muted" style="padding:40px;">No categories exist yet.</td></tr>`;
      return;
    }

    tableBody.innerHTML = categories.map(cat => `
      <tr>
        <td>
          <div style="font-weight:600; color:var(--text-primary); margin-bottom: 2px;">
             ${escapeHtml(cat.name || 'Unnamed Category')}
          </div>
          <div style="font-size:12px; color:var(--text-muted);">
            Category ID: ${escapeHtml(String(cat.id || '-'))}
          </div>
        </td>
      </tr>
    `).join('');
  } catch (e) {
    console.error('Failed to load categories:', e);
    tableBody.innerHTML = `<tr><td class="text-center text-danger" style="padding:40px;">Failed to load categories from API.</td></tr>`;
  }
}
