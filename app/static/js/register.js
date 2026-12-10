// Демо-аккаунты, общие с входом
var users = [
  { name: 'Антон Коробкин', email: 'anton@notehub.com', password: '12345678' },
  { name: 'tsh', email: 'tsh@notehub.com', password: '12345678' }
];
var saved = localStorage.getItem('notehub.users');
if (saved) users = JSON.parse(saved);
else localStorage.setItem('notehub.users', JSON.stringify(users));

var TEXTS = {
  empty: 'Заполните это поле.',
  emailBad: 'Введите корректный email.',
  nameTaken: 'Это имя уже занято',
  emailTaken: 'Пользователь с такой почтой уже есть',
  passRule: 'Пароль должен быть от 8 до 16 символов и содержать заглавную и строчную буквы, цифру и спецсимвол',
  noMatch: 'Пароли не совпадают'
};
var PASS_HINT = 'От 8 до 16 символов: латиница (A–Z, a–z), цифры и спецсимвол (!@#$...).';

var form = document.getElementById('reg-form');
var name = document.getElementById('name');
var email = document.getElementById('email');
var password = document.getElementById('password');
var repeat = document.getElementById('repeat');

var nameHint = document.getElementById('name-hint');
var emailHint = document.getElementById('email-hint');
var passHint = document.getElementById('password-hint');
var repeatHint = document.getElementById('repeat-hint');

// Глазики
var eyes = document.querySelectorAll('.eye');
for (var i = 0; i < eyes.length; i++) {
  eyes[i].onclick = function () {
    var input = document.getElementById(this.getAttribute('data-for'));
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    this.classList.toggle('on', show);
    this.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
  };
}

// Ошибки полей
function errName() {
  var v = name.value.trim();
  if (!v) return TEXTS.empty;
  for (var i = 0; i < users.length; i++) {
    if (users[i].name.toLowerCase() === v.toLowerCase()) return TEXTS.nameTaken;
  }
  return null;
}

function errEmail() {
  var v = email.value.trim();
  if (!v) return TEXTS.empty;
  if (v.indexOf('@') === -1 || v.indexOf('.') === -1) return TEXTS.emailBad;
  for (var i = 0; i < users.length; i++) {
    if (users[i].email.toLowerCase() === v.toLowerCase()) return TEXTS.emailTaken;
  }
  return null;
}

function errPass() {
  var v = password.value;
  if (!v) return TEXTS.passRule;
  if (v.length < 8 || v.length > 16) return TEXTS.passRule;
  if (!/[A-Z]/.test(v) || !/[a-z]/.test(v)) return TEXTS.passRule;
  if (!/[0-9]/.test(v) || !/[^A-Za-z0-9]/.test(v)) return TEXTS.passRule;
  return null;
}

function errRepeat() {
  if (!repeat.value || repeat.value !== password.value) return TEXTS.noMatch;
  return null;
}

// Красим поле и подсказку. neutral — текст подсказки, когда ошибки нет
function paint(input, hint, msg, neutral) {
  if (msg) {
    input.classList.add('err');
    hint.hidden = false;
    hint.className = 'hint err';
    hint.textContent = msg;
  } else {
    input.classList.remove('err');
    if (neutral) {
      hint.hidden = false;
      hint.className = 'hint';
      hint.textContent = neutral;
    } else {
      hint.hidden = true;
    }
  }
}

function paintName() { paint(name, nameHint, errName()); }
function paintEmail() { paint(email, emailHint, errEmail()); }
function paintPass() { paint(password, passHint, errPass(), PASS_HINT); }
function paintRepeat() { paint(repeat, repeatHint, errRepeat()); }

// После первой отправки ошибки перепроверяются на лету
var submitted = false;

name.oninput = function () { if (submitted) paintName(); };
email.oninput = function () { if (submitted) paintEmail(); };
password.oninput = function () {
  if (submitted) { paintPass(); paintRepeat(); }
};
repeat.oninput = function () { if (submitted) paintRepeat(); };

form.onsubmit = function (e) {
  e.preventDefault();
  submitted = true;

  paintName();
  paintEmail();
  paintPass();
  paintRepeat();

  var firstBad = form.querySelector('.input.err');
  if (firstBad) {
    firstBad.focus();
    return;
  }

  users.push({
    name: name.value.trim(),
    email: email.value.trim(),
    password: password.value
  });
  localStorage.setItem('notehub.users', JSON.stringify(users));
  location.href = 'index.html?registered=1';
};