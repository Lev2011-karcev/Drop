const auth = {
  user: null,

  async signup(email, password) {
    const keys = crypto.generateKeys();
    await apiClient.post('/signup', {
      email: email,              
      password: password,        
      publicKey: keys.pkBase64,  
      role: 'user'               
    });
  },

  async login(email, password) {
    const data = await apiClient.post('/login', { 
      email: email,             
      password: password         
    });
    
    auth.user = { email: data.email, role: data.role, pubKey: data.PubKey };
    
    if (data.PubKey) localStorage.setItem('drop_pk', data.PubKey);
    
    if (!crypto.hasKeys()) {
      toast('⚠ Keys missing — sign up again to restore signing');
    }
    
    return auth.user;
  },

  async validate() {
    const data = await apiClient.get('/validate');
    
    if (data === null) {
      auth.user = null;
      return null;
    }
    
    auth.user = { id: data.id, email: data.email, role: data.role, pubKey: data.pubKey };
    
    if (data.pubKey) localStorage.setItem('drop_pk', data.pubKey);
    
    if (!crypto.hasKeys()) {
      toast('⚠ Keys missing — sign up again to restore signing');
    }
    
    return auth.user;
  },

  logout() {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE}/api/logout`, false);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.withCredentials = true;
      xhr.send('{}');
    } catch (e) {
      console.error('[logout] XHR error:', e);
    }

    auth.user = null;
    window.location.href = '/';
  }
};