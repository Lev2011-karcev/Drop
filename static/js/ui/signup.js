const signupUI = {
  show() {
    $('view-login').style.display = 'none';
    $('view-signup').style.display = 'flex';
    $('view-dashboard').style.display = 'none';
    $('view-forgot').style.display = 'none';
    $('view-reset').style.display = 'none';
  },
  init() {
    $('backFromSignup').onclick = () => loginUI.show();
    $('closeBoxSignup').onclick = () => toast(i18n.t('toastDemoClose'));
    
    [$('sEmail'), $('sPass'), $('sConfirm')].forEach(i => 
      i.addEventListener('input', () => i.closest('.field').classList.remove('bad'))
    );
    
    $('signupForm').onsubmit = async e => {
      e.preventDefault();
      const email = $('sEmail').value.trim();
      const password = $('sPass').value;
      const confirm = $('sConfirm').value;
      let ok = true;
      
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $('sfEmail').classList.add('bad'); ok = false; }
      if (password.length < 6) { $('sfPass').classList.add('bad'); ok = false; }
      if (password !== confirm) { $('sfConfirm').classList.add('bad'); ok = false; }
      if (!ok) return;
      
      const btn = $('signupBtn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spin"></span>' + i18n.t('creating');
      
      try {
        await auth.signup(email, password);
        toast(i18n.t('toastCreated'));
        loginUI.show();
        $('rEmail').value = email; // Автоматически подставляем email в форму входа
      } catch (err) {
        toast('✗ ' + err.message);
        btn.disabled = false;
        btn.textContent = i18n.t('createAccountBtn');
      }
    };
  }
};