const dashboardUI = {
  requests: [],
  show(user) {
    $('view-login').style.display = 'none';
    $('view-signup').style.display = 'none';
    $('view-forgot').style.display = 'none';
    $('view-reset').style.display = 'none';
    $('view-dashboard').style.display = 'flex';
    $('dashEmail').textContent = user.email || user.Email || 'User';
    profileUI.load();
  },
  init() {
    const btn = $('btnLogout');
    if (btn) btn.addEventListener('click', (e) => {
      e.preventDefault();
      auth.logout();
    });
  },
  addRequest(data) {
    this.requests.push(data);
    this.renderRequests();
  },
  removeRequest(id) {
    this.requests = this.requests.filter(r => (r.ID || r.id) !== id);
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
    
    const fieldsHtml = fields.map((f, i) => {
      const profileKey = this.mapFieldToProfileKey(f);
      const hasValue = profileUI.hasValue(profileKey);
      const value = profileUI.getValue(profileKey);
      
      if (hasValue) {
        return `
          <div class="req-field checkbox-field">
            <label class="checkbox-label">
              <input type="checkbox" id="req-field-${id}-${i}" checked data-key="${profileKey}" data-value="${this.escapeHtml(value)}">
              <span class="field-name">${f}</span>
              <span class="field-value">${this.escapeHtml(value)}</span>
            </label>
          </div>
        `;
      } else {
        return `
          <div class="req-field missing">
            <label>${f}</label>
            <div class="missing-notice">Not in profile. <button type="button" class="link-btn" onclick="profileUI.showEditor(); return false;">Add in Profile →</button></div>
          </div>
        `;
      }
    }).join('');
    
    return `
      <div class="request-item" id="req-item-${id}">
        <div class="req-title">
          <span>Request from: ${title}</span>
          <span class="req-id">#${id}</span>
        </div>
        <div class="req-fields">${fieldsHtml}</div>
        <div class="req-actions">
          <button class="req-btn" id="req-submit-${id}">Sign & Send</button>
          <button class="req-btn reject" id="req-reject-${id}">Reject</button>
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
    btn.textContent = 'Sending...';
    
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
      btn.textContent = 'Sign & Send';
    }
  }
};