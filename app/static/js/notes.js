// Демо-данные в памяти: бекенд делают ребята, здесь чистый фронт.
// Набор покрывает все состояния карточек для проверки вёрстки.
let notes = [];
let nextId = 1;

var view = 'all';          // all | public
var filters = { cat: 'all', term: 'all', q: '' };
var seg = 'all';           // сегмент списка в редакторе
var editingId = null;
var pendingDelete = null;

var gridView = document.getElementById('grid-view');
var editorView = document.getElementById('editor-view');
var grid = document.getElementById('grid');
var empty = document.getElementById('empty');
var count = document.getElementById('count');
var edTitle = document.getElementById('ed-title');
var edCat = document.getElementById('ed-cat');
var edDate = document.getElementById('ed-date');
var edPublic = document.getElementById('ed-public');
var edText = document.getElementById('ed-text');

var MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
function fmt(iso) { var d = new Date(iso + 'T00:00:00'); return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
function fmtShort(iso) { var d = new Date(iso + 'T00:00:00'); return 'До ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
function overdue(iso) { return new Date(iso + 'T23:59:59') < new Date(); }
function today() { return new Date().toISOString().slice(0, 10); }
function plural(n) {
  var a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return 'заметка';
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'заметки';
  return 'заметок';
}
function byId(id) { return notes.find(function (n) { return n.id === id; }); }

var LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
var GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
var CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
var DOTS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';

/* ===== Вид 1: грид ===== */
async function loadNotes() {
  const scope = view === 'public' ? 'public' : 'my';
  const data = await api('/api/notes?scope=' + scope);
  notes = data.notes;
}

function visibleNotes() {
  return notes.filter(function (n) {
    if (view === 'public' && !n.pub) return false;
    if (filters.q && n.title.toLowerCase().indexOf(filters.q) === -1) return false;
    if (filters.cat === 'none' && n.category) return false;
    if (filters.cat !== 'all' && filters.cat !== 'none' && n.category !== filters.cat) return false;
    if (filters.term === 'with' && !n.deadline) return false;
    if (filters.term === 'without' && n.deadline) return false;
    return true;
  });
}

function renderGrid() {
  var list = visibleNotes();
  grid.innerHTML = '';
  list.forEach(function (n) {
    var card = document.createElement('article');
    card.className = 'note-card';

    var top = document.createElement('div');
    top.className = 'card-top';
    var vis = document.createElement('span');
    vis.className = 'chip';
    vis.innerHTML = (n.pub ? GLOBE : LOCK) + (n.pub ? 'Публичная' : 'Личная');
    top.appendChild(vis);
    if (n.category) {
      var cat = document.createElement('span');
      cat.className = 'chip';
      cat.textContent = n.category;
      top.appendChild(cat);
    }
    var dots = document.createElement('button');
    dots.className = 'card-menu-btn';
    dots.type = 'button';
    dots.setAttribute('aria-label', 'Меню заметки');
    dots.innerHTML = DOTS;
    dots.onclick = function (e) {
      e.stopPropagation();
      closeMenus();
      menu.hidden = false;
    };
    top.appendChild(dots);
    card.appendChild(top);

    var menu = document.createElement('div');
    menu.className = 'card-menu';
    menu.hidden = true;
    var edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = 'Редактировать';
    edit.onclick = function (e) { e.stopPropagation(); location.hash = '#note-' + n.id; };
    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'danger';
    del.textContent = 'Удалить';
    del.onclick = function (e) {
      e.stopPropagation();
      menu.hidden = true;
      pendingDelete = n.id;
      document.getElementById('delete-backdrop').hidden = false;
    };
    menu.appendChild(edit);
    menu.appendChild(del);
    card.appendChild(menu);

    var body = document.createElement('div');
    body.className = 'card-body';
    var t = document.createElement('h3');
    t.className = 'card-title';
    t.textContent = n.title;
    var p = document.createElement('p');
    p.className = 'card-text';
    p.textContent = n.text;
    body.appendChild(t);
    body.appendChild(p);
    card.appendChild(body);

    var foot = document.createElement('div');
    foot.className = 'card-foot';
    var date = document.createElement('span');
    date.className = 'card-date';
    date.textContent = fmt(n.created);
    foot.appendChild(date);
    if (n.deadline) {
      var dl = document.createElement('span');
      dl.className = 'card-deadline' + (overdue(n.deadline) ? ' overdue' : '');
      dl.innerHTML = CLOCK + fmtShort(n.deadline);
      foot.appendChild(dl);
    }
    card.appendChild(foot);

    card.onclick = function (e) {
      if (e.target.closest('.card-menu-btn') || e.target.closest('.card-menu')) return;
      location.hash = '#note-' + n.id;
    };
    grid.appendChild(card);
  });

  count.textContent = list.length + ' ' + plural(list.length);
  var none = list.length === 0;
  empty.hidden = !none;
  grid.style.display = none ? 'none' : 'grid';
  if (none) {
    var any = notes.length > 0;
    document.getElementById('empty-title').textContent = any ? 'Ничего не найдено' : 'У вас пока нет заметок';
    document.getElementById('empty-text').textContent = any ? 'Попробуйте изменить запрос или сбросить фильтры' : 'Создайте первую заметку, чтобы сохранить идеи или важные задачи';
    document.getElementById('empty-btn').textContent = any ? 'Сбросить фильтры' : 'Создать заметку';
  }
}

/* ===== Сайдбар ===== */
function renderSide() {
  var boxes = { personal: document.getElementById('side-personal'), public: document.getElementById('side-public') };
  boxes.personal.innerHTML = '';
  boxes.public.innerHTML = '';
  notes.forEach(function (n) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'side-item';
    var name = document.createElement('span');
    name.className = 'name';
    name.textContent = n.title;
    b.appendChild(name);
    if (n.category) {
      var c = document.createElement('span');
      c.className = 'side-chip';
      c.textContent = n.category;
      b.appendChild(c);
    }
    if (n.deadline) {
      var cl = document.createElement('span');
      cl.className = 'side-clock' + (overdue(n.deadline) ? ' overdue' : '');
      cl.innerHTML = CLOCK;
      b.appendChild(cl);
    }
    b.onclick = function () { location.hash = '#note-' + n.id; };
    boxes[n.pub ? 'public' : 'personal'].appendChild(b);
  });
}

/* ===== Вид 2: список + редактор ===== */
function renderList() {
  var box = document.getElementById('list-items');
  box.innerHTML = '';
  notes.filter(function (n) {
    if (seg === 'personal') return !n.pub;
    if (seg === 'public') return n.pub;
    return true;
  }).forEach(function (n) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'list-item' + (n.id === editingId ? ' on' : '');
    var name = document.createElement('span');
    name.className = 'name';
    name.textContent = n.title;
    b.appendChild(name);
    b.insertAdjacentHTML('beforeend', n.pub ? GLOBE : LOCK);
    b.onclick = function () { location.hash = '#note-' + n.id; };
    box.appendChild(b);
  });
}

