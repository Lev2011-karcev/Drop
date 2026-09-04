const dashboardUI = {
  requests: [],

  show(user) {
    $('view-login').style.display = 'none';
    $('view-signup').style.display = 'none';
    $('view-forgot').style.display = 'none';
    $('view-reset').style.display = 'none';
    $('view-dashboard').style.display = 'flex';

    const email = user.email || user.Email || 'User';
    $('dashEmail').textContent = email;
    $('settingsEmail').textContent = email;

    this.switchTab('requests');
    profileUI.load();
  },

  init() {
    // Logout в шапке
    const btn = $('btnLogout');
    if (btn) btn.addEventListener('click', (e) => {
      e.preventDefault();
      auth.logout();
    });

    // Logout во вкладке Settings
    const btnSet = $('btnLogoutSettings');
    if (btnSet) btnSet.addEventListener('click', (e) => {
      e.preventDefault();
      auth.logout();
    });

    // Табы
    document.querySelectorAll('.dash-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.switchTab(tab.dataset.tab);
      });
    });
  },

  switchTab(name) {
    // Переключаем кнопки
    document.querySelectorAll('.dash-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === name);
    });
    // Переключаем панели
    document.querySelectorAll('.dash-panel').forEach(p => {
      p.classList.toggle('active', p.dataset.panel === name);
    });
    // Если открыли профиль — подгружаем данные
    if (name === 'profile') {
      profileUI.load();
    }
    // Если открыли запросы — скрываем бейдж
    if (name === 'requests') {
      this.hideBadge();
    }
  },

  /* ---------- BADGE ---------- */
  showBadge() {
    const badge = $('reqBadge');
    if (!badge) return;
    const reqTab = document.querySelector('.dash-tab[data-tab="requests"]');
    if (reqTab && reqTab.classList.contains('active')) return;
    badge.style.display = 'inline-flex';
  },

  hideBadge() {
    const badge = $('reqBadge');
    if (badge) badge.style.display = 'none';
  },

  /* ---------- REQUESTS ---------- */
  addRequest(data) {
    this.requests.push(data);
    this.showBadge();
    this.renderRequests();
  },

  removeRequest(id) {
    this.requests = this.requests.filter(r => (r.ID || r.id) !== id);
    if (this.requests.length === 0) this.hideBadge();
    this.renderRequests();
  },

  renderRequests() {
    const list = $('requestsList');
    if (!list) return;
    if (this.requests.length === 0) {
      list.innerHTML = '<p class="empty">No pending requests</p>';
      return;
    }
    list.innerHTML = this.requests.map(req => this.buildRequestHTML(req)).join('');

    this.requests.forEach(req => {
      const id = req.ID || req.id;
      const btn = $(`req-submit-${id}`);
      if (btn) btn.onclick = () => this.submitRequest(id);
      const rej = $(`req-reject-${id}`);
      if (rej) rej.onclick = () => this.removeRequest(id);
    });
  },

  buildRequestHTML(req) {
    const id = req.ID || req.id;
    const title = req.Site_Title || req.site_title || 'Unknown site';
    const fields = req.Fields || req.fields || [];

    let hasAllData = true;
    const fieldsHtml = fields.map((f, i) => {
      const profileKey = this.mapFieldToProfileKey(f);
      const hasValue = profileUI.hasValue(profileKey);
      const value = profileUI.getValue(profileKey);
      if (!hasValue) hasAllData = false;

      const fieldId = `req-field-${id}-${i}`;
      if (hasValue) {
        return `
          <div class="req-field-row" onclick="document.getElementById('${fieldId}').click()">
            <div style="display:flex;align-items:center;">
              <input type="checkbox" class="req-field-checkbox" id="${fieldId}" checked data-key="${profileKey}" data-value="${this.escapeHtml(value)}">
              <span class="req-field-name">${f}</span>
            </div>
            <span class="req-field-value">${this.escapeHtml(value)}</span>
          </div>
        `;
      } else {
        return `
          <div class="req-field-row missing">
            <span class="req-field-name">${f}</span>
            <span class="req-field-value missing-text">Missing from profile</span>
          </div>
        `;
      }
    }).join('');

    const missingBanner = !hasAllData
      ? `<div class="req-missing-banner">
           <span>⚠</span>
           <span>Some fields are missing.
             <button type="button" class="link-btn" onclick="dashboardUI.switchTab('profile'); profileUI.showEditor(); return false;">Fill in Profile →</button>
           </span>
         </div>`
      : '';

    return `
      <div class="req-card" id="req-item-${id}">
        <div class="req-header">
          <div class="req-icon">REQ</div>
          <div class="req-meta">
            <div class="req-site-name">${this.escapeHtml(title)}</div>
            <div class="req-id">Request #${id}</div>
          </div>
        </div>
        <div class="req-body">
          <div class="req-section-title">Requested Fields</div>
          ${missingBanner}
          ${fieldsHtml}
        </div>
        <div class="req-actions-new">
          <button class="req-btn-send" id="req-submit-${id}">Send Data →</button>
          <button class="req-btn-decline" id="req-reject-${id}">Decline</button>
        </div>
      </div>
    `;
  },

  mapFieldToProfileKey(field) {
    const map = {
      'firstname': 'firstName', 'first_name': 'firstName', 'first name': 'firstName', 'name': 'firstName',
      'lastname': 'lastName', 'last_name': 'lastName', 'last name': 'lastName', 'surname': 'lastName',
      'email': 'email', 'e-mail': 'email', 'mail': 'email',
      'phone': 'phone', 'phonenumber': 'phone', 'phone_number': 'phone', 'tel': 'phone',
      'address': 'address', 'addr': 'address',
      'city': 'city',
      'country': 'country',
      'birthdate': 'birthDate', 'birth_date': 'birthDate', 'dateofbirth': 'birthDate', 'dob': 'birthDate', 'birthday': 'birthDate'
    };
    return map[field.toLowerCase().replace(/\s/g, '')] || field;
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  async submitRequest(requestId) {
    const req = this.requests.find(r => (r.ID || r.id) === requestId);
    if (!req) return;

    const id = req.ID || req.id;
    const fields = req.Fields || req.fields || [];
    const sitePublicKey = req.SitePublicKey || req.site_public_key || req.sitePublicKey;
    const title = req.Site_Title || req.site_title || 'Unknown';

    const payload = {};
    let hasSelected = false;

    fields.forEach((f, i) => {
      const checkbox = $(`req-field-${id}-${i}`);
      if (checkbox && checkbox.checked) {
        payload[f] = checkbox.dataset.value;
        hasSelected = true;
      }
    });

    if (!hasSelected) {
      toast('✗ Select at least one field to send');
      return;
    }

    const message = {
      requestId: id,
      sitePublicKey: sitePublicKey,
      payload: payload
    };

    if (!crypto.hasKeys()) {
      toast('✗ Keys not found. Log out → Sign Up to generate keys.');
      return;
    }

    const signature = crypto.signMessage(message);
    if (!signature) {
      toast('✗ Failed to sign message');
      return;
    }

    const btn = $(`req-submit-${id}`);
    btn.disabled = true;
    btn.textContent = 'Sending…';

    try {
      await apiClient.post('/provide-data', {
        sitePublicKey: sitePublicKey,
        requestId: id,
        payload: payload,
        signature: signature
      });
      toast('✓ Data sent to ' + title);
      this.removeRequest(id);
    } catch (err) {
      toast('✗ ' + err.message);
      btn.disabled = false;
      btn.textContent = 'Send Data →';
    }
  }
};