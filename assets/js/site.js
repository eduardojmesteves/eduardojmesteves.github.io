/* Eduardo Esteves — personal site
   Sticky masthead with an active-section marker, and the cohort funnel.
   No dependencies. */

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
      if (window.scrollY < 140) best = -1;
      mark(best);
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0, .25, .5, 1] });
    secs.forEach(function (el) { if (el) io.observe(el); });
  }
})();

/* ---- the cohort funnel ----
   This is a feasibility assessment, which is the job. The field starts as a
   whole cohort; each criterion removes the participants who don't meet it,
   and the readout counts what is actually still drawn on screen.

   The marks are schematic — a diagram of a method, not a plot of UK Biobank
   data — and the readout is a percentage of the marks on the canvas, so it
   states nothing about any real dataset. */
(function () {
  var c = document.getElementById('cohort');
  var stepsEl = document.getElementById('steps');
  var readEl = document.getElementById('readout');
  if (!c || !c.getContext || !stepsEl || !readEl) return;

  var ctx = c.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each criterion keeps a fraction of the previous cohort.
  var STEPS = [
    { label: 'Whole cohort',          keep: 1.000 },
    { label: 'Linked omics',          keep: 0.380 },
    { label: 'Phenotype of interest', keep: 0.115 },
    { label: 'Complete covariates',   keep: 0.052 }
  ];

  var GAP = 9, W = 0, H = 0, marks = [], step = 0;
  var raf = null, autoTimer = null, autoPlaying = false;

  function css(n) {
    return getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  }

  function build() {
    W = c.clientWidth;
    H = c.clientHeight;
    var dpr = window.devicePixelRatio || 1;
    c.width = W * dpr;
    c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var cols = Math.floor(W / GAP);
    var rows = Math.floor(H / GAP);
    marks = [];
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        // deterministic, so the same participants drop out every time
        var n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        var r = n - Math.floor(n);
        marks.push({ px: x * GAP + 2, py: y * GAP + 2, r: r, s: 3, a: 1 });
      }
    }
  }

  function targetFor(m) { return m.r < STEPS[step].keep ? 1 : 0; }

  function paint() {
    var dim = css('--signal-dim') || '#C9CBD2';
    var sig = css('--signal') || '#D5004E';
    var moving = false;

    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i];
      var t = targetFor(m);
      if (reduce) m.a = t;
      else if (m.a !== t) {
        m.a += (t - m.a) * 0.14;
        if (Math.abs(t - m.a) < 0.01) m.a = t;
        else moving = true;
      }
      // a dropped participant stays visible, just greyed — the cohort is
      // still there, it simply no longer qualifies
      if (m.a > 0.02) {
        ctx.fillStyle = sig;
        ctx.globalAlpha = m.a;
        ctx.fillRect(m.px, m.py, m.s, m.s);
      }
      if (m.a < 0.98) {
        ctx.fillStyle = dim;
        ctx.globalAlpha = (1 - m.a) * 0.5;
        ctx.fillRect(m.px, m.py, m.s, m.s);
      }
    }
    ctx.globalAlpha = 1;

    raf = moving ? requestAnimationFrame(paint) : null;
  }

  function nudge() { if (raf === null) raf = requestAnimationFrame(paint); }

  function readout() {
    var lit = 0;
    for (var i = 0; i < marks.length; i++) if (marks[i].r < STEPS[step].keep) lit++;
    var pct = marks.length ? (lit / marks.length) * 100 : 0;
    var shown = pct >= 10 ? pct.toFixed(0) : pct.toFixed(1);
    readEl.innerHTML = '<b>' + shown + '%</b> of the cohort still qualifies';
  }

  function setStep(i, fromUser) {
    step = Math.max(0, Math.min(STEPS.length - 1, i));
    Array.prototype.forEach.call(stepsEl.children, function (b, n) {
      b.setAttribute('aria-pressed', n === step ? 'true' : 'false');
    });
    readout();
    nudge();
    if (fromUser) stopAuto();
  }

  STEPS.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = s.label;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { setStep(i, true); });
    b.addEventListener('mouseenter', function () { if (!autoPlaying) setStep(i, false); });
    stepsEl.appendChild(b);
  });

  function stopAuto() {
    autoPlaying = false;
    clearTimeout(autoTimer);
  }

  function playAuto() {
    autoPlaying = true;
    var i = 0;
    (function next() {
      setStep(i, false);
      i++;
      if (i < STEPS.length) autoTimer = setTimeout(next, 1100);
      else autoPlaying = false;
    })();
  }

  build();
  if (reduce) setStep(STEPS.length - 1, false);
  else playAuto();

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      build();
      marks.forEach(function (m) { m.a = targetFor(m); });
      readout();
      nudge();
    }, 160);
  });

  var dm = window.matchMedia('(prefers-color-scheme: dark)');
  if (dm.addEventListener) dm.addEventListener('change', nudge);
})();