function fillEditor(n) {
  edTitle.value = n ? n.title : '';
  edCat.value = n ? n.category : '';
  edDate.value = n ? n.deadline : '';
  edPublic.checked = n ? n.pub : false;
  edText.innerHTML = n && n.html ? n.html : (n ? n.text : '');
}

/* ===== Роутинг по хэшу: грид <-> заметка ===== */
async function route() {
  var h = location.hash;
  closeMenus();
  if (h.indexOf('#note-') === 0 || h === '#new') {
    var id = h === '#new' ? null : parseInt(h.slice(6), 10);
    var n = id ? byId(id) : null;
    if (id && !n) { location.hash = '#all'; return; }
    editingId = id;
    gridView.hidden = true;
    editorView.hidden = false;
    fillEditor(n);
    renderList();
    edTitle.focus();
  } else {
    editingId = null;
    view = h === '#public' ? 'public' : 'all';
    document.getElementById('page-title').textContent = view === 'public' ? 'Публичные заметки' : 'Мои заметки';
    document.getElementById('nav-my').classList.toggle('active', view !== 'public');
    document.getElementById('nav-public').classList.toggle('active', view === 'public');
    editorView.hidden = true;
    gridView.hidden = false;

    await loadNotes();
    renderGrid();
  }

  renderSide();
}
window.addEventListener('hashchange', route);

