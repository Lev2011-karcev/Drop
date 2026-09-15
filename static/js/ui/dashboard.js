const dashboardUI = {
  requests: [],
  sites: [],

  show(user) {
    $('view-login').style.display = 'none';
    $('view-signup').style.display = 'none';
    $('view-forgot').style.display = 'none';
    $('view-reset').style.display = 'none';
    $('view-dashboard').style.display = 'flex';

    const email = user.email || user.Email || 'User';
    $('dashEmail').textContent = email;
    $('settingsEmail').textContent = email;

    this.goHome();
    profileUI.load();
  },

  init() {
    const btnSet = $('btnLogoutSettings');
    if (btnSet) btnSet.addEventListener('click', (e) => {
      e.preventDefault();
      auth.logout();
    });

    document.querySelectorAll('.dash-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        if (tab.dataset.tab) this.switchTab(tab.dataset.tab);
      });
    });

    const logoTab = $('tabLogo');
    if (logoTab) logoTab.addEventListener('click', () => {
      this.goHome();
    });
  },

  goHome() {
    document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
    if ($('tabLogo')) $('tabLogo').classList.add('active');
    if ($('dashNav')) $('dashNav').style.display = 'none';
    if ($('dashHero')) $('dashHero').classList.add('active');
  },

  switchTab(name) {
    if ($('tabLogo')) $('tabLogo').classList.remove('active');
    if ($('dashNav')) $('dashNav').style.display = '';
    if ($('dashHero')) $('dashHero').classList.remove('active');

    document.querySelectorAll('.dash-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === name);
    });
    document.querySelectorAll('.dash-panel').forEach(p => {
      p.classList.toggle('active', p.dataset.panel === name);
    });

    if (name === 'profile') {
      profileUI.load();
    }
    if (name === 'requests') {
      this.hideBadge();
    }
    if (name === 'sites') {
      this.loadSites();
    }
  },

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
      list.innerHTML = '<p class="empty" style="font-family:\'Geist Mono\',monospace; font-size:12px; color:#666; margin:8px 0;">No pending requests</p>';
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

  getSiteIcon(title) {
    if (!title) return '?';
    const clean = title.trim();
    return clean.length > 0 ? clean[0].toUpperCase() : '?';
  },

  buildRequestHTML(req) {
    const id = req.ID || req.id;
    const title = req.Site_Title || req.site_title || 'Unknown site';
    const fields = req.Fields || req.fields || [];
    const siteIcon = this.getSiteIcon(title);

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
            <div class="req-field-left">
              <input type="checkbox" class="req-field-checkbox" id="${fieldId}" checked data-key="${profileKey}" data-value="${this.escapeHtml(value)}" onclick="event.stopPropagation()">
              <span class="req-field-name">${f}</span>
            </div>
            <span class="req-field-value">${this.escapeHtml(value)}</span>
          </div>
        `;
      } else {
        return `
          <div class="req-field-row missing">
            <div class="req-field-left">
              <span class="req-field-name">${f}</span>
            </div>
            <span class="req-field-value missing-text">MISSING FROM PROFILE</span>
          </div>
        `;
      }
    }).join('');

    const missingBanner = !hasAllData
      ? `<div class="req-missing-banner">
           <span>⚠</span>
           <span>Some fields are missing. 
             <button type="button" class="link-btn" onclick="dashboardUI.switchTab('profile'); return false;">Fill in Profile →</button>
           </span>
         </div>`
      : '';

    return `
      <div class="req-card" id="req-item-${id}">
        <div class="req-titlebar">
          <div class="req-close-box"></div>
          <div class="req-title-text">
            <span class="req-site-icon">${this.escapeHtml(siteIcon)}</span>
            ${this.escapeHtml(title)} — Request #${id}
          </div>
          <div style="width:12px"></div>
        </div>
        <div class="req-body">
          <div class="req-section-title">Requested Data Fields</div>
          ${missingBanner}
          ${fieldsHtml}
        </div>
        <div class="req-actions-new">
          <button class="req-btn-decline" id="req-reject-${id}">DECLINE</button>
          <button class="req-btn-send" id="req-submit-${id}">SEND DATA →</button>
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
      'address': 'address', 'addr': 'address', 'addres': 'address',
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
  },

  async loadSites() {
    try {
      const res = await apiClient.get('/api/sites');
      this.sites = res.sites || [];
    } catch (err) {
      this.sites = [];
    }
    this.renderSites();
  },

  renderSites() {
    const list = $('sitesList');
    const count = $('sitesCount');
    if (!list || !count) return;

    count.textContent = this.sites.length + ' registered';

    if (this.sites.length === 0) {
      list.innerHTML = '<p class="empty">No sites connected yet.</p>';
      return;
    }

    list.innerHTML = this.sites.map(site => this.buildSiteHTML(site)).join('');
  },

  buildSiteHTML(site) {
    const icon = this.getSiteIcon(site.title);
    const requestsHtml = site.requests && site.requests.length > 0
      ? site.requests.map(r => this.buildRequestHistoryHTML(r)).join('')
      : '<p class="site-empty">No requests yet</p>';

    return `
      <div class="site-card">
        <div class="site-titlebar">
          <div class="site-close-box"></div>
          <div class="site-title-text">
            <span class="site-icon">${this.escapeHtml(icon)}</span>
            ${this.escapeHtml(site.title)}
          </div>
          <div style="width:12px"></div>
        </div>
        <div class="site-body">
          <div class="site-key-row">
            <span class="site-key-label">PUBLIC KEY:</span>
            <code class="site-key-value">${this.escapeHtml(site.publicSiteKey)}</code>
            <button class="site-copy-btn" onclick="navigator.clipboard.writeText('${site.publicSiteKey}'); toast('✓ Key copied')">COPY</button>
          </div>
          <div class="site-requests-title">REQUEST HISTORY</div>
          <div class="site-requests-list">
            ${requestsHtml}
          </div>
        </div>
      </div>
    `;
  },

  buildRequestHistoryHTML(req) {
    const stateClass = req.state === 'fulfilled' ? 'fulfilled' : 'pending';
    const stateLabel = req.state === 'fulfilled' ? '✓ FULFILLED' : '⏳ PENDING';
    
    const date = new Date(req.updatedAt).toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const fields = req.fields ? req.fields.join(', ') : '—';

    return `
      <div class="site-request-row ${stateClass}">
        <div class="site-request-left">
          <span class="site-request-state">${stateLabel}</span>
          <span class="site-request-date">${date}</span>
        </div>
        <span class="site-request-fields">${this.escapeHtml(fields)}</span>
      </div>
    `;
  }
};