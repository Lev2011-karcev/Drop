const loginUI = {
  init() {
    this.bind();
  },
  show() {
    $('view-login').style.display = 'flex';
    $('view-signup').style.display = 'none';
    $('view-dashboard').style.display = 'none';
  },
  bind() {
    $('toSignup').onclick = () => signupUI.show();
    $('helpBtn').onclick = () => toast('Demo: help unavailable');
    $('closeBox').onclick = () => toast('Demo: cannot close');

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