/* ===== Меню и модалки ===== */
function closeMenus() {
  document.querySelectorAll('.card-menu').forEach(function (m) { m.hidden = true; });
  document.getElementById('avatar-menu').hidden = true;
  document.getElementById('filters-panel').hidden = true;
}
document.addEventListener('click', function (e) {
  if (!e.target.closest('.card-menu') && !e.target.closest('.card-menu-btn') &&
      !e.target.closest('.avatar-wrap') && !e.target.closest('.filters-wrap')) closeMenus();
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeMenus();
    document.getElementById('delete-backdrop').hidden = true;
  }
});

/* ===== Тосты ===== */
function toast(kind, text) {
  var icons = {
    success: '<path d="M20 6L9 17l-5-5"/>',
    error: '<line x1="12" y1="6" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    warning: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'
  };
  var el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = '<span class="bar"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + icons[kind] + '</svg><p></p><button type="button" aria-label="Закрыть"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>';
  el.querySelector('p').textContent = text;
  el.querySelector('button').onclick = function () { el.remove(); };
  document.getElementById('toasts').appendChild(el);
  setTimeout(function () { el.remove(); }, 4000);
}

/* ===== Поиск и фильтры ===== */
document.getElementById('q').addEventListener('input', function () {
  filters.q = this.value.trim().toLowerCase();
  if (!gridView.hidden) renderGrid();
});
document.querySelectorAll('input[name="f-cat"]').forEach(function (r) {
  r.addEventListener('change', function () { filters.cat = this.value; renderGrid(); });
});
document.querySelectorAll('input[name="f-term"]').forEach(function (r) {
  r.addEventListener('change', function () { filters.term = this.value; renderGrid(); });
});
function resetFilters() {
  filters = { cat: 'all', term: 'all', q: '' };
  document.getElementById('q').value = '';
  document.querySelector('input[name="f-cat"][value="all"]').checked = true;
  document.querySelector('input[name="f-term"][value="all"]').checked = true;
  renderGrid();
}
document.getElementById('filters-reset').onclick = resetFilters;
document.getElementById('empty-btn').onclick = function () {
  if (notes.length === 0) location.hash = '#new';
  else resetFilters();
};
function toggleFilters(e) {
  e.stopPropagation();
  var p = document.getElementById('filters-panel');
  p.hidden = !p.hidden;
}
document.getElementById('filters-btn').onclick = toggleFilters;
document.getElementById('filters-btn-side').onclick = toggleFilters;

/* ===== Сайдбар: свернуть ===== */
document.getElementById('sidebar-close').onclick = function () { document.getElementById('layout').classList.add('collapsed'); };
document.getElementById('sidebar-open').onclick = function () { document.getElementById('layout').classList.remove('collapsed'); };

/* ===== Аватар ===== */
/* ===== Аватар ===== */
document.getElementById('avatar-btn').onclick = function (e) {
  e.stopPropagation();
  var m = document.getElementById('avatar-menu');
  m.hidden = !m.hidden;
};

(async function () {
  try {
    var me = await api('/api/me');
    var name = (me.user.name || me.user.username || '?').trim();
    document.getElementById('avatar-initials').textContent = name.charAt(0).toUpperCase();
  } catch (err) {}
})();

