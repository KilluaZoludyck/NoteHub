// ===== Хранилище аккаунтов (общее с входом) =====
const USERS_KEY = 'notehub.users';

const SEED = [
  { name: 'Антон Коробкин', email: 'anton@notehub.com', password: '12345678' },
  { name: 'tsh', email: 'tsh@notehub.com', password: '12345678' }
];

function loadUsers() {
  let users = [];
  try {
    users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch (e) { users = []; }
  // гарантируем демо-аккаунты из макета
  SEED.forEach((seed) => {
    if (!users.some((u) => u.email.toLowerCase() === seed.email.toLowerCase())) users.push(seed);
  });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return users;
}

// ===== Тексты ошибок из макета =====
const MSG = {
  empty: 'Заполните это поле.',
  emailFormat: 'Введите корректный email.',
  nameTaken: 'Это имя уже занято',
  emailTaken: 'Пользователь с такой почтой уже есть',
  passwordRule: 'Пароль должен быть от 8 до 16 символов и содержать заглавную и строчную буквы, цифру и спецсимвол',
  mismatch: 'Пароли не совпадают'
};
const PASSWORD_HINT = 'От 8 до 16 символов: латиница (A–Z, a–z), цифры и спецсимвол (!@#$...).';

const SPECIAL = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/;
const CHARSET = /^[A-Za-z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]+$/;

function passwordError(value) {
  if (!value) return MSG.passwordRule;
  if (value.length < 8 || value.length > 16) return MSG.passwordRule;
  if (!CHARSET.test(value)) return MSG.passwordRule;
  if (!/[A-Z]/.test(value) || !/[a-z]/.test(value) || !/[0-9]/.test(value) || !SPECIAL.test(value)) {
    return MSG.passwordRule;
  }
  return null;
}

// ===== Поля =====
const form = document.getElementById('reg-form');
const nameInput = document.getElementById('reg-name');
const emailInput = document.getElementById('reg-email');
const passwordInput = document.getElementById('reg-password');
const repeatInput = document.getElementById('reg-repeat');

const hints = {
  name: document.getElementById('name-hint'),
  email: document.getElementById('email-hint'),
  password: document.getElementById('password-hint'),
  repeat: document.getElementById('repeat-hint')
};

function setError(input, hint, message, neutral) {
  input.classList.toggle('input--error', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (message) {
    hint.hidden = false;
    hint.textContent = message;
    hint.classList.add('field__hint--error');
  } else if (neutral) {
    hint.hidden = false;
    hint.textContent = neutral;
    hint.classList.remove('field__hint--error');
  } else {
    hint.hidden = true;
    hint.classList.remove('field__hint--error');
  }
}

function validateName(users) {
  const value = nameInput.value.trim();
  if (!value) return MSG.empty;
  if (users.some((u) => u.name.toLowerCase() === value.toLowerCase())) return MSG.nameTaken;
  return null;
}

function validateEmail(users) {
  const value = emailInput.value.trim();
  if (!value) return MSG.empty;
  if (!emailInput.checkValidity()) return MSG.emailFormat;
  if (users.some((u) => u.email.toLowerCase() === value.toLowerCase())) return MSG.emailTaken;
  return null;
}

function validateRepeat() {
  if (!repeatInput.value || repeatInput.value !== passwordInput.value) return MSG.mismatch;
  return null;
}

function validateAll(users) {
  const errors = {
    name: validateName(users),
    email: validateEmail(users),
    password: passwordError(passwordInput.value),
    repeat: validateRepeat()
  };
  setError(nameInput, hints.name, errors.name);
  setError(emailInput, hints.email, errors.email);
  setError(passwordInput, hints.password, errors.password, PASSWORD_HINT);
  setError(repeatInput, hints.repeat, errors.repeat);
  return !errors.name && !errors.email && !errors.password && !errors.repeat;
}

// ===== Глазики =====
document.querySelectorAll('.eye').forEach((btn) => {
  const input = document.getElementById(btn.dataset.for);
  btn.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.classList.toggle('eye--on', show);
    btn.setAttribute('aria-pressed', String(show));
    btn.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
  });
});

// ===== Живая перепроверка после первой отправки =====
let submitted = false;

function revalidate(input) {
  if (!submitted) return;
  const users = loadUsers();
  if (input === nameInput) setError(nameInput, hints.name, validateName(users));
  if (input === emailInput) setError(emailInput, hints.email, validateEmail(users));
  if (input === passwordInput) {
    setError(passwordInput, hints.password, passwordError(passwordInput.value), PASSWORD_HINT);
    setError(repeatInput, hints.repeat, validateRepeat());
  }
  if (input === repeatInput) setError(repeatInput, hints.repeat, validateRepeat());
}

[nameInput, emailInput, passwordInput, repeatInput].forEach((input) => {
  input.addEventListener('input', () => revalidate(input));
});

// ===== Отправка =====
form.addEventListener('submit', (e) => {
  e.preventDefault();
  submitted = true;
  const users = loadUsers();

  if (!validateAll(users)) {
    const firstBad = form.querySelector('.input--error');
    if (firstBad) firstBad.focus();
    return;
  }

  users.push({
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    password: passwordInput.value
  });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  location.href = 'index.html?registered=1';
});