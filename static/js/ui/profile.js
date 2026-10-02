const profileUI = {
data: {},
init() {
const form = $('profileForm');
if (form) form.onsubmit = async (e) => {
e.preventDefault();
await this.save();
};
this.initTilt();
this.initInputMasks();
},
initTilt() {
const scene = $('idScene');
const card = $('idCard');
if (!scene || !card) return;
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const isMobile = window.matchMedia('(pointer: coarse)').matches;
let rx = 0, ry = 0, tx = 0, ty = 0;
let animating = false;

function update() {
rx += (tx - rx) * 0.12;
ry += (ty - ry) * 0.12;

card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

if (Math.abs(tx - rx) > 0.01 || Math.abs(ty - ry) > 0.01) {
requestAnimationFrame(update);
} else {
animating = false;
}
}

function startAnim() {
if (!animating) {
animating = true;
requestAnimationFrame(update);
}
}

if (isMobile) {
if (window.DeviceOrientationEvent) {
if (typeof DeviceOrientationEvent.requestPermission === 'function') {
scene.addEventListener('click', () => {
DeviceOrientationEvent.requestPermission().then(response => {
if (response === 'granted') {
window.addEventListener('deviceorientation', handleOrientation);
}
}).catch(() => {});
}, { once: true });
} else {
window.addEventListener('deviceorientation', handleOrientation);
}
}

function handleOrientation(e) {
if (e.gamma == null || e.beta == null) return;
const maxTilt = 20;
ty = Math.max(-maxTilt, Math.min(maxTilt, e.gamma / 2));
tx = Math.max(-maxTilt, Math.min(maxTilt, (e.beta - 45) / 2));
card.style.transition = 'none';
card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.3)';
startAnim();
}

scene.addEventListener('touchstart', () => {
card.style.transition = 'none';
card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.3)';
startAnim();
});

scene.addEventListener('touchend', () => {
tx = 0;
ty = 0;
card.style.transition = 'transform 0.5s ease, box-shadow 0.3s ease';
card.style.boxShadow = 'none';
startAnim();
});
} else {
scene.addEventListener('mouseenter', () => {
card.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease';
card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.25)';
startAnim();
});

scene.addEventListener('mousemove', (e) => {
const rect = scene.getBoundingClientRect();
const px = (e.clientX - rect.left) / rect.width;
const py = (e.clientY - rect.top) / rect.height;
ty = (px - 0.5) * 22;
tx = -(py - 0.5) * 22;
card.style.transition = 'none';
startAnim();
});

scene.addEventListener('mouseleave', () => {
tx = 0;
ty = 0;
card.style.transition = 'transform 0.5s ease, box-shadow 0.3s ease';
card.style.boxShadow = 'none';
startAnim();
});
}
},
initInputMasks() {
const filter = (id, regex) => {
const el = $(id);
if (!el) return;
el.addEventListener('input', () => {
const pos = el.selectionStart;
const before = el.value;
const after = before.replace(regex, '');
if (before !== after) {
el.value = after;
const newPos = Math.max(0, pos - (before.length - after.length));
el.setSelectionRange(newPos, newPos);
}
});
};
filter('pFirstName', /[^A-Za-zА-Яа-яЁёЄєІіЇїҐґ\s\-']/g);
filter('pLastName', /[^A-Za-zА-Яа-яЁёЄєІіїҐґ\s\-']/g);
filter('pCountry', /[^A-Za-zА-Яа-яЁёЄєІіїҐґ\s\-]/g);
filter('pCity', /[^A-Za-zА-Яа-яЁёЄєІіїҐґ\s\-]/g);
filter('pAddress', /[^A-Za-zА-Яа-яЁёЄєІіЇїҐ0-9\s.,\-\/]/g);
filter('pEmail', /[^A-Za-z0-9@._\-]/g);
const phone = $('pPhone');
if (phone) {
phone.addEventListener('input', () => {
const pos = phone.selectionStart;
const before = phone.value;
const after = before.replace(/[^\d+\-\s()]/g, '');
if (before !== after) {
phone.value = after;
const newPos = Math.max(0, pos - (before.length - after.length));
phone.setSelectionRange(newPos, newPos);
}
});
}
const birth = $('pBirthDate');
if (birth) {
birth.addEventListener('input', (e) => {
let v = birth.value.replace(/[^\d]/g, '');
if (v.length > 8) v = v.slice(0, 8);
let out = '';
if (v.length >= 1) out += v.slice(0, Math.min(2, v.length));
if (v.length > 2) out += '.' + v.slice(2, Math.min(4, v.length));
if (v.length > 4) out += '.' + v.slice(4, 8);
const pos = birth.selectionStart;
const before = birth.value;
birth.value = out;
let newPos = pos;
if (out.length > before.length && (pos === before.length || pos === 2 || pos === 5)) {
newPos = out.length;
} else if (out.length < before.length) {
newPos = Math.max(0, out.length);
}
birth.setSelectionRange(newPos, newPos);
});
birth.addEventListener('keydown', (e) => {
if (e.key === 'Backspace' && birth.value.length > 0) {
const pos = birth.selectionStart;
if (pos > 0 && (birth.value[pos - 1] === '.')) {
e.preventDefault();
const newVal = birth.value.slice(0, pos - 2) + birth.value.slice(pos);
birth.value = newVal;
birth.setSelectionRange(pos - 2, pos - 2);
}
}
});
}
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