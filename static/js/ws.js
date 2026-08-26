let wsClient = null;
let wsSub = null;

const ws = {
  init(pubKey) {
    if (wsClient) return;
    wsClient = new Centrifuge('ws://' + location.host + '/ws?pubKey=' + encodeURIComponent(pubKey));
    wsClient.on('connect', ctx => {
      $('wsStatus').textContent = '● Online';
      $('wsStatus').className = 'status-online';
    });
    wsClient.on('disconnect', ctx => {
      $('wsStatus').textContent = '● Offline';
      $('wsStatus').className = 'status-offline';
    });
    wsSub = wsClient.newSubscription('user:' + pubKey);
    wsSub.on('publication', ctx => {
      toast('New request received');
      console.log(ctx.data);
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