// Highlights the "On this page" item for the section in view. Without JS the menu is a plain list of links.
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (!links.length || !("IntersectionObserver" in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
  var sections = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function setCurrent(id) {
    links.forEach(function (a) { a.removeAttribute("aria-current"); });
    var a = byId[id];
    if (!a) return;
    a.setAttribute("aria-current", "true");
    var list = a.closest("ol");
    if (list && list.scrollWidth > list.clientWidth) {  // keep the active chip visible on small screens
      list.scrollLeft = a.parentNode.offsetLeft - 16;
    }
  }
  var visible = {};
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
    for (var i = 0; i < sections.length; i++) {
      if (visible[sections[i].id]) { setCurrent(sections[i].id); return; }
    }
  }, { rootMargin: "-15% 0px -65% 0px" });
  sections.forEach(function (s) { io.observe(s); });
})();

// Phones: after the first three sections, each section folds behind its heading; tap to open.
// Without JS, or on wider screens, every section stays open.
(function () {
  if (!window.matchMedia || !window.matchMedia('(max-width: 40rem)').matches) return;
  var secs = Array.prototype.slice.call(document.querySelectorAll('.prose > .cs-section'));
  if (secs.length < 5) return;
  document.documentElement.classList.add('cs-fold');
  secs.slice(3).forEach(function (sec) {
    var h = sec.querySelector('h2');
    if (!h) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fold-btn';
    btn.setAttribute('aria-expanded', 'false');
    while (h.firstChild) btn.appendChild(h.firstChild);
    h.appendChild(btn);
    sec.classList.add('folded');
    btn.addEventListener('click', function () {
      var open = sec.classList.toggle('folded') === false;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  function openFor(id) {
    var sec = id && document.getElementById(id);
    if (sec && sec.classList.contains('folded')) {
      sec.classList.remove('folded');
      var b = sec.querySelector('.fold-btn'); if (b) b.setAttribute('aria-expanded', 'true');
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openFor(a.getAttribute('href').slice(1));
  });
  openFor(location.hash.slice(1));
})();
