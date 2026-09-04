const profileUI = {
  data: {},
  exists: false,

  init() {
    this.bind();
  },

  async load() {
    try {
      const res = await apiClient.get('/api/profile');
      // Лев возвращает {"User Profile": {...}} или пустой объект
      const raw = res && (res['User Profile'] || res);

      if (raw && typeof raw === 'object' && (raw.ID || raw.FirstName || raw.LastName || raw.Email || raw.Phone || raw.Address || raw.Addres || raw.City || raw.Country || raw.BirthDate)) {
        this.exists = true;
        this.data = {
          firstName: raw.FirstName || raw.firstName || '',
          lastName: raw.LastName || raw.lastName || '',
          email: raw.Email || raw.email || '',
          phone: raw.Phone || raw.phone || '',
          address: raw.Address || raw.address || raw.Addres || raw.addres || '',
          city: raw.City || raw.city || '',
          country: raw.Country || raw.country || '',
          birthDate: raw.BirthDate || raw.birthDate || '',
        };
      } else {
        this.exists = false;
        this.data = {};
      }
    } catch (err) {
      this.exists = false;
      this.data = {};
    }
    this.render();
  },

  bind() {
    const editBtn = $('btnEditProfile');
    if (editBtn) editBtn.onclick = () => this.showEditor();

    const cancelBtn = $('btnCancelProfile');
    if (cancelBtn) cancelBtn.onclick = () => this.showViewer();

    const form = $('profileForm');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        await this.save();
      };
    }
  },

  showEditor() {
    const fields = [
      { key: 'firstName', id: 'pFirstName' },
      { key: 'lastName', id: 'pLastName' },
      { key: 'email', id: 'pEmail' },
      { key: 'phone', id: 'pPhone' },
      { key: 'address', id: 'pAddress' },
      { key: 'city', id: 'pCity' },
      { key: 'country', id: 'pCountry' },
      { key: 'birthDate', id: 'pBirthDate' },
    ];
    fields.forEach(f => {
      const el = $(f.id);
      if (el) el.value = this.data[f.key] || '';
    });
    $('profileViewSection').style.display = 'none';
    $('profileEditSection').style.display = 'block';
  },

  showViewer() {
    $('profileViewSection').style.display = 'block';
    $('profileEditSection').style.display = 'none';
  },

  async save() {
    // Гарантированно строки, никаких null
    const getVal = (id) => {
      const el = $(id);
      return el ? String(el.value || '').trim() : '';
    };

    const body = {
      FirstName: getVal('pFirstName'),
      LastName: getVal('pLastName'),
      Email: getVal('pEmail'),
      Phone: getVal('pPhone'),
      Address: getVal('pAddress'),
      City: getVal('pCity'),
      Country: getVal('pCountry'),
      BirthDate: getVal('pBirthDate'),
    };

    // Если Лев ещё не сделал update — пробуем create, даже если exists=true
    const endpoints = this.exists
      ? ['/api/profile/update', '/api/profile/create']
      : ['/api/profile/create', '/api/profile/update'];

    let lastErr = null;

    for (const endpoint of endpoints) {
      try {
        const res = await apiClient.post(endpoint, body);
        this.exists = true;
        // Мержим отправленные данные
        this.data = {
          firstName: body.FirstName,
          lastName: body.LastName,
          email: body.Email,
          phone: body.Phone,
          address: body.Address,
          city: body.City,
          country: body.Country,
          birthDate: body.BirthDate,
        };
        toast('✓ Profile saved');
        this.showViewer();
        this.render();
        return;
      } catch (err) {
        lastErr = err;
        // Если 404 — пробуем следующий endpoint, иначе вываливаемся
        if (!err.message.includes('404')) break;
      }
    }

    toast('✗ ' + (lastErr?.message || 'Failed to save'));
  },

  render() {
    const container = $('profileView');
    if (!container) return;

    const fields = [
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'address', label: 'Address' },
      { key: 'city', label: 'City' },
      { key: 'country', label: 'Country' },
      { key: 'birthDate', label: 'Birth Date' },
    ];

    const html = fields.map(f => {
      const val = this.data[f.key];
      if (!val) return '';
      return `<div class="profile-field"><span class="pf-label">${f.label}</span><span class="pf-value">${this.escapeHtml(val)}</span></div>`;
    }).join('');

    container.innerHTML = html || '<p class="empty">No data saved yet. Click Edit to add.</p>';

    const btn = $('btnEditProfile');
    if (btn) btn.textContent = this.exists ? 'Edit Profile' : 'Create Profile';
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  getValue(key) {
    return this.data[key] || '';
  },

  hasValue(key) {
    return !!this.data[key];
  }
};