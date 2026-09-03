const forgotUI = {
  init() {
    // Перезаписываем старый onclick из login.js
    $('forgotLink').onclick = (e) => {
      e.preventDefault();
      this.show();
    };

    $('backFromForgot').onclick = () => loginUI.show();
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
        await apiClient.post('/forgot-password', { Email: email });
        toast('✓ Check your email for reset link');
        loginUI.show();
      } catch (err) {
        toast('✗ ' + (err.message || 'Failed to send'));
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send Reset Link';
      }
    };
  },
  show() {
    $('view-login').style.display = 'none';
    $('view-signup').style.display = 'none';
    $('view-forgot').style.display = 'flex';
    $('view-reset').style.display = 'none';
    $('view-dashboard').style.display = 'none';
  }
};

const resetUI = {
  token: null,
  init() {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      this.token = token;
      this.show();
    }

    $('closeBoxReset').onclick = () => toast('Demo: cannot close');

    [$('resetPass'), $('resetConfirm')].forEach(i =>
      i.addEventListener('input', () => i.closest('.field').classList.remove('bad'))
    );

    $('resetForm').onsubmit = async (e) => {
      e.preventDefault();
      const pass = $('resetPass').value;
      const confirm = $('resetConfirm').value;
      let ok = true;
      if (pass.length < 6) { $('fResetPass').classList.add('bad'); ok = false; }
      if (pass !== confirm) { $('fResetConfirm').classList.add('bad'); ok = false; }
      if (!ok) return;

      const btn = $('resetBtn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spin"></span>Resetting…';
      try {
        await apiClient.post('/reset-password', { Token: this.token, Password: pass });
        toast('✓ Password reset. Sign in now.');
        window.history.replaceState({}, document.title, '/');
        loginUI.show();
      } catch (err) {
        toast('✗ ' + (err.message || 'Invalid or expired token'));
        btn.disabled = false;
        btn.textContent = 'Reset Password';
      }
    };
  },
  show() {
    $('view-login').style.display = 'none';
    $('view-signup').style.display = 'none';
    $('view-forgot').style.display = 'none';
    $('view-reset').style.display = 'flex';
    $('view-dashboard').style.display = 'none';
  }
};