// Демо-аккаунты, как в макете
var users = [
  { name: 'Антон Коробкин', email: 'anton@notehub.com', password: '12345678' },
  { name: 'tsh', email: 'tsh@notehub.com', password: '12345678' }
];
var saved = localStorage.getItem('notehub.users');
if (saved) users = JSON.parse(saved);
else localStorage.setItem('notehub.users', JSON.stringify(users));

var panel = document.getElementById('panel');
var banner = document.getElementById('banner');
var bannerText = document.getElementById('banner-text');
var form = document.getElementById('login-form');
var email = document.getElementById('email');
var password = document.getElementById('password');
var eye = document.getElementById('eye');

// Показать баннер: type = 'error' или 'ok'
function showBanner(type, text) {
  banner.hidden = false;
  banner.className = 'banner ' + type;
  bannerText.textContent = text;
  panel.classList.add('with-banner');
}

function hideBanner() {
  banner.hidden = true;
  panel.classList.remove('with-banner');
}

document.getElementById('banner-close').onclick = hideBanner;

// Пришли с регистрации
if (location.search.indexOf('registered=1') !== -1) {
  showBanner('ok', 'Аккаунт создан. Войдите, чтобы продолжить');
}

// Глазик
eye.onclick = function () {
  var show = password.type === 'password';
  password.type = show ? 'text' : 'password';
  eye.classList.toggle('on', show);
  eye.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
};

// Вход
form.onsubmit = function (e) {
  e.preventDefault();
  hideBanner();

  if (!email.value.trim() || !password.value) {
    showBanner('error', 'Заполните это поле.');
    return;
  }
  if (email.value.indexOf('@') === -1 || email.value.indexOf('.') === -1) {
    showBanner('error', 'Введите корректный email.');
    return;
  }

  var user = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email === email.value.trim() && users[i].password === password.value) user = users[i];
  }

  if (!user) {
    showBanner('error', 'Неверный адрес почты или пароль');
    return;
  }

  localStorage.setItem('notehub.session', JSON.stringify({ name: user.name, email: user.email }));
  showBanner('ok', 'Вход выполнен. Открываем домашнюю…');
  setTimeout(function () { location.href = 'home.html'; }, 900);
};