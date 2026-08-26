const dashboardUI = {
  show(user) {
    $('view-login').style.display = 'none';
    $('view-signup').style.display = 'none';
    $('view-dashboard').style.display = 'flex';
    $('dashEmail').textContent = user.email || user.Email || 'User';
  },
  init() {
    $('btnLogout').onclick = () => auth.logout();
  }
};