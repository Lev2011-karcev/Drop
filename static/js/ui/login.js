const loginUI = {
  init() {
    this.bindMain();
    this.bindEmail();
  },
  show() {
    $('view-login').style.display = 'flex';
    $('view-signup').style.display = 'none';
    $('view-dashboard').style.display = 'none';
    this.showMainView();
  },
  setTitle(t) { $('winTitle').textContent = t; },
  showMainView() {
    $('vMain').classList.add('active');
    $('vEmail').classList.remove('active');
    this.setTitle('Log In to DROP');
  },
  showEmailView() {
    $('vMain').classList.remove('active');
    $('vEmail').classList.add('active');
    this.setTitle('Sign in with email');
  },
  bindMain() {
    $('toEmail').onclick = () => this.showEmailView();
    $('toSignup').onclick = () => signupUI.show();
    document.querySelectorAll('.sso').forEach(b => b.onclick = () => toast('Demo: SSO not connected'));
    $('helpBtn').onclick = () => toast('Demo: help unavailable');
    $('closeBox').onclick = () => toast('Demo: cannot close');
  },
  bindEmail() {
    $('backBtn').onclick = () => this.showMainView();
    $('eyeBtn').onclick = () => {
      const p = $('rPass'), open = p.type === 'password';
      p.type = open ? 'text' : 'password';
      $('eyeOpen').style.display = open ? 'none' : 'block';
      $('eyeShut').style.display = open ? 'block' : 'none';
    };
    [$('rEmail'), $('rPass')].forEach(i => i.addEventListener('input', () => i.closest('.field').classList.remove('bad')));
    $('loginForm').onsubmit = async e => {
      e.preventDefault();
      const email = $('rEmail').value.trim();
      const password = $('rPass').value;
      let ok = true;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $('fEmail').classList.add('bad'); ok = false; }
      if (password.length < 1) { $('fPass').classList.add('bad'); ok = false; }
      if (!ok) return;
      const btn = $('submitBtn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spin"></span>Signing in…';
      try {
        await auth.login(email, password);
        toast('✓ Signed in');
        app.init();
      } catch (err) {
        toast('✗ ' + err.message);
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    };
  }
};