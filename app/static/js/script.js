// ===== Демо-хранилище аккаунтов =====
const USERS_KEY = 'notehub.users';
const SESSION_KEY = 'notehub.session';

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* повреждённые данные — пересоздаём */ }
  const seed = [{ name: 'Антон Коробкин', email: 'anton@notehub.com', password: '12345678' }];
  localStorage.setItem(USERS_KEY, JSON.stringify(seed));
  return seed;
}

// ===== Баннер =====
const banner = document.getElementById('banner');
const bannerText = document.getElementById('banner-text');

function showBanner(kind, text) {
  banner.hidden = false;
  banner.classList.remove('banner--error', 'banner--success');
  banner.classList.add(kind === 'error' ? 'banner--error' : 'banner--success');
  banner.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  bannerText.textContent = text;
}

function hideBanner() {
  banner.hidden = true;
}

banner.querySelector('.banner__close').addEventListener('click', hideBanner);

// Пришли с регистрации — зелёный баннер
if (new URLSearchParams(location.search).get('registered') === '1') {
  showBanner('success', 'Аккаунт создан. Войдите, чтобы продолжить.');
}

// ===== Глазик =====
const eye = document.querySelector('.eye');
const password = document.getElementById('password');

eye.addEventListener('click', () => {
  const show = password.type === 'password';
  password.type = show ? 'text' : 'password';
  eye.classList.toggle('eye--on', show);
  eye.setAttribute('aria-pressed', String(show));
  eye.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
});

// ===== Вход: своя валидация вместо нативных пузырей =====
const form = document.getElementById('login-form');
const email = document.getElementById('email');

[email, password].forEach((input) => input.addEventListener('input', hideBanner));

form.addEventListener('submit', (e) => {
  e.preventDefault();
  hideBanner();

  if (!email.value.trim() || !password.value) {
    showBanner('error', 'Заполните это поле.');
    (email.value.trim() ? password : email).focus();
    return;
  }

  if (!email.checkValidity()) {
    showBanner('error', 'Введите корректный email.');
    email.focus();
    return;
  }

  const users = loadUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.value.trim().toLowerCase() && u.password === password.value
  );

  if (!user) {
    showBanner('error', 'Неверный адрес почты или пароль');
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
  showBanner('success', 'Вход выполнен. Открываем заметки…');
  form.querySelector('.btn').disabled = true;
  setTimeout(() => { location.href = 'notes.html'; }, 900);
});