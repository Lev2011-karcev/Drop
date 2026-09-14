let wsClient = null;
let wsSub = null;

const ws = {
  async init(pubKey) {
    if (wsClient) return;

    // 1. Получаем WS JWT
    let token;
    try {
      const res = await apiClient.post('/api/ws-token', { type: 'user' });
      token = res.wsToken;
      if (!token) throw new Error('empty token');
    } catch (err) {
      toast('✗ Failed to get WS token');
      return;
    }

   wsClient = new Centrifuge('ws://' + location.host + '/ws?token=' + encodeURIComponent(token), { debug: true });

    wsClient.on('connect', () => {
      const status = $('wsStatus');
      if (status) {
        status.textContent = '● Online';
        status.className = 'status-online';
      }
    });

    wsClient.on('disconnect', (ctx) => {
      const status = $('wsStatus');
      if (status) {
        status.textContent = '● Offline';
        status.className = 'status-offline';
      }

      // токен живёт 10 минут — при истечении получаем новый и переподключаемся
      if (ctx.reason === 'token expired' || ctx.reason === 'unauthorized') {
        this.refreshToken();
      }
    });

    // 3. Подписка на свой канал (pubKey приходит из validate/login)
    wsSub = wsClient.newSubscription('user:' + pubKey);
    wsSub.on('publication', (ctx) => {
      toast('New request received');
      console.log('WS publication:', ctx.data);
      if (dashboardUI && dashboardUI.addRequest) {
        dashboardUI.addRequest(ctx.data);
      }
    });
    wsSub.subscribe();

    wsClient.connect();
  },

  async refreshToken() {
    if (!wsClient) return;
    try {
      const res = await apiClient.post('/api/ws-token', { type: 'user' });
      if (res.wsToken && wsClient) {
        wsClient.setToken(res.wsToken);
        wsClient.connect();
      }
    } catch (err) {
      console.error('[ws] token refresh failed:', err);
    }
  },

  disconnect() {
    if (wsClient) {
      wsClient.disconnect();
      wsClient = null;
      wsSub = null;
    }
  }
};