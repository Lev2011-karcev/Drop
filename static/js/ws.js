let wsClient = null;
let wsSub = null;

const ws = {
  init(pubKey) {
    if (wsClient) return;
    wsClient = new Centrifuge('ws://' + location.host + '/ws?pubKey=' + encodeURIComponent(pubKey));
    wsClient.on('connect', ctx => {
      const status = $('wsStatus');
      if (status) {
        status.textContent = '● Online';
        status.className = 'status-online';
      }
    });
    wsClient.on('disconnect', ctx => {
      const status = $('wsStatus');
      if (status) {
        status.textContent = '● Offline';
        status.className = 'status-offline';
      }
    });
    wsSub = wsClient.newSubscription('user:' + pubKey);
    wsSub.on('publication', ctx => {
      toast('New request received');
      console.log('WS publication:', ctx.data);
      if (dashboardUI && dashboardUI.addRequest) {
        dashboardUI.addRequest(ctx.data);
      }
    });
    wsSub.subscribe();
    wsClient.connect();
  },
  disconnect() {
    if (wsClient) {
      wsClient.disconnect();
      wsClient = null;
      wsSub = null;
    }
  }
};