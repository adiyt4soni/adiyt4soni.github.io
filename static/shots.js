// Hero app pictures: arrows and dots for the swipeable row.
(function () {
  var row = document.querySelector('.hero-shots');
  if (!row) return;
  var shots = Array.prototype.slice.call(row.querySelectorAll('.shot'));
  var ctl = document.querySelector('.shots-ctl');
  if (!ctl || shots.length < 2) return;
  var dots = ctl.querySelector('.shots-dots');
  shots.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Show picture ' + (i + 1) + ' of ' + shots.length);
    b.addEventListener('click', function () { go(i); });
    dots.appendChild(b);
  });
  function current() {
    var mid = row.scrollLeft + row.clientWidth / 2, best = 0, d = Infinity;
    shots.forEach(function (s, i) {
      var c = s.offsetLeft + s.offsetWidth / 2 - row.offsetLeft;
      if (Math.abs(c - mid) < d) { d = Math.abs(c - mid); best = i; }
    });
    return best;
  }
  function go(i) {
    i = (i + shots.length) % shots.length;
    var s = shots[i];
    row.scrollTo({ left: s.offsetLeft - row.offsetLeft - (row.clientWidth - s.offsetWidth) / 2, behavior: 'smooth' });
  }
  function mark() {
    var c = current();
    Array.prototype.forEach.call(dots.children, function (b, i) { b.setAttribute('aria-current', i === c ? 'true' : 'false'); });
    shots.forEach(function (s, i) { s.classList.toggle('is-current', i === c); });
  }
  ctl.querySelector('.shots-prev').addEventListener('click', function () { go(current() - 1); });
  ctl.querySelector('.shots-next').addEventListener('click', function () { go(current() + 1); });
  row.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
  // Plays through once on its own, then stops. Any touch, click, key, hover or focus stops it for good.
  var auto = null, played = 0, reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function stop() { if (auto) { clearInterval(auto); auto = null; } row.classList.remove('autoplay'); }
  function start() {
    if (reduce || auto || played >= shots.length - 1) return;
    row.classList.add('autoplay');
    auto = setInterval(function () {
      if (document.hidden) return;
      played++; go(current() + 1);
      if (played >= shots.length - 1) stop();
    }, 4500);
  }
  ['pointerdown', 'wheel', 'keydown', 'touchstart', 'mouseenter', 'focusin'].forEach(function (t) {
    row.addEventListener(t, function () { played = shots.length; stop(); }, { passive: true });
    ctl.addEventListener(t, function () { played = shots.length; stop(); }, { passive: true });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); else stop(); }); }, { threshold: 0.6 }).observe(row);
  }
  ctl.hidden = false;
  row.classList.add('has-current');
  mark();
})();
