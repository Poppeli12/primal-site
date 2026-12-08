// PRIMAL website: menu, scroll reveals and the app's animated elements.
(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animals = window.PRIMAL || [];

  // Menu (phones)
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Scroll reveals: cards rise in, a few after each other.
  var revealSel = '.card, .module, .animal, .goal, .head-link, .feat-list li, .safety, .phone-wrap, .h2, .section-title';
  var items = Array.prototype.slice.call(document.querySelectorAll(revealSel));
  var watch = Array.prototype.slice.call(document.querySelectorAll('.paw-trail, .scratch-h, [data-code], [data-role], [data-alert], [data-in]'));
  items.forEach(function (el) {
    if (el.closest('.hero') || el.closest('.toc')) return;
    el.classList.add('rv');
    var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty('--rd', Math.min(sibs, 6) * 0.07 + 's');
  });
  var starters = [];
  function show(el) {
    el.classList.add('in');
    if (el.hasAttribute && el.hasAttribute('data-code')) startCode(el);
    if (el.hasAttribute && el.hasAttribute('data-role')) startRole(el);
    if (el.hasAttribute && el.hasAttribute('data-alert')) startAlert(el);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            show(e.target);
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    items.concat(watch).forEach(function (el) { if (el.classList.contains('rv') || watch.indexOf(el) >= 0) io.observe(el); });
  } else {
    items.concat(watch).forEach(show);
  }
  void starters;

  function mask(el, icon) {
    el.className = el.className.replace(/\s*gi-\S+/g, '') + ' gi-' + icon;
  }
  function pick(i) { return animals.length ? animals[i % animals.length] : null; }

  // Ability alerts on the phone, as in the app: "ILVES KÄYTTI OMINAISUUTENSA".
  function startAlert(el) {
    if (still || el._on) return;
    el._on = true;
    var head = el.querySelector('.alert-head');
    var title = el.querySelector('.alert-title');
    var i = 1;
    function next() {
      var a = pick(i++);
      if (a) {
        mask(head, a.i);
        title.textContent = a.n.toUpperCase() + ' KÄYTTI OMINAISUUTENSA';
      }
      el.classList.remove('show');
      void el.offsetWidth;
      el.classList.add('show');
    }
    next();
    setInterval(next, 6000);
  }

  // Game clock and the next reveal on the phone.
  var timer = document.querySelector('[data-timer]');
  var count = document.querySelector('[data-countdown]');
  if (timer && !still) {
    var t = +timer.getAttribute('data-timer');
    var c = +count.getAttribute('data-countdown');
    setInterval(function () {
      t = t > 0 ? t - 1 : 899;
      c = c > 0 ? c - 1 : 20;
      timer.textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
      count.textContent = '0:' + String(c).padStart(2, '0');
    }, 1000);
  }

  // Role reveal: the card turns over and shows a new animal each time.
  function startRole(card) {
    if (still || card._on) return;
    card._on = true;
    var front = card.querySelector('.front');
    var head = card.querySelector('.role-head');
    var name = card.querySelector('.role-name');
    var team = card.querySelector('.role-team');
    var i = 1;
    function set() {
      var a = pick(i);
      i += 5;
      if (!a) return;
      mask(head, a.i);
      name.textContent = a.n;
      team.textContent = a.t === 'prey' ? 'Saaliit' : 'Saalistajat';
      front.className = 'role-face front ' + (a.t === 'prey' ? 't-prey' : 't-predators');
    }
    setTimeout(function () { card.classList.add('flip'); }, 600);
    setInterval(function () {
      card.classList.remove('flip');
      setTimeout(function () { set(); card.classList.add('flip'); }, 1100);
    }, 4200);
  }

  // The chase: a green prey runs varied routes and dodges; a red predator follows right behind it, leaving tracks.
  var NS = 'http://www.w3.org/2000/svg';
  function mk(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }
  function chaseField(root) {
    var vb = root.viewBox && root.viewBox.baseVal;
    var W = +(root.getAttribute('data-w') || (vb && vb.width) || 500);
    var H = +(root.getAttribute('data-h') || (vb && vb.height) || 450);
    var pad = +(root.getAttribute('data-pad') || 30);
    var R = +(root.getAttribute('data-r') || 10);
    var SW = +(root.getAttribute('data-sw') || 3);
    var pairs = +(root.getAttribute('data-chase') || 1);
    var speed = W * 0.15;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function waypoint() { return { x: rnd(pad, W - pad), y: rnd(pad, H - pad) }; }
    function angTo(a, b) { return Math.atan2(b.y - a.y, b.x - a.x); }
    function turn(cur, want, max) {
      var d = ((want - cur + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      return cur + Math.max(-max, Math.min(max, d));
    }
    var list = [];
    for (var i = 0; i < pairs; i++) {
      var start = waypoint();
      var g = mk('g', {}, root);
      var trailP = mk('polyline', { fill: 'none', stroke: '#34C38F', 'stroke-width': SW, 'stroke-opacity': 0.75, 'stroke-dasharray': '1 7', 'stroke-linecap': 'round' }, g);
      var trailR = mk('polyline', { fill: 'none', stroke: '#F0525A', 'stroke-width': SW, 'stroke-opacity': 0.75, 'stroke-dasharray': '1 7', 'stroke-linecap': 'round' }, g);
      var dotP = mk('circle', { r: R, fill: '#34C38F', stroke: '#fff', 'stroke-width': SW }, g);
      var dotR = mk('circle', { r: R, fill: '#F0525A', stroke: '#fff', 'stroke-width': SW }, g);
      var a = rnd(0, Math.PI * 2);
      list.push({
        p: { x: start.x, y: start.y, a: a, wp: waypoint(), next: rnd(1.5, 3.5) },
        r: { x: start.x - Math.cos(a) * R * 5, y: start.y - Math.sin(a) * R * 5, a: a },
        tp: [], tr: [], trailP: trailP, trailR: trailR, dotP: dotP, dotR: dotR, t: 0,
      });
    }
    function draw(c) {
      c.dotP.setAttribute('cx', c.p.x.toFixed(1)); c.dotP.setAttribute('cy', c.p.y.toFixed(1));
      c.dotR.setAttribute('cx', c.r.x.toFixed(1)); c.dotR.setAttribute('cy', c.r.y.toFixed(1));
      c.trailP.setAttribute('points', c.tp.join(' '));
      c.trailR.setAttribute('points', c.tr.join(' '));
    }
    if (still) { list.forEach(draw); return; }
    var last = 0;
    function step(now) {
      var dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      list.forEach(function (c) {
        var p = c.p, r = c.r;
        var gap = Math.hypot(p.x - r.x, p.y - r.y);
        // The prey: towards its next spot, a new one every few seconds; a sharp dodge when the predator is close.
        p.next -= dt;
        if (p.next <= 0 || Math.hypot(p.wp.x - p.x, p.wp.y - p.y) < 20) {
          p.wp = waypoint();
          p.next = rnd(1.2, 3.2);
          if (gap < R * 6) p.a += (Math.random() < 0.5 ? -1 : 1) * rnd(0.7, 1.3);
        }
        var want = angTo(p, p.wp) + Math.sin(now / 420 + c.t) * 0.35;
        p.a = turn(p.a, want, 3.2 * dt);
        var ps = speed * (gap < R * 4 ? 1.25 : 1);
        p.x = Math.max(pad * 0.5, Math.min(W - pad * 0.5, p.x + Math.cos(p.a) * ps * dt));
        p.y = Math.max(pad * 0.5, Math.min(H - pad * 0.5, p.y + Math.sin(p.a) * ps * dt));
        // The predator: straight for the prey, turning a little slower – so it stays right behind and overshoots corners.
        r.a = turn(r.a, angTo(r, p), 2.6 * dt);
        var rs = speed * (gap > R * 5 ? 1.18 : 0.92);
        r.x += Math.cos(r.a) * rs * dt;
        r.y += Math.sin(r.a) * rs * dt;
        c.t += dt;
        if (c.t > 0.09) {
          c.t = 0;
          c.tp.push(p.x.toFixed(1) + ',' + p.y.toFixed(1));
          c.tr.push(r.x.toFixed(1) + ',' + r.y.toFixed(1));
          if (c.tp.length > 34) { c.tp.shift(); c.tr.shift(); }
        }
        draw(c);
      });
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-chase]'), chaseField);

  // The small phones: each screen plays its scene again and again while on view.
  function loop(el, ms, before) {
    if (still || el._on) return;
    el._on = true;
    function run() {
      el.classList.remove('go');
      if (before) before();
      void el.offsetWidth;
      el.classList.add('go');
    }
    run();
    setInterval(run, ms);
  }
  function startScreen(el) {
    if (el.hasAttribute('data-lobby') || el.hasAttribute('data-reveal')) loop(el, 6500);
    if (el.hasAttribute('data-results')) {
      var num = el.querySelector('[data-count]');
      var to = +num.getAttribute('data-count');
      loop(el, 6500, function () {
        var n = 0;
        num.textContent = '0';
        var iv = setInterval(function () {
          n = Math.min(to, n + 8);
          num.textContent = n;
          if (n >= to) clearInterval(iv);
        }, 30);
      });
    }
    if (el.hasAttribute('data-settings') && !still && !el._on) {
      el._on = true;
      var chips = el.querySelectorAll('.chips span');
      var sws = el.querySelectorAll('.sw');
      var k = 0;
      setInterval(function () {
        k++;
        chips.forEach(function (c, i) { c.classList.toggle('on', i === k % chips.length); });
        sws.forEach(function (s, i) { if ((k + i) % 3 === 0) s.classList.toggle('on'); });
      }, 1600);
    }
  }
  var screens = document.querySelectorAll('[data-lobby], [data-reveal], [data-results], [data-settings]');
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { startScreen(e.target); so.unobserve(e.target); }
      });
    }, { threshold: 0.3 });
    screens.forEach(function (el) { so.observe(el); });
  } else {
    screens.forEach(startScreen);
  }

  // Catch code: the digits are typed in, then NAPATTU.
  function startCode(code) {
    if (still || code._on) return;
    code._on = true;
    var stage = code.closest('.code-stage');
    var boxes = code.querySelectorAll('span');
    var keys = stage.querySelectorAll('[data-k]');
    function run() {
      var digits = String(Math.floor(100000 + Math.random() * 900000)).split('');
      stage.classList.remove('done');
      code.classList.remove('ok');
      boxes.forEach(function (b) { b.textContent = ''; b.classList.remove('on'); });
      digits.forEach(function (d, k) {
        setTimeout(function () {
          boxes[k].textContent = d;
          boxes[k].classList.add('on');
          keys.forEach(function (key) {
            if (key.getAttribute('data-k') === d) {
              key.classList.add('hit');
              setTimeout(function () { key.classList.remove('hit'); }, 220);
            }
          });
        }, 500 + k * 420);
      });
      setTimeout(function () { code.classList.add('ok'); stage.classList.add('done'); }, 500 + digits.length * 420 + 300);
    }
    run();
    setInterval(run, 6500);
  }
})();
