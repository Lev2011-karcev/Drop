const i18n = {
  lang: localStorage.getItem('drop_lang') || (navigator.language.startsWith('ru') ? 'ru' : 'en'),

  dict: {
    en: {
      welcome: 'Welcome to DROP',
      loginHint: 'Enter your email and password to access your <b>DROP</b> account.',
      email: 'EMAIL',
      password: 'PASSWORD',
      signIn: 'Sign In',
      signingIn: 'Signing in…',
      forgot: 'Forgot password?',
      newToDrop: 'New to DROP?',
      createAccount: 'Create an account',
      createAccTitle: 'Create DROP Account',
      signupHint: 'Join <b>DROP</b> to start secure data exchange.',
      createAccountBtn: 'Create account',
      creating: 'Creating…',
      confirmPassword: 'CONFIRM PASSWORD',
      legal: 'By continuing you accept the <a>DROP Account Agreement</a> and the Privacy Policy.',
      back: '◀ Back',
      recoveryTitle: 'Reset Password',
      recovery: 'Password Recovery',
      recoveryHint: 'Enter your email and we\'ll send you a <b>6-digit code</b>.',
      sendCode: 'Send Code',
      sending: 'Sending…',
      spamHint: 'Check your spam folder if you don\'t see the email.',
      resetTitle: 'New Password',
      resetPassword: 'Reset password',
      resetHint: 'Enter the <b>6-digit code</b> from your email and your new password.',
      code: 'CODE',
      newPassword: 'NEW PASSWORD',
      resetBtn: 'Reset Password',
      resetting: 'Resetting…',
      errEmail: 'Please enter a valid email address.',
      errPassword: 'Please enter your password.',
      errPassMin: 'Password must be at least 6 characters.',
      errPassMatch: 'Passwords do not match.',
      errCode: 'Please enter the code from email.',
      requests: 'Requests',
      profile: 'Profile',
      sites: 'Sites',
      settings: 'Settings',
      welcomeNav: 'Welcome',
      incomingRequests: 'Incoming Requests',
      noPendingRequests: 'No pending requests',
      firstName: 'FIRST NAME',
      lastName: 'LAST NAME',
      phone: 'PHONE',
      country: 'COUNTRY',
      city: 'CITY',
      birthDate: 'BIRTH DATE',
      address: 'ADDRESS',
      saveProfile: 'Save Profile',
      saving: 'Saving…',
      yourSites: 'Your Sites',
      registered: '{n} registered',
      noSites: 'No sites connected yet.',
      account: 'Account',
      signedInAs: 'Signed in as',
      logout: 'Logout',
      language: 'Language',
      requestedFields: 'Requested Data Fields',
      missingBanner: 'Some fields are missing.',
      fillProfile: 'Fill in Profile →',
      missingFromProfile: 'MISSING FROM PROFILE',
      decline: 'DECLINE',
      sendData: 'SEND DATA →',
      requestHash: 'Request #{id}',
      unknownSite: 'Unknown site',
      publicKey: 'PUBLIC KEY:',
      copy: 'COPY',
      keyCopied: '✓ Key copied',
      requestHistory: 'REQUEST HISTORY',
      noRequestsYet: 'No requests yet',
      fulfilled: '✓ FULFILLED',
      pendingState: '⏳ PENDING',
      toastSignedIn: '✓ Signed in',
      toastCreated: '✓ Account created. Sign in now.',
      toastCodeSent: '✓ Check your email for the code',
      toastReset: '✓ Password reset. Sign in now.',
      toastSelectField: '✗ Select at least one field to send',
      toastNoKeys: '✗ Keys not found. Log out → Sign Up to generate keys.',
      toastSignFail: '✗ Failed to sign message',
      toastDataSent: '✓ Data sent to {title}',
      toastProfileSaved: '✓ Profile saved',
      toastProfileFail: '✗ Failed to save',
      toastDemoClose: 'Demo: cannot close',
      toastDemoHelp: 'Demo: help unavailable',
      toastWsToken: '✗ Failed to get WS token',
      toastWsOffline: 'Offline',
      toastWsOnline: 'Online',
      toastKeysMissing: ' Keys missing — sign up again to restore signing',
      toastNewRequest: 'New request received',
      footerCopyright: '© 2000–2026 DROP',
      heroSub: 'change your life'
    },
    ru: {
      welcome: 'Вход в DROP',
      loginHint: 'Введите email и пароль для доступа к аккаунту <b>DROP</b>.',
      email: 'EMAIL',
      password: 'ПАРОЛЬ',
      signIn: 'Войти',
      signingIn: 'Вход…',
      forgot: 'Забыли пароль?',
      newToDrop: 'Впервые в DROP?',
      createAccount: 'Создать аккаунт',
      createAccTitle: 'Создание аккаунта DROP',
      signupHint: 'Присоединяйтесь к <b>DROP</b> для безопасного обмена данными.',
      createAccountBtn: 'Создать аккаунт',
      creating: 'Создание…',
      confirmPassword: 'ПОДТВЕРДИТЕ ПАРОЛЬ',
      legal: 'Продолжая, вы принимаете <a>Соглашение DROP</a> и Политику конфиденциальности.',
      back: '◀ Назад',
      recoveryTitle: 'Сброс пароля',
      recovery: 'Восстановление пароля',
      recoveryHint: 'Введите email — мы отправим <b>6-значный код</b>.',
      sendCode: 'Отправить код',
      sending: 'Отправка…',
      spamHint: 'Проверьте папку «Спам», если письмо не пришло.',
      resetTitle: 'Новый пароль',
      resetPassword: 'Сброс пароля',
      resetHint: 'Введите <b>6-значный код</b> из письма и новый пароль.',
      code: 'КОД',
      newPassword: 'НОВЫЙ ПАРОЛЬ',
      resetBtn: 'Сбросить пароль',
      resetting: 'Сброс…',
      errEmail: 'Введите корректный email.',
      errPassword: 'Введите пароль.',
      errPassMin: 'Пароль должен быть не короче 6 символов.',
      errPassMatch: 'Пароли не совпадают.',
      errCode: 'Введите код из письма.',
      requests: 'Запросы',
      profile: 'Профиль',
      sites: 'Сайты',
      settings: 'Настройки',
      welcomeNav: 'Добро пожаловать',
      incomingRequests: 'Входящие запросы',
      noPendingRequests: 'Нет ожидающих запросов',
      firstName: 'ИМЯ',
      lastName: 'ФАМИЛИЯ',
      phone: 'ТЕЛЕФОН',
      country: 'СТРАНА',
      city: 'ГОРОД',
      birthDate: 'ДАТА РОЖДЕНИЯ',
      address: 'АДРЕС',
      saveProfile: 'Сохранить профиль',
      saving: 'Сохранение…',
      yourSites: 'Ваши сайты',
      registered: 'Зарегистрировано: {n}',
      noSites: 'Сайты пока не подключены.',
      account: 'Аккаунт',
      signedInAs: 'Вы вошли как',
      logout: 'Выйти',
      language: 'Язык',
      requestedFields: 'Запрошенные поля',
      missingBanner: 'Некоторые поля не заполнены.',
      fillProfile: 'Заполнить профиль →',
      missingFromProfile: 'НЕТ В ПРОФИЛЕ',
      decline: 'ОТКЛОНИТЬ',
      sendData: 'ОТПРАВИТЬ →',
      requestHash: 'Запрос #{id}',
      unknownSite: 'Неизвестный сайт',
      publicKey: 'ПУБЛИЧНЫЙ КЛЮЧ:',
      copy: 'КОПИР.',
      keyCopied: '✓ Ключ скопирован',
      requestHistory: 'ИСТОРИЯ ЗАПРОСОВ',
      noRequestsYet: 'Запросов пока нет',
      fulfilled: '✓ ВЫПОЛНЕН',
      pendingState: '⏳ ОЖИДАЕТ',
      toastSignedIn: '✓ Выполнен вход',
      toastCreated: '✓ Аккаунт создан. Теперь войдите.',
      toastCodeSent: '✓ Код отправлен на email',
      toastReset: '✓ Пароль изменён. Теперь войдите.',
      toastSelectField: '✗ Выберите хотя бы одно поле',
      toastNoKeys: ' Ключи не найдены. Выйдите → зарегистрируйтесь заново.',
      toastSignFail: '✗ Не удалось подписать сообщение',
      toastDataSent: '✓ Данные отправлены: {title}',
      toastProfileSaved: '✓ Профиль сохранён',
      toastProfileFail: '✗ Не удалось сохранить',
      toastDemoClose: 'Демо: нельзя закрыть',
      toastDemoHelp: 'Демо: справка недоступна',
      toastWsToken: '✗ Не удалось получить WS-токен',
      toastWsOffline: 'Не в сети',
      toastWsOnline: 'В сети',
      toastKeysMissing: '⚠ Ключи не найдены — зарегистрируйтесь заново для подписи',
      toastNewRequest: 'Получен новый запрос',
      footerCopyright: '© 2000–2026 DROP',
      heroSub: 'change your life'
    }
  },

  t(key, params = {}) {
    let s = this.dict[this.lang][key] ?? this.dict.en[key] ?? key;
    for (const [k, v] of Object.entries(params)) {
      s = s.replaceAll(`{${k}}`, String(v));
    }
    return s;
  },

  setLang(lang) {
    if (!this.dict[lang]) return;
    this.lang = lang;
    localStorage.setItem('drop_lang', lang);
    document.documentElement.lang = lang;
    this.apply();
  },

  apply() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = this.t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = this.t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      el.placeholder = this.t(el.dataset.i18nPh);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      el.title = this.t(el.dataset.i18nTitle);
    });
    
    document.querySelectorAll('.lang-btn').forEach(btn => {
      const isActive = btn.dataset.lang === this.lang;
      btn.classList.toggle('active', isActive);
      
      if (isActive) {
        btn.style.background = '#000';
        btn.style.color = '#fff';
      } else {
        btn.style.background = '#fff';
        btn.style.color = '#000';
      }
    });

    if (window.dashboardUI) {
      dashboardUI.renderRequests();
      if (dashboardUI.sites && dashboardUI.sites.length) {
        dashboardUI.renderSites();
      }
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  i18n.apply();
});