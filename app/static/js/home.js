// ===== Сессия: без входа сюда нельзя =====
const SESSION_KEY = 'notehub.session';
const NOTES_KEY = 'notehub.notes';
const SIDEBAR_KEY = 'notehub.sidebar';

const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
if (!session) {
  location.replace('index.html');
}

// ===== Демо-заметки для сайдбора =====
const days = (n) => new Date(Date.now() + n * 86400000).toISOString();

const SEED_NOTES = [
  { id: 'n1', title: 'Проект',          category: 'Работа', visibility: 'personal', deadline: days(3)  },
  { id: 'n2', title: 'Конспект по БД',  category: 'Учёба',  visibility: 'personal', deadline: null    },
  { id: 'n3', title: 'План спринта',    category: null,     visibility: 'personal', deadline: days(1) },
  { id: 'n4', title: 'Архитектура',     category: 'Работа', visibility: 'personal', deadline: days(-2)},
  { id: 'n5', title: 'Идеи',            category: 'Учёба',  visibility: 'public',   deadline: null    },
  { id: 'n6', title: 'ТЗ',              category: 'Работа', visibility: 'public',   deadline: null    },
  { id: 'n7', title: 'Правила проекта', category: null,     visibility: 'public',   deadline: null    },
  { id: 'n8', title: 'БД',              category: 'Учёба',  visibility: 'public',   deadline: days(-1)}
];

function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* пересоздаём */ }
  localStorage.setItem(NOTES_KEY, JSON.stringify(SEED_NOTES));
  return SEED_NOTES;
}

const CLOCK_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
  'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });

function renderLists() {
  const notes = loadNotes();
  const boxes = {
    personal: document.getElementById('list-personal'),
    public: document.getElementById('list-public')
  };
  boxes.personal.innerHTML = '';
  boxes.public.innerHTML = '';

  notes.forEach((note) => {
    const item = document.createElement('a');
    item.className = 'note-item';
    item.href = 'notes.html#note-' + note.id;

    const name = document.createElement('span');
    name.className = 'note-item__name';
    name.textContent = note.title;
    item.appendChild(name);

    if (note.category) {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = note.category;
      item.appendChild(chip);
    }

    if (note.deadline) {
      const overdue = new Date(note.deadline).getTime() < Date.now();
      const clock = document.createElement('span');
      clock.className = 'clock' + (overdue ? ' clock--overdue' : '');
      clock.title = (overdue ? 'Просрочено до ' : 'Срок до ') + dateFmt.format(new Date(note.deadline));
      clock.innerHTML = CLOCK_SVG;
      item.appendChild(clock);
    }

    boxes[note.visibility].appendChild(item);
  });
}

renderLists();
// Таймер живой: раз в минуту просроченные становятся красными
setInterval(renderLists, 60000);

// ===== Аватар =====
const initials = (session.name || '?')
  .split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
document.getElementById('avatar-initials').textContent = initials;

const avatarBtn = document.getElementById('avatar-btn');
const avatarMenu = document.getElementById('avatar-menu');

avatarBtn.addEventListener('click', () => {
  const open = avatarMenu.hidden;
  avatarMenu.hidden = !open;
  avatarBtn.setAttribute('aria-expanded', String(open));
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.avatar-wrap')) {
    avatarMenu.hidden = true;
    avatarBtn.setAttribute('aria-expanded', 'false');
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    avatarMenu.hidden = true;
    avatarBtn.setAttribute('aria-expanded', 'false');
  }
});

document.getElementById('logout').addEventListener('click', () => {
  localStorage.removeItem(SESSION_KEY);
  location.href = 'index.html';
});

// ===== Сайдбар: свернуть / развернуть =====
const layout = document.getElementById('layout');

function setSidebar(state) {
  layout.dataset.sidebar = state;
  localStorage.setItem(SIDEBAR_KEY, state);
}

if (localStorage.getItem(SIDEBAR_KEY) === 'collapsed') setSidebar('collapsed');

document.getElementById('sidebar-close').addEventListener('click', () => setSidebar('collapsed'));
document.getElementById('sidebar-open').addEventListener('click', () => setSidebar('open'));

// ===== Поиск в шапке =====
document.getElementById('header-search').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = e.target.querySelector('input').value.trim();
  location.href = 'notes.html' + (q ? '?q=' + encodeURIComponent(q) : '');
});