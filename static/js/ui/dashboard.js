const dashboardUI = {
  requests: [],
  show(user) {
    $('view-login').style.display = 'none';
    $('view-signup').style.display = 'none';
    $('view-dashboard').style.display = 'flex';
    $('dashEmail').textContent = user.email || user.Email || 'User';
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
    
    const fieldsHtml = fields.map((f, i) => `
      <div class="req-field">
        <label>${f}</label>
        <input type="text" id="req-field-${id}-${i}" placeholder="Enter ${f}">
      </div>
    `).join('');
    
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
  async submitRequest(requestId) {
    const req = this.requests.find(r => (r.ID || r.id) === requestId);
    if (!req) return;
    
    const id = req.ID || req.id;
    const fields = req.Fields || req.fields || [];
    const sitePublicKey = req.SitePublicKey || req.site_public_key;
    const title = req.Site_Title || req.site_title || 'Unknown';
    
    const payload = {};
    fields.forEach((f, i) => {
      const val = $(`req-field-${id}-${i}`).value.trim();
      payload[f] = val;
    });
    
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