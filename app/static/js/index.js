// Тень шапки при прокрутке
var header = document.getElementById('header');
window.addEventListener('scroll', function () {
  header.classList.toggle('scrolled', window.scrollY > 0);
});

// Плавное появление карточек
var cards = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        watcher.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  cards.forEach(function (card) { watcher.observe(card); });
} else {
  cards.forEach(function (card) { card.classList.add('in'); });
}