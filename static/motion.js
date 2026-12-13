// Gentle motion: fade-ins, number count-up, diagrams that build step by step.
// Everything is skipped when the visitor's device asks for reduced motion.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  root.classList.add('motion');

  function once(els, fn, margin) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); }
      });
    }, { rootMargin: margin || '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  // 1. Sections fade in the first time they scroll into view.
  var reveal = all('.section-head, .feature, .contact-inner, .proof-strip, .more-cases, .more-row, main section > h2, .cs-section, .role-card, .entry, .fig')
    .filter(function (el) { return !el.closest('.hero') || el.classList.contains('proof-strip'); });
  var vh = window.innerHeight;
  reveal.forEach(function (el) {
    if (el.getBoundingClientRect().top < vh * 0.9) return; // already on screen: leave it alone
    el.classList.add('reveal');
  });
  once(reveal.filter(function (el) { return el.classList.contains('reveal'); }), function (el) { el.classList.add('in'); });

  // 2. The numbers count up once.
  function countUp(el) {
    var txt = el.textContent, m = txt.match(/^([\d,]+)(.*)$/);
    if (!m) return;
    var end = parseInt(m[1].replace(/,/g, ''), 10), rest = m[2], t0 = null, dur = 1600;
    el.style.minWidth = el.offsetWidth + 'px';
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e).toLocaleString('en-US') + rest;
      if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
    }
    requestAnimationFrame(step);
  }
  once(all('.proof-n'), countUp, '0px');

  // 3. Diagrams build one step at a time, top to bottom.
  all('.dg-svg svg, .fig-diagram > svg').forEach(function (svg) {
    var parts = Array.prototype.slice.call(svg.querySelectorAll('rect, text, line, path:not(.dg-arrow), polyline, polygon, circle'));
    var ys = parts.map(function (p) { try { return p.getBBox().y; } catch (e) { return 0; } });
    var max = Math.max.apply(null, ys.concat([1]));
    parts.forEach(function (p, i) { p.classList.add('dg-part'); p.style.transitionDelay = (ys[i] / max * 1.6).toFixed(2) + 's'; });
    svg.classList.add('dg-build');
  });
  all('.dg-steps li').forEach(function (li, i, arr) {
    var idx = Array.prototype.indexOf.call(li.parentNode.children, li);
    li.style.transitionDelay = (idx * 0.15).toFixed(2) + 's';
  });
  once(all('.dg-build, .dg-steps'), function (el) { el.classList.add('built'); });

  // Diagram arrows draw themselves, in step with the boxes.
  all('.dg-build path.dg-line, .dg-build line').forEach(function (p) {
    p.setAttribute('pathLength', '1');
    p.classList.add('dg-draw');
  });

  // Reading progress: a thin accent bar along the top of the window.
  var bar = document.createElement('div');
  bar.className = 'read-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var ticking = false;
  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(progress); } }, { passive: true });
  progress();

  // The headline's last phrase gets an accent underline that draws in after load.
  var h1 = document.querySelector('.hero h1');
  if (h1) {
    var phrase = 'ninety-nine per cent';
    var walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT), node;
    while ((node = walker.nextNode())) {
      var at = node.nodeValue.indexOf(phrase);
      if (at > -1) {
        var span = document.createElement('span');
        span.className = 'ink-under';
        var rest = node.splitText(at);
        rest.splitText(phrase.length);
        rest.parentNode.replaceChild(span, rest);
        span.appendChild(rest);
        break;
      }
    }
  }

  // Status dots that mean "running" pulse a few times when they come into view.
  once(all('.chip-status[data-status="LIVE"], .chip-status[data-status="WORKING_LOCAL"]'), function (el) { el.classList.add('pulse'); });
})();
