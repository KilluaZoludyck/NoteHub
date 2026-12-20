// Без входа сюда нельзя
let session = null;

// Демо-заметки: дедлайны относительно сегодня, чтобы просрочка была видна
function days(n) { return new Date(Date.now() + n * 86400000).toISOString(); }

var seed = [
  { id: 'n1', title: 'Проект',          category: 'Работа', visibility: 'personal', deadline: days(3)  },
  { id: 'n2', title: 'Конспект по БД',  category: 'Учёба',  visibility: 'personal', deadline: null    },
  { id: 'n3', title: 'План спринта',    category: null,     visibility: 'personal', deadline: days(1) },
  { id: 'n4', title: 'Архитектура',     category: 'Работа', visibility: 'personal', deadline: days(-2)},
  { id: 'n5', title: 'Идеи',            category: 'Учёба',  visibility: 'public',   deadline: null    },
  { id: 'n6', title: 'ТЗ',              category: 'Работа', visibility: 'public',   deadline: null    },
  { id: 'n7', title: 'Правила проекта', category: null,     visibility: 'public',   deadline: null    },
  { id: 'n8', title: 'БД',              category: 'Учёба',  visibility: 'public',   deadline: days(-1)}
];

var notes = seed;
var savedNotes = localStorage.getItem('notehub.notes');
if (savedNotes) notes = JSON.parse(savedNotes);
else localStorage.setItem('notehub.notes', JSON.stringify(notes));

var CLOCK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
var dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });


// Загрузка пользователя и заметок
async function loadSession() {
  const data = await api('/api/me');
  session = data.user;

  const initials = (session.name || '?')
    .split(/\s+/)
    .map(function (w) { return w[0]; })
    .slice(0, 2)
    .join('')
    .toUpperCase();

  document.getElementById('avatar-initials').textContent = initials;
}

async function loadNotes() {
  const my = await api('/api/notes?scope=my');
  const pub = await api('/api/notes?scope=public');

  notes = my.notes.concat(pub.notes).map(function (n) {
    return {
      id: n.id,
      title: n.title,
      category: n.category,
      visibility: n.pub ? 'public' : 'personal',
      deadline: n.deadline || null
    };
  });

  render();
}

loadSession()
  .then(loadNotes)
  .catch(function () {
    location.replace('index.html');
  });


function render() {
  var boxes = {
    personal: document.getElementById('list-personal'),
    public: document.getElementById('list-public')
  };
  boxes.personal.innerHTML = '';
  boxes.public.innerHTML = '';

  for (var i = 0; i < notes.length; i++) {
    var n = notes[i];
    var a = document.createElement('a');
    a.className = 'note';
    a.href = 'notes.html#note-' + n.id;

    var name = document.createElement('span');
    name.className = 'note__name';
    name.textContent = n.title;
    a.appendChild(name);

    if (n.category) {
      var chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = n.category;
      a.appendChild(chip);
    }

    if (n.deadline) {
      var overdue = new Date(n.deadline).getTime() < Date.now();
      var t = document.createElement('span');
      t.className = 'timer' + (overdue ? ' overdue' : '');
      t.title = (overdue ? 'Просрочено до ' : 'Срок до ') + dateFmt.format(new Date(n.deadline));
      t.innerHTML = CLOCK;
      a.appendChild(t);
    }

    boxes[n.visibility].appendChild(a);
  }
}


// Раз в минуту перепроверяем просрочку
setInterval(render, 60000);

// Инициалы в аватаре
var initials = (session.name || '?').split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
document.getElementById('avatar-initials').textContent = initials;

// Меню аватара
var avatarBtn = document.getElementById('avatar-btn');
var avatarMenu = document.getElementById('avatar-menu');

avatarBtn.onclick = function () {
  var open = avatarMenu.hidden;
  avatarMenu.hidden = !open;
  avatarBtn.setAttribute('aria-expanded', String(open));
};

document.onclick = function (e) {
  if (!e.target.closest('.user')) {
    avatarMenu.hidden = true;
    avatarBtn.setAttribute('aria-expanded', 'false');
  }
};

document.onkeydown = function (e) {
  if (e.key === 'Escape') {
    avatarMenu.hidden = true;
    avatarBtn.setAttribute('aria-expanded', 'false');
  }
};

document.getElementById('logout').addEventListener('click', async function (e) {
  e.preventDefault();
  try { await api('/api/logout', { method: 'POST' }); } catch (err) {}
  location.href = 'index.html';
});

// Сворачивание сайдбара
var layout = document.getElementById('layout');

function setSidebar(state) {
  layout.setAttribute('data-sidebar', state);
  localStorage.setItem('notehub.sidebar', state);
}

if (localStorage.getItem('notehub.sidebar') === 'collapsed' || window.innerWidth < 900) {
  setSidebar('collapsed');
}

document.getElementById('sidebar-close').onclick = function () { setSidebar('collapsed'); };
document.getElementById('sidebar-open').onclick = function () { setSidebar('open'); };

// Поиск в шапке
document.getElementById('search').onsubmit = function (e) {
  e.preventDefault();
  var q = this.querySelector('input').value.trim();
  location.href = 'notes.html' + (q ? '?q=' + encodeURIComponent(q) : '');
};