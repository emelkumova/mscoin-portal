/* ============================================================
   MScoin Portal — учебный прототип.
   ============================================================ */

const KEYS = {
  users:        'mscoin_users',
  tts:          'mscoin_tts',
  transactions: 'mscoin_transactions',
  requests:     'mscoin_requests',
  notifications:'mscoin_notifications',
  audit:        'mscoin_audit',
  currentUser:  'mscoin_currentUser',
  seeded:       'mscoin_seeded'
};

/* ---------- утилиты ---------- */
function uid(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
function load(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function escapeHtml(s) {
  if (s === null || s === undefined) return '';
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- сид мок-данных ---------- */
function seedMockData() {
  const now = new Date();

  const tts = [
    { id: 'tt1', name: 'ТТ-01 «Центральный»' },
    { id: 'tt2', name: 'ТТ-02 «Северный»' },
    { id: 'tt3', name: 'ТТ-03 «Парковый»' }
  ];

  const users = [
    { id: 'u_admin', full_name: 'Администратор Системы', phone: '9000000001', password: 'admin123',   role: 'admin',    tt_id: null,  status: 'active', created_at: now.toISOString() },
    { id: 'u_mgr1',  full_name: 'Иванова Мария Петровна', phone: '9000000002', password: 'manager123', role: 'manager',  tt_id: 'tt1', status: 'active', created_at: now.toISOString() },
    { id: 'u_mgr2',  full_name: 'Сидоров Алексей Николаевич', phone: '9000000003', password: 'manager123', role: 'manager', tt_id: 'tt2', status: 'active', created_at: now.toISOString() },
    { id: 'u_e1', full_name: 'Петров Иван Сергеевич',         phone: '9000000010', password: 'user123', role: 'employee', tt_id: 'tt1', status: 'active', created_at: now.toISOString() },
    { id: 'u_e2', full_name: 'Смирнова Анна Олеговна',        phone: '9000000011', password: 'user123', role: 'employee', tt_id: 'tt1', status: 'active', created_at: now.toISOString() },
    { id: 'u_e3', full_name: 'Кузнецов Дмитрий Андреевич',    phone: '9000000012', password: 'user123', role: 'employee', tt_id: 'tt2', status: 'active', created_at: now.toISOString() },
    { id: 'u_e4', full_name: 'Фёдорова Ольга Викторовна',     phone: '9000000013', password: 'user123', role: 'employee', tt_id: 'tt2', status: 'active', created_at: now.toISOString() },
    { id: 'u_e5', full_name: 'Морозов Павел Игоревич',        phone: '9000000014', password: 'user123', role: 'employee', tt_id: 'tt3', status: 'active', created_at: now.toISOString() },
    { id: 'u_e6', full_name: 'Волкова Екатерина Максимовна',  phone: '9000000015', password: 'user123', role: 'employee', tt_id: 'tt3', status: 'active', created_at: now.toISOString() }
  ];

  const transactions = [];
  const employees = users.filter(u => u.role === 'employee');
  const accrualComments = ['Бонус за выполнение плана', 'Начисление за смену', 'Премия за KPI', 'Бонус за качество обслуживания', 'Начисление по итогам недели', 'Премия за наставничество'];
  let txId = 1;

  employees.forEach(emp => {
    transactions.push({
      id: 'tx' + (txId++),
      user_id: emp.id, type: 'accrual', amount: 1000,
      comment: 'Приветственный бонус', created_by: 'u_admin',
      created_at: new Date(now.getTime() - 88 * 86400000).toISOString()
    });
    const nAcc = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < nAcc; i++) {
      const daysAgo = Math.floor(Math.random() * 85) + 5;
      transactions.push({
        id: 'tx' + (txId++),
        user_id: emp.id, type: 'accrual',
        amount: (Math.floor(Math.random() * 10) + 2) * 50,
        comment: accrualComments[Math.floor(Math.random() * accrualComments.length)],
        created_by: 'u_admin',
        created_at: new Date(now.getTime() - daysAgo * 86400000).toISOString()
      });
    }
  });

  const requests = [];
  const reqStatuses = ['pending', 'pending', 'pending', 'approved', 'approved', 'approved', 'rejected', 'rejected', 'pending'];
  let reqId = 1;
  reqStatuses.forEach((st, idx) => {
    const emp = employees[idx % employees.length];
    const daysAgo = Math.floor(Math.random() * 30) + 1;
    const d = new Date(now.getTime() - daysAgo * 86400000);
    const reviewed = st !== 'pending';
    requests.push({
      id: 'req' + (reqId++),
      user_id: emp.id, tt_id: emp.tt_id,
      amount: (Math.floor(Math.random() * 4) + 1) * 50,
      receipt_number: 'ЧК-' + (10000 + Math.floor(Math.random() * 90000)),
      comment: 'Прошу списать коины на покупку',
      photo_name: idx % 2 === 0 ? 'receipt_' + idx + '.jpg' : '',
      status: st,
      rejection_reason: st === 'rejected' ? 'Нечитаемое фото чека. Прикрепите, пожалуйста, более чёткое.' : '',
      reviewed_by: reviewed ? 'u_mgr1' : null,
      reviewed_at: reviewed ? d.toISOString() : null,
      created_at: d.toISOString()
    });
  });

  requests.filter(r => r.status === 'approved').forEach(r => {
    transactions.push({
      id: 'tx' + (txId++),
      user_id: r.user_id, type: 'redemption', amount: -r.amount,
      comment: 'Списание по заявке ' + r.receipt_number,
      created_by: r.reviewed_by || 'u_mgr1',
      created_at: r.reviewed_at || r.created_at
    });
  });

  employees.forEach(emp => {
    const bal = transactions.filter(t => t.user_id === emp.id).reduce((s, t) => s + t.amount, 0);
    if (bal < 0) {
      transactions.push({
        id: 'tx' + (txId++),
        user_id: emp.id, type: 'accrual',
        amount: Math.abs(bal) + 500,
        comment: 'Корректировка баланса',
        created_by: 'u_admin',
        created_at: new Date(now.getTime() - 89 * 86400000).toISOString()
      });
    }
  });

  const notifications = [];
  let nId = 1;
  employees.forEach(emp => {
    requests.filter(r => r.user_id === emp.id).forEach(r => {
      notifications.push({
        id: 'n' + (nId++),
        user_id: emp.id, type: 'request',
        message:
          r.status === 'approved' ? `Ваша заявка на ${r.amount} MS_Coin одобрена` :
          r.status === 'rejected' ? `Заявка на ${r.amount} MS_Coin отклонена. Причина: ${r.rejection_reason}` :
                                    `Ваша заявка на ${r.amount} MS_Coin создана и отправлена на проверку`,
        is_read: Math.random() > 0.5,
        created_at: r.created_at
      });
    });
    for (let i = 0; i < 2; i++) {
      const daysAgo = Math.floor(Math.random() * 60) + 1;
      notifications.push({
        id: 'n' + (nId++),
        user_id: emp.id, type: 'accrual',
        message: 'Вам начислено ' + ((Math.floor(Math.random() * 5) + 2) * 50) + ' MS_Coin',
        is_read: Math.random() > 0.4,
        created_at: new Date(now.getTime() - daysAgo * 86400000).toISOString()
      });
    }
  });

  const audit_log = []; // Оставляем пустым, так как функционал аудита убран из UI

  save(KEYS.tts, tts);
  save(KEYS.users, users);
  save(KEYS.transactions, transactions);
  save(KEYS.requests, requests);
  save(KEYS.notifications, notifications);
  save(KEYS.audit, audit_log);
  save(KEYS.seeded, true);
}

/* ============================================================
   API-слой
   ============================================================ */
const api = {
  login(phone, password) {
    const users = load(KEYS.users) || [];
    const u = users.find(x => x.phone === phone && x.password === password);
    if (!u) return { error: 'Неверный номер телефона или пароль' };
    if (u.status === 'pending') return { error: 'Ваш аккаунт ожидает подтверждения администратором' };
    if (u.status === 'blocked') return { error: 'Аккаунт заблокирован. Обратитесь к администратору' };
    return { user: u };
  },

  register({ full_name, phone, password }) {
    const users = load(KEYS.users) || [];
    if (!full_name || !phone || !password) return { error: 'Заполните все поля' };
    if (users.find(u => u.phone === phone)) return { error: 'Пользователь с таким номером уже существует' };
    const u = {
      id: uid('u'), full_name, phone, password,
      role: 'employee', tt_id: null, status: 'pending',
      created_at: new Date().toISOString()
    };
    users.push(u);
    save(KEYS.users, users);
    return { user: u };
  },

  getUser(id) { return (load(KEYS.users) || []).find(u => u.id === id); },
  getUsers() { return load(KEYS.users) || []; },
  getTts() { return load(KEYS.tts) || []; },
  getTt(id) { return (load(KEYS.tts) || []).find(t => t.id === id); },

  getBalance(userId) {
    const txs = load(KEYS.transactions) || [];
    return txs.filter(t => t.user_id === userId).reduce((s, t) => s + t.amount, 0);
  },

  getTransactions(userId, filters = {}) {
    let txs = (load(KEYS.transactions) || []).filter(t => t.user_id === userId);
    if (filters.type && filters.type !== 'all') txs = txs.filter(t => t.type === filters.type);
    if (filters.from) txs = txs.filter(t => t.created_at >= filters.from);
    if (filters.to)   txs = txs.filter(t => t.created_at <= filters.to + 'T23:59:59');
    return txs.sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  getRequestsForUser(userId) {
    return (load(KEYS.requests) || [])
      .filter(r => r.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  getRequestsForTT(ttId, status) {
    let rs = (load(KEYS.requests) || []).filter(r => r.tt_id === ttId);
    if (status) rs = rs.filter(r => r.status === status);
    return rs.sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  getAllRequests() {
    return (load(KEYS.requests) || []).sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  getNotifications(userId) {
    return (load(KEYS.notifications) || [])
      .filter(n => n.user_id === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  markNotificationsRead(userId) {
    const ns = load(KEYS.notifications) || [];
    ns.forEach(n => { if (n.user_id === userId) n.is_read = true; });
    save(KEYS.notifications, ns);
  },

  addAudit(actorId, action, entity, entityId, details) {
    // Функция оставлена для совместимости, но UI аудита убран
  },

  createRequest(userId, { amount, receipt_number, comment, photo_name }) {
    const user = this.getUser(userId);
    if (!user) return { error: 'Пользователь не найден' };
    const reqs = load(KEYS.requests) || [];
    const req = {
      id: uid('req'),
      user_id: userId, tt_id: user.tt_id,
      amount: Number(amount), receipt_number,
      comment: comment || '', photo_name: photo_name || '',
      status: 'pending', rejection_reason: '',
      reviewed_by: null, reviewed_at: null,
      created_at: new Date().toISOString()
    };
    reqs.push(req);
    save(KEYS.requests, reqs);

    const ns = load(KEYS.notifications) || [];
    ns.push({
      id: uid('n'), user_id: userId, type: 'request',
      message: `Ваша заявка на ${amount} MS_Coin создана и отправлена на проверку`,
      is_read: false, created_at: new Date().toISOString()
    });
    save(KEYS.notifications, ns);

    return { request: req };
  },

  approveRequest(reqId, actorId) {
    const reqs = load(KEYS.requests) || [];
    const req = reqs.find(r => r.id === reqId);
    if (!req) return { error: 'Заявка не найдена' };
    if (req.status !== 'pending') return { error: 'Заявка уже обработана' };
    req.status = 'approved';
    req.reviewed_by = actorId;
    req.reviewed_at = new Date().toISOString();
    save(KEYS.requests, reqs);

    const txs = load(KEYS.transactions) || [];
    txs.push({
      id: uid('tx'), user_id: req.user_id, type: 'redemption',
      amount: -req.amount,
      comment: 'Списание по заявке ' + req.receipt_number,
      created_by: actorId, created_at: new Date().toISOString()
    });
    save(KEYS.transactions, txs);

    const ns = load(KEYS.notifications) || [];
    ns.push({
      id: uid('n'), user_id: req.user_id, type: 'request',
      message: `Ваша заявка на ${req.amount} MS_Coin одобрена`,
      is_read: false, created_at: new Date().toISOString()
    });
    save(KEYS.notifications, ns);

    return { request: req };
  },

  rejectRequest(reqId, actorId, reason) {
    if (!reason) return { error: 'Укажите причину отклонения' };
    const reqs = load(KEYS.requests) || [];
    const req = reqs.find(r => r.id === reqId);
    if (!req) return { error: 'Заявка не найдена' };
    if (req.status !== 'pending') return { error: 'Заявка уже обработана' };
    req.status = 'rejected';
    req.rejection_reason = reason;
    req.reviewed_by = actorId;
    req.reviewed_at = new Date().toISOString();
    save(KEYS.requests, reqs);

    const ns = load(KEYS.notifications) || [];
    ns.push({
      id: uid('n'), user_id: req.user_id, type: 'request',
      message: `Заявка на ${req.amount} MS_Coin отклонена. Причина: ${reason}`,
      is_read: false, created_at: new Date().toISOString()
    });
    save(KEYS.notifications, ns);

    return { request: req };
  },

  createUser(data, actorId) {
    const users = load(KEYS.users) || [];
    if (users.find(u => u.phone === data.phone)) return { error: 'Пользователь с таким телефоном уже существует' };
    const u = {
      id: uid('u'),
      full_name: data.full_name,
      phone: data.phone,
      password: data.password || 'changeme123',
      role: data.role || 'employee',
      tt_id: data.tt_id || null,
      status: data.status || 'active',
      created_at: new Date().toISOString()
    };
    users.push(u);
    save(KEYS.users, users);
    return { user: u };
  },

  updateUser(id, data, actorId) {
    const users = load(KEYS.users) || [];
    const u = users.find(x => x.id === id);
    if (!u) return { error: 'Пользователь не найден' };
    Object.assign(u, data);
    save(KEYS.users, users);
    return { user: u };
  },

  deleteUser(id, actorId) {
    if (id === actorId) return { error: 'Нельзя удалить самого себя' };
    let users = load(KEYS.users) || [];
    const u = users.find(x => x.id === id);
    if (!u) return { error: 'Пользователь не найден' };
    users = users.filter(x => x.id !== id);
    save(KEYS.users, users);
    return { ok: true };
  },

  changeBalance(userId, amount, comment, actorId) {
    const u = this.getUser(userId);
    if (!u) return { error: 'Пользователь не найден' };
    const amt = Number(amount);
    if (!amt || isNaN(amt)) return { error: 'Некорректная сумма' };
    const type = amt > 0 ? 'accrual' : 'adjustment';
    const txs = load(KEYS.transactions) || [];
    txs.push({
      id: uid('tx'), user_id: userId, type, amount: amt,
      comment: comment || (amt > 0 ? 'Ручное начисление' : 'Ручное списание'),
      created_by: actorId, created_at: new Date().toISOString()
    });
    save(KEYS.transactions, txs);

    const ns = load(KEYS.notifications) || [];
    ns.push({
      id: uid('n'), user_id: userId, type,
      message: amt > 0
        ? `Вам начислено ${amt} MS_Coin`
        : `С вашего баланса списано ${Math.abs(amt)} MS_Coin`,
      is_read: false, created_at: new Date().toISOString()
    });
    save(KEYS.notifications, ns);

    return { ok: true };
  },

  createTt(name, actorId) {
    const tts = load(KEYS.tts) || [];
    const t = { id: uid('tt'), name };
    tts.push(t);
    save(KEYS.tts, tts);
    return { tt: t };
  },
  updateTt(id, name, actorId) {
    const tts = load(KEYS.tts) || [];
    const t = tts.find(x => x.id === id);
    if (!t) return { error: 'ТТ не найдена' };
    t.name = name;
    save(KEYS.tts, tts);
    return { tt: t };
  },
  deleteTt(id, actorId) {
    const users = load(KEYS.users) || [];
    if (users.some(u => u.tt_id === id)) return { error: 'К ТТ привязаны пользователи' };
    let tts = load(KEYS.tts) || [];
    tts = tts.filter(x => x.id !== id);
    save(KEYS.tts, tts);
    return { ok: true };
  }
};

/* ============================================================
   Аутентификация
   ============================================================ */
const auth = {
  currentUser: null,

  init() {
    const cur = load(KEYS.currentUser);
    if (cur) {
      const u = api.getUser(cur.id);
      if (u && u.status === 'active') {
        this.currentUser = u;
        return true;
      }
    }
    return false;
  },

  login() {
    const phone = document.getElementById('login-phone').value.trim();
    const password = document.getElementById('login-password').value;
    const err = document.getElementById('login-error');
    err.textContent = '';
    if (!phone || !password) { err.textContent = 'Введите телефон и пароль'; return; }
    const res = api.login(phone, password);
    if (res.error) { err.textContent = res.error; return; }
    this.currentUser = res.user;
    save(KEYS.currentUser, { id: res.user.id });
    router.goByRole(res.user);
  },

  register() {
    const name = document.getElementById('reg-name').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const p1 = document.getElementById('reg-password').value;
    const p2 = document.getElementById('reg-password2').value;
    const err = document.getElementById('reg-error');
    err.textContent = '';
    if (!name || !phone || !p1) { err.textContent = 'Заполните все поля'; return; }
    if (p1 !== p2) { err.textContent = 'Пароли не совпадают'; return; }
    if (p1.length < 5) { err.textContent = 'Пароль должен содержать минимум 5 символов'; return; }
    const res = api.register({ full_name: name, phone, password: p1 });
    if (res.error) { err.textContent = res.error; return; }
    document.getElementById('reg-name').value = '';
    document.getElementById('reg-phone').value = '';
    document.getElementById('reg-password').value = '';
    document.getElementById('reg-password2').value = '';
    alert('Регистрация успешна!\nВаш аккаунт ожидает подтверждения администратором.');
    router.show('login-window');
  },

  logout() {
    this.currentUser = null;
    localStorage.removeItem(KEYS.currentUser);
    document.getElementById('login-phone').value = '';
    document.getElementById('login-password').value = '';
    document.getElementById('login-error').textContent = '';
    router.show('login-window');
  }
};

/* ============================================================
   Роутер
   ============================================================ */
const router = {
  show(id) {
    document.querySelectorAll('.window').forEach(w => w.style.display = 'none');
    const el = document.getElementById(id);
    if (el) el.style.display = 'block';
    window.scrollTo(0, 0);
  },

  goByRole(user) {
    if (user.role === 'admin') {
      router.show('admin-window');
      ui.setAdminTab('users');
    } else if (user.role === 'manager') {
      router.show('manager-window');
      ui.setManagerTab('pending');
    } else {
      router.show('employee-window');
      ui.renderEmployee();
    }
  }
};

/* ============================================================
   UI
   ============================================================ */
const ui = {
  managerTab: 'pending',
  adminTab: 'users',
  employeeTab: 'history',
  employeeFilters: { type: 'all', from: '', to: '' },
  selectedPhotoName: '',

  escapeHtml: escapeHtml,
  statusBadge(status) {
    const map = { pending: 'На проверке', approved: 'Одобрена', rejected: 'Отклонена' };
    return `<span class="badge badge-${status}">${map[status] || status}</span>`;
  },
  userStatusBadge(status) {
    const map = { active: 'Активен', pending: 'Ожидает', blocked: 'Заблокирован' };
    return `<span class="badge badge-user-${status}">${map[status] || status}</span>`;
  },
  roleLabel(role) {
    return { employee: 'Сотрудник', manager: 'Менеджер', admin: 'Администратор' }[role] || role;
  },

  openModal(title, bodyHtml, buttons) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    const footer = document.getElementById('modal-footer');
    footer.innerHTML = '';
    buttons.forEach(b => {
      const btn = document.createElement('button');
      btn.className = 'button ' + (b.class || '');
      btn.textContent = b.label;
      btn.addEventListener('click', b.onclick);
      footer.appendChild(btn);
    });
    document.getElementById('modal-overlay').classList.add('active');
  },
  closeModal() { document.getElementById('modal-overlay').classList.remove('active'); },

  /* ============================================
     СОТРУДНИК
     ============================================ */
  setEmployeeTab(tab) {
    this.employeeTab = tab;
    document.querySelectorAll('.emp-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === tab);
    });
    this.renderEmployee();
  },

  setEmployeeFilter(key, value) {
    this.employeeFilters[key] = value;
    this.renderEmployee();
  },

  renderEmployee() {
    const u = auth.currentUser;
    if (!u) return;

    document.getElementById('emp-name').textContent = u.full_name;
    const bal = api.getBalance(u.id);
    document.getElementById('emp-balance-num').textContent = bal.toLocaleString('ru-RU');

    const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString();
    const allTxs = api.getTransactions(u.id);
    const delta = allTxs.filter(t => t.created_at >= monthAgo).reduce((s, t) => s + t.amount, 0);
    const deltaEl = document.getElementById('emp-delta');
    if (delta > 0)      deltaEl.innerHTML = `<span class="delta-positive">▲ +${delta.toLocaleString('ru-RU')} за 30 дней</span>`;
    else if (delta < 0) deltaEl.innerHTML = `<span class="delta-negative">▼ ${delta.toLocaleString('ru-RU')} за 30 дней</span>`;
    else                deltaEl.innerHTML = `<span class="delta-neutral">Без изменений за 30 дней</span>`;

    const requests = api.getRequestsForUser(u.id);
    const pending = requests.filter(r => r.status === 'pending').length;
    const notifs = api.getNotifications(u.id);
    const unread = notifs.filter(n => !n.is_read).length;
    const reqBadge = document.getElementById('req-badge');
    const notifBadge = document.getElementById('notif-badge');
    if (reqBadge) { reqBadge.textContent = pending; reqBadge.style.display = pending ? 'inline-flex' : 'none'; }
    if (notifBadge) { notifBadge.textContent = unread; notifBadge.style.display = unread ? 'inline-flex' : 'none'; }

    document.querySelectorAll('.emp-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === this.employeeTab);
    });

    const panel = document.getElementById('emp-tab-panel');
    if (!panel) return;
    if (this.employeeTab === 'history')            this.renderEmployeeHistory(panel, u);
    else if (this.employeeTab === 'requests')      this.renderEmployeeRequests(panel, u);
    else if (this.employeeTab === 'notifications') this.renderEmployeeNotifications(panel, u);
  },

  renderEmployeeHistory(panel, user) {
    const f = this.employeeFilters;
    const txs = api.getTransactions(user.id, f);
    panel.innerHTML = `
      <div class="filters-bar">
        <select class="filter-input" onchange="ui.setEmployeeFilter('type', this.value)">
          <option value="all" ${f.type === 'all' ? 'selected' : ''}>Все типы</option>
          <option value="accrual" ${f.type === 'accrual' ? 'selected' : ''}>Начисления</option>
          <option value="redemption" ${f.type === 'redemption' ? 'selected' : ''}>Списания</option>
          <option value="adjustment" ${f.type === 'adjustment' ? 'selected' : ''}>Корректировки</option>
        </select>
        <label class="filter-date">С <input type="date" class="filter-input" value="${f.from}" onchange="ui.setEmployeeFilter('from', this.value)"></label>
        <label class="filter-date">По <input type="date" class="filter-input" value="${f.to}" onchange="ui.setEmployeeFilter('to', this.value)"></label>
        <span class="filter-count">Найдено: <b>${txs.length}</b></span>
      </div>
      ${txs.length === 0
        ? '<div class="empty-state">Операций не найдено</div>'
        : `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Дата</th><th>Тип</th><th>Сумма</th><th>Комментарий</th><th>Кто создал</th></tr></thead>
            <tbody>${txs.map(t => {
              const creator = api.getUser(t.created_by);
              const typeLabel = t.type === 'accrual' ? 'Начисление'
                              : t.type === 'redemption' ? 'Списание' : 'Корректировка';
              return `<tr>
                <td class="col-date">${fmtDate(t.created_at)}</td>
                <td><span class="type-badge type-${t.type}">${typeLabel}</span></td>
                <td class="${t.amount >= 0 ? 'positive' : 'negative'}">${t.amount > 0 ? '+' : ''}${t.amount.toLocaleString('ru-RU')}</td>
                <td>${escapeHtml(t.comment)}</td>
                <td class="col-muted">${escapeHtml(creator ? creator.full_name : '—')}</td>
              </tr>`;
            }).join('')}</tbody>
          </table></div>`}`;
  },

  renderEmployeeRequests(panel, user) {
    const reqs = api.getRequestsForUser(user.id);
    if (reqs.length === 0) {
      panel.innerHTML = '<div class="empty-state">Заявок пока нет. Нажмите «Создать заявку», чтобы отправить первую.</div>';
      return;
    }
    panel.innerHTML = `<div class="table-wrap"><table class="data-table">
      <thead><tr><th>Дата</th><th>Сумма</th><th>ТТ</th><th>Чек</th><th>Статус</th><th>Причина</th></tr></thead>
      <tbody>${reqs.map(r => {
        const tt = api.getTt(r.tt_id);
        return `<tr>
          <td class="col-date">${fmtDate(r.created_at)}</td>
          <td class="negative">${r.amount.toLocaleString('ru-RU')}</td>
          <td>${escapeHtml(tt ? tt.name : '—')}</td>
          <td>${escapeHtml(r.receipt_number)}</td>
          <td>${this.statusBadge(r.status)}</td>
          <td class="col-muted">${escapeHtml(r.rejection_reason || '—')}</td>
        </tr>`;
      }).join('')}</tbody></table></div>`;
  },

  renderEmployeeNotifications(panel, user) {
    const notifs = api.getNotifications(user.id);
    if (notifs.length === 0) {
      panel.innerHTML = '<div class="empty-state">Уведомлений нет</div>';
      return;
    }
    panel.innerHTML = `
      <div class="notif-toolbar">
        <button class="button btn-outline btn-inline" onclick="ui.markAllRead()">Прочитать все</button>
      </div>
      <div class="notif-list">
        ${notifs.map(n => `
          <div class="notif-item ${n.is_read ? '' : 'unread'}">
            <div class="notif-dot"></div>
            <div class="notif-body">
              <div class="notif-text">${escapeHtml(n.message)}</div>
              <div class="notif-date">${fmtDate(n.created_at)}</div>
            </div>
          </div>
        `).join('')}
      </div>`;
  },

  markAllRead() {
    if (!auth.currentUser) return;
    api.markNotificationsRead(auth.currentUser.id);
    this.renderEmployee();
  },

  /* ============================================
     ФОРМА ЗАЯВКИ
     ============================================ */
  prepareRequestForm() {
    const u = auth.currentUser;
    if (!u) return;
    const tt = api.getTt(u.tt_id);
    const sel = document.getElementById('req-tt');
    sel.innerHTML = '';
    const opt = document.createElement('option');
    opt.value = u.tt_id || '';
    opt.textContent = tt ? tt.name : '—';
    sel.appendChild(opt);

    const bal = api.getBalance(u.id);
    document.getElementById('req-amount').value = '';
    document.getElementById('req-amount').max = bal;
    document.getElementById('req-receipt').value = '';
    document.getElementById('req-comment').value = '';
    document.getElementById('req-photo').value = '';
    document.getElementById('req-preview').innerHTML = '';
    document.getElementById('req-amount-err').textContent = '';
    document.getElementById('req-receipt-err').textContent = '';
    document.getElementById('req-photo-err').textContent = '';
    document.getElementById('req-error').textContent = '';
    this.selectedPhotoName = '';
  },

  onPhotoSelected(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('req-preview');
    preview.innerHTML = '';
    if (!file) { this.selectedPhotoName = ''; return; }
    this.selectedPhotoName = file.name;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = document.createElement('img');
      img.src = ev.target.result;
      img.className = 'photo-preview';
      preview.appendChild(img);
    };
    reader.readAsDataURL(file);
  },

  submitRequest() {
    const u = auth.currentUser;
    if (!u) return;
    const amount = Number(document.getElementById('req-amount').value);
    const receipt = document.getElementById('req-receipt').value.trim();
    const comment = document.getElementById('req-comment').value.trim();
    const balance = api.getBalance(u.id);

    document.getElementById('req-amount-err').textContent = '';
    document.getElementById('req-receipt-err').textContent = '';
    document.getElementById('req-photo-err').textContent = '';
    document.getElementById('req-error').textContent = '';

    let ok = true;
    if (!amount || amount < 1) {
      document.getElementById('req-amount-err').textContent = 'Сумма должна быть больше 0'; ok = false;
    } else if (amount > balance) {
      document.getElementById('req-amount-err').textContent = `Недостаточно средств. Доступно: ${balance}`; ok = false;
    }
    if (!receipt) { document.getElementById('req-receipt-err').textContent = 'Укажите номер чека'; ok = false; }
    if (!this.selectedPhotoName) { document.getElementById('req-photo-err').textContent = 'Прикрепите фото чека'; ok = false; }
    if (!ok) return;

    const res = api.createRequest(u.id, {
      amount, receipt_number: receipt,
      comment, photo_name: this.selectedPhotoName
    });
    if (res.error) { document.getElementById('req-error').textContent = res.error; return; }

    router.show('employee-window');
    ui.renderEmployee();
  },

  /* ============================================
     МЕНЕДЖЕР
     ============================================ */
  setManagerTab(tab) {
    this.managerTab = tab;
    document.querySelectorAll('#manager-window .tab').forEach(t => {
      t.classList.toggle('active', t.dataset.status === tab);
    });
    this.renderManager();
  },

  renderManager() {
    const u = auth.currentUser;
    if (!u || u.role !== 'manager') return;
    const tt = api.getTt(u.tt_id);
    document.getElementById('mgr-tt').textContent = tt ? tt.name : '—';

    const all = api.getRequestsForTT(u.tt_id);
    const pending = all.filter(r => r.status === 'pending').length;
    const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString();
    const approvedMonth = all.filter(r => r.status === 'approved' && r.reviewed_at && r.reviewed_at >= monthAgo);
    const sumApproved = approvedMonth.reduce((s, r) => s + r.amount, 0);

    document.getElementById('mgr-stats').innerHTML = `
      <div class="stat-card"><div class="stat-value">${all.length}</div><div class="stat-label">Всего заявок</div></div>
      <div class="stat-card"><div class="stat-value">${pending}</div><div class="stat-label">На проверке</div></div>
      <div class="stat-card"><div class="stat-value">${approvedMonth.length}</div><div class="stat-label">Одобрено за месяц</div></div>
      <div class="stat-card"><div class="stat-value">${sumApproved.toLocaleString('ru-RU')}</div><div class="stat-label">Списано за месяц</div></div>`;

    const reqs = api.getRequestsForTT(u.tt_id, this.managerTab);
    const container = document.getElementById('mgr-requests');
    container.innerHTML = '';
    if (reqs.length === 0) {
      container.innerHTML = '<div class="empty-state">Заявок нет</div>';
      return;
    }
    reqs.forEach(r => container.appendChild(this.buildRequestCard(r, true)));
  },

  buildRequestCard(r, showTT) {
    const emp = api.getUser(r.user_id);
    const tt = api.getTt(r.tt_id);
    const card = document.createElement('div');
    card.className = 'request-card';
    card.innerHTML = `
      <div class="req-head">
        <div class="req-emp">${escapeHtml(emp ? emp.full_name : '—')}${showTT && tt ? `<br><small>${escapeHtml(tt.name)}</small>` : ''}</div>
        ${this.statusBadge(r.status)}
      </div>
      <div class="req-row"><span>Сумма:</span> <b>${r.amount} MS_Coin</b></div>
      <div class="req-row"><span>Чек:</span> ${escapeHtml(r.receipt_number)}</div>
      <div class="req-row"><span>Дата:</span> ${fmtDate(r.created_at)}</div>
      ${r.comment ? `<div class="req-row"><span>Комментарий:</span> ${escapeHtml(r.comment)}</div>` : ''}
      ${r.photo_name ? `<div class="req-row"><span>Фото:</span> ${escapeHtml(r.photo_name)}</div>` : ''}
      ${r.status === 'rejected' && r.rejection_reason ? `<div class="req-row req-reason"><span>Причина:</span> ${escapeHtml(r.rejection_reason)}</div>` : ''}
      ${r.status === 'pending' ? `<div class="req-actions">
        <button class="button btn-green" onclick="ui.approveRequest('${r.id}')">Одобрить</button>
        <button class="button btn-red" onclick="ui.openRejectModal('${r.id}')">Отклонить</button>
      </div>` : ''}`;
    return card;
  },

  approveRequest(id) {
    const actor = auth.currentUser;
    if (!actor) return;
    const res = api.approveRequest(id, actor.id);
    if (res.error) { alert(res.error); return; }
    this.refreshAfterRequestAction();
  },

  openRejectModal(id) {
    this.openModal('Причина отклонения', `
      <label class="field-label">Укажите причину</label>
      <textarea id="reject-reason" class="input-field" rows="4"></textarea>
      <div id="reject-err" class="error-message field-error"></div>
    `, [
      { label: 'Отмена', onclick: () => this.closeModal(), class: 'btn-gray' },
      { label: 'Отклонить', onclick: () => this.confirmReject(id), class: 'btn-red' }
    ]);
  },

  confirmReject(id) {
    const reason = document.getElementById('reject-reason').value.trim();
    const err = document.getElementById('reject-err');
    err.textContent = '';
    if (!reason) { err.textContent = 'Укажите причину'; return; }
    const actor = auth.currentUser;
    const res = api.rejectRequest(id, actor.id, reason);
    if (res.error) { err.textContent = res.error; return; }
    this.closeModal();
    this.refreshAfterRequestAction();
  },

  refreshAfterRequestAction() {
    const role = auth.currentUser ? auth.currentUser.role : null;
    if (role === 'admin') this.renderAdmin(this.adminTab);
    else if (role === 'manager') this.renderManager();
  },

  /* ============================================
     АДМИНИСТРАТОР
     ============================================ */
  setAdminTab(tab) {
    if (!auth.currentUser || auth.currentUser.role !== 'admin') {
      console.warn('Доступ запрещён: недостаточно прав');
      return;
    }
    this.adminTab = tab;
    document.querySelectorAll('.side-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.section === tab);
    });
    this.renderAdmin(tab);
  },

  renderAdmin(tab) {
    if (!auth.currentUser || auth.currentUser.role !== 'admin') {
      console.warn('Доступ запрещён: недостаточно прав');
      return;
    }
    const main = document.getElementById('admin-main');
    if (tab === 'users')         this.renderAdminUsers(main);
    else if (tab === 'requests') this.renderAdminRequests(main);
    else if (tab === 'tts')      this.renderAdminTts(main);
    else if (tab === 'reports')  this.renderAdminReports(main);
    // Секция 'audit' полностью удалена
  },

  renderAdminUsers(main) {
    const roleFilter = (main.querySelector('#users-role-filter') || {}).value || 'all';
    const statusFilter = (main.querySelector('#users-status-filter') || {}).value || 'all';
    const ttFilter = (main.querySelector('#users-tt-filter') || {}).value || 'all';
    
    const all = api.getUsers();
    const tts = api.getTts();
    
    let filtered = all;
    if (roleFilter !== 'all') filtered = filtered.filter(u => u.role === roleFilter);
    if (statusFilter !== 'all') filtered = filtered.filter(u => u.status === statusFilter);
    if (ttFilter !== 'all') filtered = filtered.filter(u => u.tt_id === ttFilter);

    main.innerHTML = `
      <h2>Пользователи</h2>
      <div class="toolbar">
        <select id="users-role-filter" class="input-field" onchange="ui.renderAdmin('users')">
          <option value="all">Все роли</option>
          <option value="employee" ${roleFilter==='employee'?'selected':''}>Сотрудники</option>
          <option value="manager"  ${roleFilter==='manager'?'selected':''}>Менеджеры</option>
          <option value="admin"    ${roleFilter==='admin'?'selected':''}>Администраторы</option>
        </select>
        <select id="users-tt-filter" class="input-field" onchange="ui.renderAdmin('users')">
          <option value="all">Все ТТ</option>
          ${tts.map(t => `<option value="${t.id}" ${ttFilter===t.id?'selected':''}>${escapeHtml(t.name)}</option>`).join('')}
        </select>
        <select id="users-status-filter" class="input-field" onchange="ui.renderAdmin('users')">
          <option value="all">Все статусы</option>
          <option value="active"  ${statusFilter==='active'?'selected':''}>Активные</option>
          <option value="pending" ${statusFilter==='pending'?'selected':''}>Ожидают</option>
          <option value="blocked" ${statusFilter==='blocked'?'selected':''}>Заблокированные</option>
        </select>
        <button class="button btn-inline" onclick="ui.openUserModal()">+ Добавить</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>ФИО</th><th>Телефон</th><th>Роль</th><th>ТТ</th><th>Статус</th><th style="text-align:right;">Действия</th></tr></thead>
          <tbody>
            ${filtered.length === 0 ? '<tr><td colspan="6" class="empty-cell">Нет пользователей</td></tr>' : filtered.map(u => {
              const tt = tts.find(t => t.id === u.tt_id);
              return `<tr>
                <td>${escapeHtml(u.full_name)}</td>
                <td>${escapeHtml(u.phone)}</td>
                <td>${this.roleLabel(u.role)}</td>
                <td>${escapeHtml(tt ? tt.name : '—')}</td>
                <td>${this.userStatusBadge(u.status)}</td>
                <td>
                  <div class="action-group" style="justify-content: flex-end;">
                    ${u.status === 'pending' ? `<button class="action-btn act-approve" onclick="ui.confirmUser('${u.id}')" data-tooltip="Подтвердить">✓</button>` : ''}
                    <button class="action-btn act-balance" onclick="ui.openBalanceModal('${u.id}')" data-tooltip="Баланс">₽</button>
                    <button class="action-btn act-edit" onclick="ui.openUserModal('${u.id}')" data-tooltip="Изменить">✎</button>
                    <button class="action-btn act-delete" onclick="ui.confirmDeleteUser('${u.id}')" data-tooltip="Удалить">🗑</button>
                  </div>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  },

  confirmUser(id) {
    const res = api.updateUser(id, { status: 'active' }, auth.currentUser.id);
    if (res.error) { alert(res.error); return; }
    this.renderAdmin('users');
  },

  openUserModal(id) {
    const isEdit = !!id;
    const u = isEdit ? api.getUser(id) : null;
    const tts = api.getTts();
    this.openModal(isEdit ? 'Редактировать пользователя' : 'Новый пользователь', `
      <label class="field-label">ФИО</label>
      <input type="text" id="um-name" class="input-field" value="${isEdit ? escapeHtml(u.full_name) : ''}">
      <label class="field-label">Телефон</label>
      <input type="tel" id="um-phone" class="input-field" value="${isEdit ? escapeHtml(u.phone) : ''}">
      <label class="field-label">Пароль ${isEdit ? '(пусто — не менять)' : ''}</label>
      <input type="text" id="um-password" class="input-field" value="">
      <label class="field-label">Роль</label>
      <select id="um-role" class="input-field">
        <option value="employee" ${isEdit && u.role==='employee'?'selected':''}>Сотрудник</option>
        <option value="manager"  ${isEdit && u.role==='manager'?'selected':''}>Менеджер</option>
        <option value="admin"    ${isEdit && u.role==='admin'?'selected':''}>Администратор</option>
      </select>
      <label class="field-label">Торговая точка</label>
      <select id="um-tt" class="input-field">
        <option value="">— не привязан —</option>
        ${tts.map(t => `<option value="${t.id}" ${isEdit && u.tt_id===t.id?'selected':''}>${escapeHtml(t.name)}</option>`).join('')}
      </select>
      <label class="field-label">Статус</label>
      <select id="um-status" class="input-field">
        <option value="active"  ${isEdit && u.status==='active'?'selected':''}>Активен</option>
        <option value="pending" ${isEdit && u.status==='pending'?'selected':''}>Ожидает</option>
        <option value="blocked" ${isEdit && u.status==='blocked'?'selected':''}>Заблокирован</option>
      </select>
      <div id="um-err" class="error-message field-error"></div>
    `, [
      { label: 'Отмена', onclick: () => this.closeModal(), class: 'btn-gray' },
      { label: 'Сохранить', onclick: () => this.saveUser(id || null), class: '' }
    ]);
  },

  saveUser(id) {
    const name = document.getElementById('um-name').value.trim();
    const phone = document.getElementById('um-phone').value.trim();
    const password = document.getElementById('um-password').value;
    const role = document.getElementById('um-role').value;
    const tt = document.getElementById('um-tt').value || null;
    const status = document.getElementById('um-status').value;
    const err = document.getElementById('um-err');
    err.textContent = '';
    if (!name || !phone) { err.textContent = 'Заполните ФИО и телефон'; return; }
    if (!id && !password) { err.textContent = 'Укажите пароль для нового пользователя'; return; }

    const actor = auth.currentUser;
    let res;
    if (id) {
      const data = { full_name: name, phone, role, tt_id: tt, status };
      if (password) data.password = password;
      res = api.updateUser(id, data, actor.id);
    } else {
      res = api.createUser({ full_name: name, phone, password, role, tt_id: tt, status }, actor.id);
    }
    if (res.error) { err.textContent = res.error; return; }
    this.closeModal();
    this.renderAdmin('users');
  },

  openBalanceModal(id) {
    const u = api.getUser(id);
    if (!u) return;
    this.openModal('Начислить / списать — ' + u.full_name, `
      <p style="margin-top:0;font-size:13px;color:#666;">Текущий баланс: <b>${api.getBalance(id)} MS_Coin</b></p>
      <label class="field-label">Сумма (положительная — начисление, отрицательная — списание)</label>
      <input type="number" id="bm-amount" class="input-field" value="100">
      <label class="field-label">Комментарий</label>
      <input type="text" id="bm-comment" class="input-field" value="">
      <div id="bm-err" class="error-message field-error"></div>
    `, [
      { label: 'Отмена', onclick: () => this.closeModal(), class: 'btn-gray' },
      { label: 'Применить', onclick: () => this.saveBalance(id), class: '' }
    ]);
  },

  saveBalance(id) {
    const amount = Number(document.getElementById('bm-amount').value);
    const comment = document.getElementById('bm-comment').value.trim();
    const err = document.getElementById('bm-err');
    err.textContent = '';
    if (!amount || isNaN(amount)) { err.textContent = 'Некорректная сумма'; return; }
    const res = api.changeBalance(id, amount, comment, auth.currentUser.id);
    if (res.error) { err.textContent = res.error; return; }
    this.closeModal();
    this.renderAdmin('users');
  },

  confirmDeleteUser(id) {
    const u = api.getUser(id);
    if (!u) return;
    if (!confirm(`Удалить пользователя ${u.full_name}?`)) return;
    const res = api.deleteUser(id, auth.currentUser.id);
    if (res.error) { alert(res.error); return; }
    this.renderAdmin('users');
  },

  renderAdminRequests(main) {
    const statusF = (main.querySelector('#ar-status') || {}).value || 'all';
    const ttF = (main.querySelector('#ar-tt') || {}).value || 'all';
    const tts = api.getTts();
    let filtered = api.getAllRequests();
    if (statusF !== 'all') filtered = filtered.filter(r => r.status === statusF);
    if (ttF !== 'all') filtered = filtered.filter(r => r.tt_id === ttF);

    main.innerHTML = `
      <h2>Все заявки</h2>
      <div class="toolbar">
        <select id="ar-status" class="input-field" onchange="ui.renderAdmin('requests')">
          <option value="all">Все статусы</option>
          <option value="pending"  ${statusF==='pending'?'selected':''}>На проверке</option>
          <option value="approved" ${statusF==='approved'?'selected':''}>Одобренные</option>
          <option value="rejected" ${statusF==='rejected'?'selected':''}>Отклонённые</option>
        </select>
        <select id="ar-tt" class="input-field" onchange="ui.renderAdmin('requests')">
          <option value="all">Все ТТ</option>
          ${tts.map(t => `<option value="${t.id}" ${ttF===t.id?'selected':''}>${escapeHtml(t.name)}</option>`).join('')}
        </select>
      </div>
      <div class="requests-grid">
        ${filtered.length === 0 ? '<div class="empty-state">Нет заявок</div>' : filtered.map(r => {
          const wrap = document.createElement('div');
          wrap.appendChild(this.buildRequestCard(r, true));
          return wrap.innerHTML;
        }).join('')}
      </div>`;
  },

  renderAdminTts(main) {
    const tts = api.getTts();
    main.innerHTML = `
      <h2>Торговые точки</h2>
      <div class="toolbar">
        <button class="button btn-inline" onclick="ui.openTtModal()">+ Добавить ТТ</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Название</th><th>ID</th><th>Действия</th></tr></thead>
          <tbody>
            ${tts.length === 0 ? '<tr><td colspan="3" class="empty-cell">Нет ТТ</td></tr>' : tts.map(t => `
              <tr>
                <td>${escapeHtml(t.name)}</td>
                <td>${escapeHtml(t.id)}</td>
                <td class="actions-cell">
                  <button class="mini-btn" onclick="ui.openTtModal('${t.id}')">Изменить</button>
                  <button class="mini-btn btn-red" onclick="ui.confirmDeleteTt('${t.id}')">Удалить</button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  },

  openTtModal(id) {
    const isEdit = !!id;
    const t = isEdit ? api.getTt(id) : null;
    this.openModal(isEdit ? 'Изменить ТТ' : 'Новая ТТ', `
      <label class="field-label">Название</label>
      <input type="text" id="tt-name" class="input-field" value="${isEdit ? escapeHtml(t.name) : ''}">
      <div id="tt-err" class="error-message field-error"></div>
    `, [
      { label: 'Отмена', onclick: () => this.closeModal(), class: 'btn-gray' },
      { label: 'Сохранить', onclick: () => this.saveTt(id || null), class: '' }
    ]);
  },

  saveTt(id) {
    const name = document.getElementById('tt-name').value.trim();
    const err = document.getElementById('tt-err');
    err.textContent = '';
    if (!name) { err.textContent = 'Введите название'; return; }
    let res = id ? api.updateTt(id, name, auth.currentUser.id)
                 : api.createTt(name, auth.currentUser.id);
    if (res.error) { err.textContent = res.error; return; }
    this.closeModal();
    this.renderAdmin('tts');
  },

  confirmDeleteTt(id) {
    if (!confirm('Удалить ТТ?')) return;
    const res = api.deleteTt(id, auth.currentUser.id);
    if (res.error) { alert(res.error); return; }
    this.renderAdmin('tts');
  },

  renderAdminReports(main) {
    const from = (main.querySelector('#rep-from') || {}).value || '';
    const to   = (main.querySelector('#rep-to')   || {}).value || '';
    main.innerHTML = `
      <h2>Отчёты</h2>
      <div class="toolbar">
        <label class="field-label-inline">С <input type="date" id="rep-from" class="input-field" value="${from}" onchange="ui.renderAdmin('reports')"></label>
        <label class="field-label-inline">По <input type="date" id="rep-to" class="input-field" value="${to}" onchange="ui.renderAdmin('reports')"></label>
        <button class="button btn-inline" onclick="ui.exportCsv()">Экспорт CSV</button>
        <button class="button btn-inline" onclick="ui.exportPdf()">Экспорт PDF</button>
      </div>
      <div id="report-preview"></div>`;
    this.renderReportPreview();
  },

  getReportData() {
    const from = (document.getElementById('rep-from') || {}).value || '';
    const to   = (document.getElementById('rep-to')   || {}).value || '';
    let txs = load(KEYS.transactions) || [];
    if (from) txs = txs.filter(t => t.created_at >= from);
    if (to)   txs = txs.filter(t => t.created_at <= to + 'T23:59:59');

    const totalAccrual    = txs.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const totalRedemption = txs.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0);
    const balance = txs.reduce((s, t) => s + t.amount, 0);

    const allUsers = api.getUsers();
    const userStatsMap = {};
    allUsers.forEach(u => {
      if (u.role !== 'admin') {
        const tt = api.getTt(u.tt_id);
        const uTxs = txs.filter(t => t.user_id === u.id);
        userStatsMap[u.id] = {
          user: u,
          ttName: tt ? tt.name : '—',
          accrual: uTxs.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0),
          redemption: Math.abs(uTxs.filter(t => t.amount < 0).reduce((s, t) => s + t.amount, 0)),
          balance: uTxs.reduce((s, t) => s + t.amount, 0),
          opsCount: uTxs.length
        };
      }
    });

    const fullList = Object.values(userStatsMap).sort((a, b) => b.balance - a.balance);
    
    const topAccruals = Object.values(userStatsMap)
      .filter(s => s.accrual > 0)
      .sort((a, b) => b.accrual - a.accrual)
      .slice(0, 5);

    const top = Object.values(userStatsMap)
      .filter(s => s.redemption > 0)
      .sort((a, b) => b.redemption - a.redemption)
      .slice(0, 5);

    return { from, to, txs, totalAccrual, totalRedemption, balance, top, topAccruals, fullList };
  },

  renderReportPreview() {
    const r = this.getReportData();
    const preview = document.getElementById('report-preview');
    if (!preview) return;

    const genDate = new Date().toLocaleString('ru-RU');
    const totalAccrualSum = r.fullList.reduce((s, u) => s + u.accrual, 0);
    const totalRedemptionSum = r.fullList.reduce((s, u) => s + u.redemption, 0);
    const totalBalanceSum = r.fullList.reduce((s, u) => s + u.balance, 0);

    // Генерируем HTML идентичный PDF, но без скрипта печати
    preview.innerHTML = `
      <div class="pdf-window">
        <div class="pdf-header">
          <img src="логотип.png" alt="MScoin" onerror="this.style.display='none'">
        </div>
        
        <div class="pdf-content">
          <div class="doc-header">
            <h1 class="doc-title">Отчёт о движении бонусных средств</h1>
            <p class="doc-subtitle">Корпоративная система MScoin</p>
          </div>

          <div class="meta">
            <div>Период: <b>${r.from || 'всё время'}</b> — <b>${r.to || 'по настоящее время'}</b></div>
            <div>Дата формирования: <b>${genDate}</b></div>
          </div>

          <h2>1. Сводные показатели</h2>
          <table class="summary-table">
            <tbody>
              <tr><td class="label">Всего начислено</td><td class="value color-green">+${r.totalAccrual.toLocaleString('ru-RU')} MS_Coin</td></tr>
              <tr><td class="label">Всего списано</td><td class="value color-red">-${Math.abs(r.totalRedemption).toLocaleString('ru-RU')} MS_Coin</td></tr>
              <tr><td class="label">Текущий остаток</td><td class="value color-blue">${r.balance.toLocaleString('ru-RU')} MS_Coin</td></tr>
              <tr><td class="label">Количество операций</td><td class="value">${r.txs.length}</td></tr>
            </tbody>
          </table>

          <h2>2. Сотрудники с наибольшим объёмом начислений</h2>
          ${r.topAccruals.length === 0
            ? '<p>Нет данных за указанный период.</p>'
            : `<table>
                <thead>
                  <tr><th style="width:42px;">№</th><th>Сотрудник</th><th style="width:220px; text-align:right;">Сумма начислений, MS_Coin</th></tr>
                </thead>
                <tbody>
                  ${r.topAccruals.map((t, i) => `
                    <tr>
                      <td class="rank">${i + 1}</td>
                      <td>${escapeHtml(t.user.full_name)}</td>
                      <td class="num color-green">+${t.accrual.toLocaleString('ru-RU')}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>`
          }

                    <h2>3. Сотрудники с наибольшим объёмом списаний</h2>
          ${r.top.length === 0
            ? '<p>Нет данных за указанный период.</p>'
            : `<table>
                <thead>
                  <tr><th style="width:42px;">№</th><th>Сотрудник</th><th style="width:220px; text-align:right;">Сумма списаний, MS_Coin</th></tr>
                </thead>
                <tbody>
                  ${r.top.map((t, i) => `
                    <tr>
                      <td class="rank">${i + 1}</td>
                      <td>${escapeHtml(t.user.full_name)}</td>
                      <td class="num color-red">-${t.redemption.toLocaleString('ru-RU')}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>`
          }

          <div class="page-break"></div>


<p>
<p>

          <div class="doc-header">
            <h1 class="doc-title">Детализация по сотрудникам</h1>
          </div>


          <table>
            <thead>
              <tr>
                <th style="width:42px;">№</th>
                <th>Сотрудник</th>
                <th>Торговая точка</th>
                <th style="text-align:right;">Начислено</th>
                <th style="text-align:right;">Списано</th>
                <th style="text-align:right;">Остаток</th>
              </tr>
            </thead>
            <tbody>
              ${r.fullList.map((s, i) => `
                <tr>
                  <td class="rank">${i + 1}</td>
                  <td><b>${escapeHtml(s.user.full_name)}</b></td>
                  <td>${escapeHtml(s.ttName || '—')}</td>
                  <td class="num color-green">+${s.accrual.toLocaleString('ru-RU')}</td>
                  <td class="num color-red">-${s.redemption.toLocaleString('ru-RU')}</td>
                  <td class="num"><b>${s.balance.toLocaleString('ru-RU')}</b></td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3">Итого по всем сотрудникам</td>
                <td class="num color-green">+${totalAccrualSum.toLocaleString('ru-RU')}</td>
                <td class="num color-red">-${totalRedemptionSum.toLocaleString('ru-RU')}</td>
                <td class="num">${totalBalanceSum.toLocaleString('ru-RU')}</td>
              </tr>
            </tfoot>
          </table>

          <div class="signature">
            <div>Ответственный: Администратор Системы</div>

          </div>
        </div>
      </div>
    `;
  },

  exportCsv() {
    const r = this.getReportData();
    let csvRows = [];

    csvRows.push(['--- ДЕТАЛИЗАЦИЯ ОПЕРАЦИЙ ---']);
    csvRows.push(['Дата','Сотрудник','Тип','Сумма','Комментарий']);
    r.txs.forEach(t => {
      const u = api.getUser(t.user_id);
      csvRows.push([
        fmtDate(t.created_at),
        u ? u.full_name : '',
        t.type === 'accrual' ? 'Начисление' : t.type === 'redemption' ? 'Списание' : 'Корректировка',
        t.amount,
        t.comment || ''
      ]);
    });

    csvRows.push([]);
    csvRows.push(['--- СВОДКА ПО СОТРУДНИКАМ ---']);
    csvRows.push(['Сотрудник', 'ТТ', 'Начислено', 'Списано', 'Остаток']);
    r.fullList.forEach(s => {
      csvRows.push([
        s.user.full_name,
        s.ttName || '',
        s.accrual,
        s.redemption,
        s.balance
      ]);
    });

    const csv = '\uFEFF' + csvRows.map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mscoin_report_${Date.now()}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  },

  exportPdf() {
    const r = this.getReportData();
    const previewContent = document.getElementById('report-preview').innerHTML;
    
    const w = window.open('', '_blank');
    w.document.write(`
      <!DOCTYPE html>
      <html><head><meta charset="utf-8"><title>Отчёт MScoin</title>
      <style>
        * { box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f9f9f9; margin: 0; padding: 20px; color: #222; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .pdf-window { width: 100%; max-width: 900px; margin: 0 auto; background: white; border: 6px solid red; border-radius: 20px; overflow: hidden; box-shadow: 0 6px 24px rgba(200,0,0,0.12), 0 4px 10px rgba(0,0,0,0.08); }
        .pdf-header { background-color: #ff0000; height: 80px; display: flex; align-items: center; justify-content: center; }
        .pdf-header img { max-height: 60px; max-width: 250px; display: block; }
        .pdf-content { padding: 32px 40px; }
        .doc-header { text-align: center; padding-bottom: 16px; border-bottom: 3px solid #c00; margin-bottom: 24px; }
        .doc-title { font-size: 20px; font-weight: 700; color: #c00; letter-spacing: 0.5px; margin: 0 0 4px; text-transform: uppercase; }
        .doc-subtitle { font-size: 11px; color: #666; margin: 0; text-transform: uppercase; letter-spacing: 1px; }
        .meta { display: flex; justify-content: space-between; margin-bottom: 24px; font-size: 12px; color: #444; padding: 12px 16px; background: #fafafa; border-left: 4px solid #c00; border-radius: 4px; }
        .meta b { color: #000; }
        h2 { font-size: 14px; font-weight: 700; color: #c00; border-bottom: 1px solid #eee; padding-bottom: 6px; margin: 24px 0 12px; text-transform: uppercase; letter-spacing: 0.5px; }
        table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
        th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; vertical-align: middle; }
        th { background: #c00; color: white; font-size: 11px; text-transform: uppercase; font-weight: 700; border-color: #a00; }
        td.num { text-align: right; font-variant-numeric: tabular-nums; }
        td.rank { text-align: center; width: 40px; color: #666; }
        tfoot td { background: #fff5f5; font-weight: 700; border-top: 2px solid #c00; }
        .summary-table td.label { background: #fafafa; font-weight: 700; width: 60%; color: #444; }
        .summary-table td.value { text-align: right; font-weight: 700; font-size: 14px; }
        .color-green { color: #1a7a2a; } .color-red { color: #c00; } .color-blue { color: #1a3a7a; }
        .signature { margin-top: 40px; padding-top: 16px; border-top: 1px solid #ddd; display: flex; justify-content: space-between; font-size: 11px; color: #777; font-style: italic; }
        .page-break { page-break-before: always; }
        @media print {
          body { padding: 0; background: #fff; }
          .pdf-window { border: 4px solid #c00; box-shadow: none; margin: 0; max-width: 100%; border-radius: 12px; }
          .pdf-content { padding: 20px; }
        }
      </style></head><body>
        ${previewContent}
        <script>window.onload = function(){ window.print(); };<\/script>
      </body></html>`);
    w.document.close();
  }
};

/* ============================================================
   Приложение
   ============================================================ */
const app = {
  resetDemo() {
    if (!confirm('Сбросить все данные и заново заполнить демо?')) return;
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    seedMockData();
    auth.logout();
    alert('Демо-данные восстановлены');
  },

  init() {
    if (!localStorage.getItem(KEYS.seeded) || !localStorage.getItem(KEYS.users)) {
      seedMockData();
    }
    if (auth.init()) {
      router.goByRole(auth.currentUser);
    } else {
      router.show('login-window');
    }
    document.getElementById('login-password').addEventListener('keydown', e => {
      if (e.key === 'Enter') auth.login();
    });
    document.getElementById('reg-password2').addEventListener('keydown', e => {
      if (e.key === 'Enter') auth.register();
    });
  }
};

document.addEventListener('DOMContentLoaded', () => app.init());
