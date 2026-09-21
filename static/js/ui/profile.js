const profileUI = {
  data: {},

  init() {
    const form = $('profileForm');
    if (form) form.onsubmit = async (e) => {
      e.preventDefault();
      await this.save();
    };
    this.initTilt();
  },

  initTilt() {
    const scene = $('idScene');
    const card = $('idCard');
    if (!scene || !card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let rx = 0, ry = 0, tx = 0, ty = 0;

    (function tick() {
      rx += (tx - rx) * 0.12;
      ry += (ty - ry) * 0.12;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      requestAnimationFrame(tick);
    })();

    scene.addEventListener('mousemove', (e) => {
      const rect = scene.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      ty = (px - 0.5) * 22;
      tx = -(py - 0.5) * 22;
    });

    scene.addEventListener('mouseleave', () => { tx = 0; ty = 0; });

    scene.addEventListener('mousedown', () => {
      card.style.transition = 'transform .08s';
    });
    scene.addEventListener('mouseup', () => {
      card.style.transition = 'transform .15s ease';
    });
  },

  async load() {
    try {
      const res = await apiClient.get('/api/profile');
      const raw = res && (res['User Profile'] || res);
      if (raw && typeof raw === 'object') {
        this.data = {
          firstName: raw.FirstName || raw.firstName || '',
          lastName:  raw.LastName  || raw.lastName  || '',
          email:     raw.Email     || raw.email     || '',
          phone:     raw.Phone     || raw.phone     || '',
          address:   raw.Address   || raw.address   || raw.Addres || raw.addres || '',
          city:      raw.City      || raw.city      || '',
          country:   raw.Country   || raw.country   || '',
          birthDate: raw.BirthDate || raw.birthDate || '',
        };
      } else {
        this.data = {};
      }
    } catch (err) {
      this.data = {};
    }
    this.fill();
  },

  fill() {
    const map = {
      pFirstName: 'firstName',
      pLastName:  'lastName',
      pEmail:     'email',
      pPhone:     'phone',
      pCity:      'city',
      pAddress:   'address',
      pBirthDate: 'birthDate',
      pCountry:   'country',
    };
    for (const [id, key] of Object.entries(map)) {
      const el = $(id);
      if (el) el.value = this.data[key] || '';
    }

    const serial = $('cardSerial');
    if (serial && auth.user && auth.user.id) {
      serial.textContent = 'ID:' + String(auth.user.id).padStart(6, '0');
    }
  },

  async save() {
    const getVal = (id) => {
      const el = $(id);
      return el ? String(el.value || '').trim() : '';
    };

    const body = {
      FirstName: getVal('pFirstName'),
      LastName:  getVal('pLastName'),
      Email:     getVal('pEmail'),
      Phone:     getVal('pPhone'),
      Addres:    getVal('pAddress'), 
      City:      getVal('pCity'),
      Country:   getVal('pCountry'),
      BirthDate: getVal('pBirthDate'),
    };

    const btn = $('btnSaveProfile');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }

    try {
      let ok = false;
      for (const ep of ['/api/profile/update', '/api/profile/create']) {
        try {
          await apiClient.post(ep, body);
          ok = true;
          break;
        } catch (err) {
          
          const msg = err.message.toLowerCase();
          if (!msg.includes('404') && !msg.includes('not found')) {
            throw err;
          }
        }
      }
      if (!ok) throw new Error('Failed to save');

      this.data.firstName = body.FirstName;
      this.data.lastName  = body.LastName;
      this.data.email     = body.Email;
      this.data.phone     = body.Phone;
      this.data.address   = body.Addres;
      this.data.city      = body.City;
      this.data.country   = body.Country;
      this.data.birthDate = body.BirthDate;

      toast('✓ Profile saved');
      
      if (window.dashboardUI && window.dashboardUI.requests.length > 0) {
        window.dashboardUI.renderRequests();
      }
    } catch (err) {
      toast('✗ ' + (err.message || 'Failed to save'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Save Profile'; }
    }
  },

  getValue(key) { return this.data[key] || ''; },
  hasValue(key) { return !!this.data[key]; },
};