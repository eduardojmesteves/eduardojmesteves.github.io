/* Eduardo Esteves — personal site
   Two behaviours: a sticky masthead with an active-section marker,
   and the cohort field in the hero. No dependencies. */

/* ---- sticky masthead + active section ---- */
(function () {
  var mast = document.getElementById('masthead');
  var nav = document.getElementById('nav');
  if (!mast || !nav) return;

  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
  var ids = links.map(function (a) { return a.getAttribute('href').slice(1); });
  var secs = ids.map(function (id) { return document.getElementById(id); });

  window.addEventListener('scroll', function () {
    mast.classList.toggle('stuck', window.scrollY > 8);
  }, { passive: true });

  function mark(i) {
    links.forEach(function (a, n) {
      if (n === i) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    // keep the active item visible in the scrollable nav on narrow screens
    if (i > -1 && nav.scrollWidth > nav.clientWidth) {
      var want = links[i].offsetLeft - 16;
      if (Math.abs(nav.scrollLeft - want) > 24) {
        nav.scrollTo({ left: want, behavior: 'smooth' });
      }
    }
  }

  if ('IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        seen[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0;
      });
      var best = -1, top = 0;
      ids.forEach(function (id, n) {
        if ((seen[id] || 0) > top) { top = seen[id]; best = n; }
      });
      if (window.scrollY < 120) best = -1;
      mark(best);
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0, .25, .5, 1] });
    secs.forEach(function (el) { if (el) io.observe(el); });
  }
})();

/* ---- the cohort field ----
   A lattice of marks; a fixed subset lights left to right on load.
   It is a diagram of selecting a cohort against criteria, never a plot
   of real data. Reads the CSS custom properties, so dark mode is free. */
(function () {
  var c = document.getElementById('cohort');
  if (!c || !c.getContext) return;

  var ctx = c.getContext('2d');
  var DOT = 3, GAP = 7, H = 110;
  var marks = [], cols = 0, rows = 0, start = null;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = reduce ? 0 : 1500;

  function css(n) {
    return getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  }

  function build() {
    var w = c.clientWidth;
    var dpr = window.devicePixelRatio || 1;
    c.width = w * dpr;
    c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.floor(w / GAP);
    rows = Math.floor(H / GAP);
    marks = [];
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        // deterministic pseudo-random: the subset meeting the criteria
        var n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        var r = n - Math.floor(n);
        marks.push({ x: x * GAP + 2, y: y * GAP + 2, on: r > 0.86, t: x / cols });
      }
    }
  }

  function draw(ts) {
    if (start === null) start = ts || 0;
    var p = DUR ? Math.min(1, ((ts || 0) - start) / DUR) : 1;
    var dim = css('--signal-dim') || '#B9C0CE';
    var sig = css('--signal') || '#3B2FD9';
    ctx.clearRect(0, 0, c.clientWidth, H);
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i];
      var lit = m.on && p >= m.t;
      ctx.fillStyle = lit ? sig : dim;
      ctx.globalAlpha = lit ? 1 : 0.55;
      ctx.fillRect(m.x, m.y, DOT, DOT);
    }
    ctx.globalAlpha = 1;
    if (p < 1) requestAnimationFrame(draw);
  }

  build();
  requestAnimationFrame(draw);

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { build(); start = 0; draw(DUR); }, 160);
  });

  var dm = window.matchMedia('(prefers-color-scheme: dark)');
  if (dm.addEventListener) {
    dm.addEventListener('change', function () { build(); draw(DUR); });
  }
})();
