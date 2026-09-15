const app = {
  async init() {
    // Применяем переводы при загрузке страницы
    i18n.apply();
    
    try {
      const user = await auth.validate();
      if (user && user.id) {
        dashboardUI.show(user);
        ws.init(user.pubKey);
      } else {
        loginUI.show();
      }
    } catch (err) {
      loginUI.show();
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  loginUI.init();
  signupUI.init();
  dashboardUI.init();
  profileUI.init();
  forgotUI.init();
  resetUI.init();
  app.init();
  initParallax();
});

function initParallax() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bg = document.querySelector('.bg');
  if (!bg || prefersReduced) return;
  let targetX = 0, targetY = 0, curX = 0, curY = 0;
  window.addEventListener('mousemove', e => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
  window.addEventListener('deviceorientation', e => {
    if (e.gamma == null) return;
    targetX = Math.max(-1, Math.min(1, e.gamma / 30));
    targetY = Math.max(-1, Math.min(1, e.beta / 30));
  }, { passive: true });
  const lerp = (a, b, t) => a + (b - a) * t;
  (function tick() {
    curX = lerp(curX, targetX, 0.04);
    curY = lerp(curY, targetY, 0.04);
    bg.style.setProperty('--mx', curX.toFixed(3));
    bg.style.setProperty('--my', curY.toFixed(3));
    requestAnimationFrame(tick);
  })();
}