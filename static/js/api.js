const apiClient = {
  async request(method, endpoint, body = null) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include'
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(`${API_BASE}${endpoint}`, opts);
    
    if (res.status === 401 && endpoint === '/validate') {
      return null;
    }
    
    const data = await res.json().catch(() => ({}));
    
  
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${data.error || 'Unknown error'}`);
    
    return data;
  },
  get(endpoint) { return this.request('GET', endpoint); },
  post(endpoint, body) { return this.request('POST', endpoint, body); }
};