document.querySelector('#avatar-menu .menu-item').addEventListener('click', async function (e) {
  e.preventDefault();
  try { await api('/api/logout', { method: 'POST' }); } catch (err) {}
  location.href = 'index.html';
});

/* ===== Список в редакторе ===== */
document.getElementById('segmented').addEventListener('click', function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  seg = b.dataset.seg;
  this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
  renderList();
});
document.getElementById('pin-btn').onclick = function () {
  var p = document.getElementById('list-panel');
  p.classList.toggle('hidden');
  this.setAttribute('aria-pressed', String(p.classList.contains('hidden')));
};
document.getElementById('list-new').onclick = function () { location.hash = '#new'; };
document.getElementById('create-btn').onclick = function () { location.hash = '#new'; };

/* ===== Тулбар форматирования ===== */
document.getElementById('toolbar').addEventListener('mousedown', function (e) {
  if (e.target.closest('button')) e.preventDefault(); // не теряем выделение в тексте
});
document.getElementById('toolbar').addEventListener('click', function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  var cmd = b.dataset.cmd;
  edText.focus();
  if (cmd === 'link') {
    var url = prompt('Адрес ссылки:', 'https://');
    if (url) document.execCommand('createLink', false, url);
  } else if (cmd === 'checklist') {
    document.execCommand('insertHTML', false, '<ul class="checklist"><li>Новый пункт</li></ul>');
  } else {
    document.execCommand(cmd, false, null);
  }
  syncToolbar();
});
function syncToolbar() {
  document.querySelectorAll('#toolbar button[data-cmd]').forEach(function (b) {
    var cmd = b.dataset.cmd;
    if (['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList'].indexOf(cmd) !== -1) {
      var on = false;
      try { on = document.queryCommandState(cmd); } catch (err) {}
      b.classList.toggle('on', on);
    }
  });
}
document.addEventListener('selectionchange', function () {
  if (!editorView.hidden) syncToolbar();
});
edText.addEventListener('click', function (e) {
  var li = e.target.closest('ul.checklist li');
  if (li) li.classList.toggle('done');
});

/* ===== Публичность ===== */
edPublic.addEventListener('change', function () {
  if (this.checked) toast('info', 'Заметка стала доступна по публичной ссылке');
});

/* ===== Сохранение ===== */
document.getElementById('ed-save').onclick = async function () {
  var title = edTitle.value.trim();

  if (!title) {
    toast('error', 'Заполните заголовок.');
    edTitle.focus();
    return;
  }

  var payload = {
    title: title,
    category: edCat.value,
    deadline: edDate.value,
    pub: edPublic.checked,
    html: edText.innerHTML,
    text: edText.textContent.trim()
  };

  try {
    if (editingId) {
      await api('/api/notes/' + editingId, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    } else {
      const data = await api('/api/notes', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      editingId = data.note.id;
      history.replaceState(null, '', '#note-' + editingId);
    }

    await loadNotes();
    renderList();
    renderSide();
    toast('success', 'Заметка успешно сохранена');
  } catch (err) {
    toast('error', err.message);
  }
};

/* ===== Удаление ===== */
document.getElementById('delete-confirm').onclick = async function () {
  if (!pendingDelete) return;

  try {
    await api('/api/notes/' + pendingDelete, {
      method: 'DELETE'
    });

    var wasEditing = editingId === pendingDelete;
    pendingDelete = null;
    document.getElementById('delete-backdrop').hidden = true;

    if (wasEditing) {
      location.hash = '#all';
    } else {
      await loadNotes();
      renderGrid();
      renderSide();
    }

    toast('info', 'Заметка удалена');
  } catch (err) {
    toast('error', err.message);
  }
};

/* ===== Старт и живые дедлайны ===== */
route();
setInterval(function () {
  if (!gridView.hidden) renderGrid();
  renderSide();
  if (!editorView.hidden) renderList();
}, 60000);