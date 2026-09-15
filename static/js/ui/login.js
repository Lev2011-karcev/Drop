const loginUI = {
  init() {
    this.bind();
  },
  show() {
    $('view-login').style.display = 'flex';
    $('view-signup').style.display = 'none';
    $('view-dashboard').style.display = 'none';
    $('view-forgot').style.display = 'none';
    $('view-reset').style.display = 'none';
  },
  bind() {
    $('toSignup').onclick = () => signupUI.show();
    $('helpBtn').onclick = () => toast(i18n.t('toastDemoHelp'));
    $('closeBox').onclick = () => toast(i18n.t('toastDemoClose'));

    // === FORGOT PASSWORD ===
    $('forgotLink').onclick = (e) => {
      e.preventDefault();
      $('view-login').style.display = 'none';
      $('view-forgot').style.display = 'flex';
    };
    $('backFromForgot').onclick = () => this.show();
    $('closeBoxForgot').onclick = () => toast(i18n.t('toastDemoClose'));
    $('forgotEmail').addEventListener('input', () => $('fForgotEmail').classList.remove('bad'));
    
    $('forgotForm').onsubmit = async (e) => {
      e.preventDefault();
      const email = $('forgotEmail').value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        $('fForgotEmail').classList.add('bad');
        return;
      }
      const btn = $('forgotBtn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spin"></span>' + i18n.t('sending');
      try {
        await apiClient.post('/forgot-password', { email: email });
        toast(i18n.t('toastCodeSent'));
        $('resetEmail').value = email; // Передаем email на экран сброса
        $('view-forgot').style.display = 'none';
        $('view-reset').style.display = 'flex';
      } catch (err) {
        toast('✗ ' + (err.message || 'Failed to send'));
      } finally {
        btn.disabled = false;
        btn.textContent = i18n.t('sendCode');
      }
    };

    // === RESET PASSWORD ===
    $('closeBoxReset').onclick = () => toast(i18n.t('toastDemoClose'));
    $('backFromReset').onclick = () => {
      $('view-reset').style.display = 'none';
      $('view-forgot').style.display = 'flex';
    };
    [$('resetCode'), $('resetPass'), $('resetConfirm')].forEach(i =>
      i.addEventListener('input', () => i.closest('.field').classList.remove('bad'))
    );
    
    $('resetForm').onsubmit = async (e) => {
      e.preventDefault();
      const email = $('resetEmail').value.trim();
      const code = $('resetCode').value.trim();
      const pass = $('resetPass').value;
      const confirm = $('resetConfirm').value;
      let ok = true;
      if (code.length < 1) { $('fResetCode').classList.add('bad'); ok = false; }
      if (pass.length < 6) { $('fResetPass').classList.add('bad'); ok = false; }
      if (pass !== confirm) { $('fResetConfirm').classList.add('bad'); ok = false; }
      if (!ok) return;

      const btn = $('resetBtn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spin"></span>' + i18n.t('resetting');
      try {
        await apiClient.post('/reset-password', { 
          email: email,
          code: code,
          password: pass 
        });
        toast(i18n.t('toastReset'));
        $('resetForm').reset();
        this.show();
      } catch (err) {
        toast('✗ ' + (err.message || 'Invalid code or email'));
        btn.disabled = false;
        btn.textContent = i18n.t('resetBtn');
      }
    };

    // === LOGIN ===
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
      btn.innerHTML = '<span class="spin"></span>' + i18n.t('signingIn');
      try {
        await auth.login(email, password);
        toast(i18n.t('toastSignedIn'));
        app.init();
      } catch (err) {
        toast('✗ ' + err.message);
        btn.disabled = false;
        btn.textContent = i18n.t('signIn');
      }
    };
  }
};