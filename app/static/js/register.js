document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('reg-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const repeatInput = document.getElementById('repeat');

  const nameHint = document.getElementById('name-hint');
  const emailHint = document.getElementById('email-hint');
  const passwordHint = document.getElementById('password-hint');
  const repeatHint = document.getElementById('repeat-hint');

  const PASSWORD_HINT =
    'От 8 до 16 символов: латиница (A–Z, a–z), цифры и спецсимвол (!@#$...).';

  const PASSWORD_RE =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$/;

  function showError(input, hint, message) {
    input.classList.add('err');
    hint.hidden = false;
    hint.className = 'hint err';
    hint.textContent = message;
  }

  function clearError(input, hint, neutralText) {
    input.classList.remove('err');

    if (neutralText) {
      hint.hidden = false;
      hint.className = 'hint';
      hint.textContent = neutralText;
    } else {
      hint.hidden = true;
    }
  }

  function validateName() {
    const value = nameInput.value.trim();

    if (!value) {
      showError(nameInput, nameHint, 'Заполните это поле.');
      return false;
    }

    clearError(nameInput, nameHint);
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();

    if (!value) {
      showError(emailInput, emailHint, 'Заполните это поле.');
      return false;
    }

    if (value.indexOf('@') === -1 || value.indexOf('.') === -1) {
      showError(emailInput, emailHint, 'Введите корректный email.');
      return false;
    }

    clearError(emailInput, emailHint);
    return true;
  }

  function validatePassword() {
    if (!PASSWORD_RE.test(passwordInput.value)) {
      showError(passwordInput, passwordHint, PASSWORD_HINT);
      return false;
    }

    clearError(passwordInput, passwordHint, PASSWORD_HINT);
    return true;
  }

  function validateRepeat() {
    if (
      !repeatInput.value ||
      repeatInput.value !== passwordInput.value
    ) {
      showError(repeatInput, repeatHint, 'Пароли не совпадают.');
      return false;
    }

    clearError(repeatInput, repeatHint);
    return true;
  }

  document.querySelectorAll('.eye').forEach(function (button) {
    button.addEventListener('click', function () {
      const input = document.getElementById(button.dataset.for);
      const show = input.type === 'password';

      input.type = show ? 'text' : 'password';
      button.classList.toggle('on', show);
      button.setAttribute(
        'aria-label',
        show ? 'Скрыть пароль' : 'Показать пароль'
      );
    });
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const validName = validateName();
    const validEmail = validateEmail();
    const validPassword = validatePassword();
    const validRepeat = validateRepeat();

    if (!validName || !validEmail || !validPassword || !validRepeat) {
      const firstError = form.querySelector('.input.err');
      if (firstError) firstError.focus();
      return;
    }

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: nameInput.value.trim(),
          email: emailInput.value.trim(),
          password: passwordInput.value,
          confirm_password: repeatInput.value
        })
      });

      const data = await response.json().catch(function () {
        return {};
      });

      if (!response.ok) {
        throw new Error(data.error || 'Ошибка регистрации');
      }

      location.href = 'index.html?registered=1';
    } catch (error) {
      showError(emailInput, emailHint, error.message);
    }
  });
});