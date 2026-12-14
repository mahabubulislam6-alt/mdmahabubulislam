/* =========================================================
   Social Media Manager Portfolio: script.js
   Plain JavaScript, no libraries needed.
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Settings: change your contact details here ---------- */
  var CONTACT = {
    email: 'mahabubulislam.setlife@gmail.com',
    whatsapp: '8801842074353' // country code + number, digits only
  };

  /* ---------- Theme toggle (remembers choice) ---------- */
  var root = document.documentElement;
  var themeBtn = $('#themeToggle');
  try {
    var saved = localStorage.getItem('portfolio-theme');
    if (saved) root.setAttribute('data-theme', saved);
  } catch (e) { /* storage may be blocked */ }

  function syncThemeLabel() {
    var isDark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#07040d' : '#f4eefb');
  }
  syncThemeLabel();
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('portfolio-theme', next); } catch (e) {}
    syncThemeLabel();
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menuBtn');
  var nav = $('#nav');
  function closeMenu() {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  var links = $$('.nav a');

  /* ---------- Header shadow, progress bar, back-to-top ---------- */
  var header = $('.site-header');
  var progress = $('#progress');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('scrolled', y > 10);
    if (y < 200) links.forEach(function (a) { a.classList.remove('active'); });
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link on scroll ---------- */
  var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Number counters ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = prefix + target + suffix; return; }
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('.stat-num[data-count]');
  if ('IntersectionObserver' in window) {
    var countObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); obs.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { countObs.observe(c); });
  }

  /* ---------- Pillar bars animate when visible ---------- */
  var pillars = $('#pillars');
  if (pillars) {
    if ('IntersectionObserver' in window) {
      var pObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.target.classList.toggle('in-view', en.isIntersecting); });
      }, { threshold: 0.3 });
      pObs.observe(pillars);
    } else {
      pillars.classList.add('in-view');
    }
  }

  /* ---------- Accessible tabs (skills + projects) ---------- */
  function setupTabs(tabSelector, panelSelector) {
    var tabs = $$(tabSelector);
    if (!tabs.length) return;
    var panels = $$(panelSelector);

    function activate(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) {
        var on = p.id === tab.getAttribute('aria-controls');
        p.hidden = !on;
        p.classList.toggle('is-active', on);
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, idx = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') idx = (i + 1) % n;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') idx = (i - 1 + n) % n;
        else if (k === 'Home') idx = 0;
        else if (k === 'End') idx = n - 1;
        if (idx !== null) { e.preventDefault(); activate(tabs[idx], true); }
      });
    });
  }
  setupTabs('#skills [role="tab"]', '#skills [role="tabpanel"]');
  setupTabs('#projects [role="tab"]', '#projects [role="tabpanel"]');

  /* ---------- Copy caption ---------- */
  $$('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = document.getElementById(btn.getAttribute('data-copy'));
      if (!box) return;
      var text = box.innerText.trim();
      var original = btn.textContent;
      function done(ok) {
        btn.textContent = ok ? 'Copied!' : 'Press Ctrl+C to copy';
        setTimeout(function () { btn.textContent = original; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done(ok);
      }
    });
  });

  /* ---------- Works filter ---------- */
  var filters = $$('.filter');
  var works = $$('.work');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var cat = f.getAttribute('data-filter');
      filters.forEach(function (x) {
        var on = x === f;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-pressed', String(on));
      });
      works.forEach(function (w) {
        w.classList.toggle('is-hidden', !(cat === 'all' || w.getAttribute('data-cat') === cat));
      });
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox');
  var lbImg = $('#lbImg');
  var current = 0;
  var lastFocus = null;

  function visibleButtons() {
    return works.filter(function (w) { return !w.classList.contains('is-hidden'); })
                .map(function (w) { return $('.work-btn', w); });
  }
  function fill(btn) {
    var img = $('img', btn);
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    $('#lbTitle').textContent = btn.getAttribute('data-title');
    var m1 = (btn.getAttribute('data-m1') || '|').split('|');
    var m2 = (btn.getAttribute('data-m2') || '|').split('|');
    $('#lbM1v').textContent = m1[0]; $('#lbM1l').textContent = m1[1];
    $('#lbM2v').textContent = m2[0]; $('#lbM2l').textContent = m2[1];
  }
  function openLb(btn) {
    var list = visibleButtons();
    current = list.indexOf(btn);
    lastFocus = document.activeElement;
    fill(btn);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  function stepLb(dir) {
    var list = visibleButtons();
    current = (current + dir + list.length) % list.length;
    fill(list[current]);
  }
  $$('.work-btn').forEach(function (b) { b.addEventListener('click', function () { openLb(b); }); });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { stepLb(-1); });
  $('#lbNext').addEventListener('click', function () { stepLb(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') stepLb(-1);
    else if (e.key === 'ArrowRight') stepLb(1);
    else if (e.key === 'Tab') {
      // keep focus inside the dialog
      var f = $$('button', lb);
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Contact form (opens email or WhatsApp with the message filled in) ---------- */
  var form = $('#contactForm');
  var note = $('#formNote');
  var via = 'email';
  $$('button[type="submit"]', form).forEach(function (b) {
    b.addEventListener('click', function () { via = b.getAttribute('data-via'); });
  });

  function setError(name, msg) {
    var field = form.elements[name].closest('.field');
    var out = $('.err[data-for="' + name + '"]', form);
    field.classList.toggle('invalid', !!msg);
    if (out) out.textContent = msg || '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var service = form.elements.service.value;
    var message = form.elements.message.value.trim();
    var ok = true;

    setError('name', ''); setError('email', ''); setError('message', '');
    if (!name) { setError('name', 'Please enter your name.'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('email', 'Please enter a valid email address.'); ok = false; }
    if (message.length < 10) { setError('message', 'Please write at least a short sentence about your project.'); ok = false; }
    if (!ok) { note.textContent = ''; return; }

    var body = 'Hi Mahabubul,\n\nMy name is ' + name + '.\nI need help with: ' + service + '.\n\n' + message + '\n\nReply to: ' + email;

    if (via === 'whatsapp') {
      window.open('https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(body), '_blank', 'noopener');
      note.textContent = 'Opening WhatsApp with your message ready to send.';
    } else {
      window.location.href = 'mailto:' + CONTACT.email + '?subject=' +
        encodeURIComponent('Social media project: ' + service) + '&body=' + encodeURIComponent(body);
      note.textContent = 'Opening your email app with your message ready to send.';
    }
  });

  /* ---------- Footer year ---------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
