/* ==========================================================
   Behaviour for every page. You should not need to edit this.
   Your details live in site-config.js, projects in projects-data.js.
   ========================================================== */
(function () {
  'use strict';
  var SITE = window.SITE || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Feedback: a short message that confirms what just happened ---------- */
  var toastTimer;
  function toast(message) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  /* ---------- Fill in the owner's details ---------- */
  function fillDetails() {
    $$('[data-fill]').forEach(function (el) {
      var value = SITE[el.dataset.fill];
      if (value) el.textContent = value;
    });
    if (SITE.name) document.title = document.title.replace('Your Name', SITE.name);

    // Links: hide the ones that have no address yet, so nothing leads nowhere.
    $$('[data-link]').forEach(function (el) {
      var key = el.dataset.link;
      var value = SITE[key];
      var holder = el.closest('[data-link-holder]') || el;
      if (!value) { holder.hidden = true; return; }
      el.href = key === 'email' ? 'mailto:' + value : value;
      if (key !== 'email') {
        // Visibility: say before the click that this leaves the site.
        el.target = '_blank'; el.rel = 'noopener'; el.title = 'Opens in a new tab';
        el.insertAdjacentHTML('beforeend', '<span class="sr-only"> (opens in a new tab)</span>');
      }
    });

    // Profile photo, or initials until a photo is added.
    var photo = $('#profilePhoto');
    if (photo) {
      if (SITE.photo) {
        photo.innerHTML = '<img src="' + esc(SITE.photo) + '" alt="Portrait of ' + esc(SITE.name || 'the site owner') + '">';
      } else {
        photo.textContent = (SITE.name || 'Your Name').split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
      }
    }

    // CV button: only works once a CV file is set.
    $$('[data-cv]').forEach(function (btn) {
      if (SITE.cv) {
        btn.href = SITE.cv;
        btn.setAttribute('download', '');
      } else {
        btn.setAttribute('aria-disabled', 'true');
        btn.removeAttribute('href');
        btn.title = 'The CV file has not been added yet';
        $('span', btn).textContent = 'CV coming soon';
        btn.setAttribute('role', 'button');
        btn.tabIndex = 0;
        // Feedback: if nothing can happen, say so instead of staying silent.
        var explain = function (e) {
          if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          toast('The CV has not been added yet.');
        };
        btn.addEventListener('click', explain);
        btn.addEventListener('keydown', explain);
      }
    });
  }

  /* ---------- Theme toggle (remembers the choice on this device) ---------- */
  function setupTheme() {
    var btn = $('#themeToggle');
    if (!btn) return;
    function current() {
      return document.documentElement.dataset.theme
        || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    }
    function label() {
      var text = current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      btn.setAttribute('aria-label', text);
      btn.title = text;
    }
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked: the toggle still works for this visit */ }
      label();
      toast(next === 'dark' ? 'Dark theme on' : 'Light theme on');
    });
    label();
  }

  /* ---------- Mobile menu ---------- */
  function setupMenu() {
    var btn = $('#menuToggle');
    var links = $('#navLinks');
    if (!btn || !links) return;
    function close() { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.addEventListener('click', function (e) {
      if (!links.contains(e.target) && !btn.contains(e.target)) close();
    });
  }

  /* ---------- Back to top ---------- */
  function setupToTop() {
    var btn = $('#toTop');
    if (!btn) return;
    window.addEventListener('scroll', function () {
      btn.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Typing effect on the home page ---------- */
  function setupTyping() {
    var el = $('#typed');
    if (!el) return;
    var words = (SITE.titles && SITE.titles.length) ? SITE.titles : ['IT Student'];
    // Screen readers get the full list once, instead of letters appearing one by one.
    $('#typedFull').textContent = words.join(', ');
    if (reducedMotion) { el.textContent = words.join(' | '); $('.typed-caret').hidden = true; return; }

    var word = 0, letter = 0, deleting = false;
    function tick() {
      var text = words[word];
      letter += deleting ? -1 : 1;
      el.textContent = text.slice(0, letter);
      var wait = deleting ? 35 : 70;
      if (!deleting && letter === text.length) { deleting = true; wait = 1600; }
      else if (deleting && letter === 0) { deleting = false; word = (word + 1) % words.length; wait = 350; }
      setTimeout(tick, wait);
    }
    tick();
  }

  /* ---------- Projects: cards, filter and detail window ---------- */
  function shot(src, title, n) {
    return src
      ? '<img src="' + esc(src) + '" alt="Screenshot ' + n + ' of ' + esc(title) + '" loading="lazy">'
      : '<div class="ph">Screenshot to be added</div>';
  }
  function list(items) { return '<ul>' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'; }
  function chips(items, extra) { return '<ul class="chips ' + (extra || '') + '">' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'; }

  function setupProjects() {
    var grid = $('#projectGrid');
    var projects = window.PROJECTS || [];
    if (!grid) return;

    grid.innerHTML = projects.map(function (p) {
      return '<article class="card project" data-category="' + esc(p.category) + '">'
        + shot(p.images && p.images[0], p.title, 1)
        + '<div class="project-body">'
        + '<div><div class="kind">' + esc(p.kind) + '</div><h3>' + esc(p.title) + '</h3></div>'
        + '<p>' + esc(p.summary) + '</p>'
        + chips(p.tech)
        + '<button type="button" class="btn btn-ghost" data-open="' + esc(p.id) + '">View project details</button>'
        + '</div></article>';
    }).join('');

    // Filter buttons are built from the categories that actually exist.
    var filters = $('#projectFilters');
    var count = $('#projectCount');
    var categories = projects.map(function (p) { return p.category; }).filter(function (c, i, all) { return all.indexOf(c) === i; });
    filters.innerHTML = ['All'].concat(categories).map(function (c, i) {
      return '<button type="button" class="filter" aria-pressed="' + (i === 0) + '" data-filter="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');

    function apply(category) {
      var shown = 0;
      $$('.project', grid).forEach(function (card) {
        var match = category === 'All' || card.dataset.category === category;
        card.hidden = !match;
        if (match) shown++;
      });
      $$('.filter', filters).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === category)); });
      count.textContent = 'Showing ' + shown + ' of ' + projects.length + ' projects';
    }
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('.filter');
      if (b) apply(b.dataset.filter);
    });
    apply('All');

    // Detail window
    var dialog = $('#projectDialog');
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]');
      if (!b) return;
      var p = projects.filter(function (x) { return x.id === b.dataset.open; })[0];
      if (!p) return;
      $('#dialogTitle').textContent = p.title;
      var links = '';
      if (p.github) links += '<a class="btn btn-ghost" href="' + esc(p.github) + '" target="_blank" rel="noopener">View code on GitHub</a>';
      if (p.demo) links += '<a class="btn btn-primary" href="' + esc(p.demo) + '" target="_blank" rel="noopener">Open live demo</a>';
      var images = (p.images && p.images.length) ? p.images : [''];
      $('#dialogBody').innerHTML =
        '<p class="muted">' + esc(p.kind) + '</p>'
        + '<h3>Overview</h3><p>' + esc(p.summary) + '</p>'
        + '<h3>Problem</h3><p>' + esc(p.problem) + '</p>'
        + '<h3>Objectives</h3>' + list(p.objectives)
        + '<h3>Main features</h3>' + list(p.features)
        + '<h3>Technologies and areas</h3>' + chips(p.tech, 'accent')
        + '<h3>Screenshots</h3><div class="dialog-shots">' + images.map(function (src, i) { return shot(src, p.title, i + 1); }).join('') + '</div>'
        + (links ? '<div class="btn-row" style="margin-top:1.5rem">' + links + '</div>'
                 : '<p class="note" style="margin-top:1.5rem">The code and a live demo for this project are not public.</p>');
      dialog.showModal();
      $('#dialogBody').scrollTop = 0;
    });
    $('#dialogClose').addEventListener('click', function () { dialog.close(); });
    // Clicking the dark area outside the window closes it too.
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  }

  /* ---------- Contact page ---------- */
  function setupContact() {
    var copy = $('#copyEmail');
    if (copy) {
      copy.addEventListener('click', function () {
        if (!SITE.email || !navigator.clipboard) return;
        navigator.clipboard.writeText(SITE.email).then(function () {
          toast('Email address copied');
        }, function () {
          toast('Could not copy. Select the address and copy it by hand.');
        });
      });
    }

    var form = $('#contactForm');
    if (!form) return;
    var status = $('#formStatus');
    var rules = {
      name: function (v) { return v.trim().length >= 2 ? '' : 'Enter your name.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.'; },
      message: function (v) { return v.trim().length >= 10 ? '' : 'Write a message of at least 10 characters.'; }
    };
    function check(field) {
      var message = rules[field.name](field.value);
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
      $('#' + field.name + 'Error').textContent = message;
      return !message;
    }
    Object.keys(rules).forEach(function (name) {
      var field = form.elements[name];
      field.addEventListener('blur', function () { check(field); });
      field.addEventListener('input', function () { if (field.getAttribute('aria-invalid') === 'true') check(field); });
    });

    // Constraints: the message has a limit, and the count shows how much room is left.
    var message = form.elements.message;
    var counter = $('#messageCount');
    var max = Number(message.getAttribute('maxlength'));
    function count() {
      counter.textContent = message.value.length + ' of ' + max + ' characters';
      counter.classList.toggle('near', message.value.length >= max - 50);
    }
    message.addEventListener('input', count);
    count();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = Object.keys(rules).map(function (n) { return form.elements[n]; });
      var bad = fields.filter(function (f) { return !check(f); });
      if (bad.length) {
        bad[0].focus();
        toast(bad.length === 1 ? 'Fix 1 field to send your message.' : 'Fix ' + bad.length + ' fields to send your message.');
        return;
      }

      status.classList.add('show');
      if (!SITE.email) {
        status.textContent = 'The form is not connected yet: no email address has been set in site-config.js.';
        return;
      }
      // A static site has no server, so the message opens in the visitor's own email app, ready to send.
      var subject = 'Portfolio enquiry from ' + form.elements.name.value.trim();
      var body = form.elements.message.value.trim() + '\n\nFrom: ' + form.elements.name.value.trim() + ' (' + form.elements.email.value.trim() + ')';
      window.location.href = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Your email app should now open with the message ready. Press send there to finish.';
    });
  }

  fillDetails();
  setupTheme();
  setupMenu();
  setupToTop();
  setupTyping();
  setupProjects();
  setupContact();
})();
