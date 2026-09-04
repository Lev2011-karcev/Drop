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
    $('helpBtn').onclick = () => toast('Demo: help unavailable');
    $('closeBox').onclick = () => toast('Demo: cannot close');

    // === FORGOT PASSWORD ===
    $('forgotLink').onclick = (e) => {
      e.preventDefault();
      $('view-login').style.display = 'none';
      $('view-forgot').style.display = 'flex';
    };
    $('backFromForgot').onclick = () => this.show();
    $('closeBoxForgot').onclick = () => toast('Demo: cannot close');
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
      btn.innerHTML = '<span class="spin"></span>Sending…';
      try {
        await apiClient.post('/forgot-password', { email: email });
        toast('✓ Check your email for the code');
        $('resetEmail').value = email;
        $('view-forgot').style.display = 'none';
        $('view-reset').style.display = 'flex';
      } catch (err) {
        toast('✗ ' + (err.message || 'Failed to send'));
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send Code';
      }
    };

    // === RESET PASSWORD ===
    $('closeBoxReset').onclick = () => toast('Demo: cannot close');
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
      btn.innerHTML = '<span class="spin"></span>Resetting…';
      try {
        await apiClient.post('/reset-password', { 
          email: email,
          code: code,
          password: pass 
        });
        toast('✓ Password reset. Sign in now.');
        $('resetForm').reset();
        this.show();
      } catch (err) {
        toast('✗ ' + (err.message || 'Invalid code or email'));
        btn.disabled = false;
        btn.textContent = 'Reset Password';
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