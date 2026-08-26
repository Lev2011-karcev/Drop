const auth = {
  user: null,
  async signup(email, password) {
    const keys = crypto.generateKeys();
    await apiClient.post('/signup', {
      Email: email,
      Password: password,
      PublicKey: keys.pkBase64,
      Role: 'user'
    });
  },
  async login(email, password) {
    const data = await apiClient.post('/login', { Email: email, Password: password });
    auth.user = { email: data.email, role: data.role, pubKey: data.PubKey };
    if (data.PubKey) localStorage.setItem('drop_pk', data.PubKey);
    return auth.user;
  },
  async validate() {
    const data = await apiClient.get('/validate');
    auth.user = { id: data.id, email: data.email, role: data.role, pubKey: data.pubKey };
    if (data.pubKey) localStorage.setItem('drop_pk', data.pubKey);
    return auth.user;
  },
  logout() {
    auth.user = null;
    crypto.clearKeys();
    localStorage.removeItem('drop_pk');
    window.location.reload();
  }
};