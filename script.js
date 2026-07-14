/* =========================================================
   BroKit Properties — script.js
   All features are self-contained, no external libraries.
   ========================================================= */

(function () {
  'use strict';

  /* ---------------- Sample Property Data ---------------- */
  var properties = [
    { title: 'Plot', loc: 'Tulsi Daynamik, Goverdhan', price: '35000/-', size: '100 sq.ft (2 side open)', bed: null, bath: null, tag: 'Plot', icon: '🏡' },
    { title: 'Agriculture Land', loc:' Goverdhan', price: '3 - 10 cr/-', size: 'Bigha', tag: 'Field', icon: '🏡' },
    { title: 'Agriculture Land', loc: 'Deeg', price: '60 lakh - 2 cr', size: 'Bigha',  tag: 'Field', icon: '🏡' },
    { title: 'Agriculture Land', loc: 'Kamma', price: '60 lakh - 2 cr', size: 'Bigha', tag: 'Field', icon: '🏡' },
   
  ];

  function renderProperties () {
    var grid = document.getElementById('propGrid');
    if (!grid) return;
    var html = properties.map(function (p) {
      var meta = '<span>📐 ' + p.size + '</span>';
      if (p.bed) meta += '<span>🛏 ' + p.bed + ' Bed</span>';
      if (p.bath) meta += '<span>🛁 ' + p.bath + ' Bath</span>';
      return (
        '<article class="prop-card reveal">' +
          '<div class="prop-img"><span class="prop-tag">' + p.tag + '</span>' + p.icon + '</div>' +
          '<div class="prop-body">' +
            '<h3>' + p.title + '</h3>' +
            '<p class="prop-loc">📍 ' + p.loc + '</p>' +
            '<p class="prop-price">' + p.price + '</p>' +
            '<div class="prop-meta">' + meta + '</div>' +
            '<a href="#contact" class="prop-btn">View Details</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');
    grid.innerHTML = html;
  }

  /* ---------------- Dark / Light Mode ---------------- */
  function initTheme () {
    var toggle = document.getElementById('themeToggle');
    var saved = localStorage.getItem('brokit-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);

    toggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('brokit-theme', next);
    });
  }

  /* ---------------- Sticky Navbar + Scroll Progress ---------------- */
  function initScrollFx () {
    var navbar = document.getElementById('navbar');
    var progress = document.getElementById('scrollProgress');
    var backToTop = document.getElementById('backToTop');

    function onScroll () {
      var y = window.scrollY || document.documentElement.scrollTop;

      navbar.classList.toggle('scrolled', y > 30);
      backToTop.classList.toggle('show', y > 500);

      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (y / docHeight) * 100 : 0;
      progress.style.width = pct + '%';

      updateActiveNav();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- Active Nav Link on Scroll ---------------- */
  var sections = [];
  var navLinks = [];
  function updateActiveNav () {
    if (!sections.length) return;
    var scrollPos = window.scrollY + 140;
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= scrollPos) current = sections[i];
    }
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current.id);
    });
  }

  /* ---------------- Mobile Navigation ---------------- */
  function initMobileNav () {
    var hamburger = document.getElementById('hamburger');
    var menu = document.getElementById('navMenu');

    hamburger.addEventListener('click', function () {
      var isOpen = menu.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', false);
      });
    });
  }

  /* ---------------- Reveal on Scroll (Intersection Observer) ---------------- */
  function initReveal () {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------- Animated Counters ---------------- */
  function initCounters () {
    var counters = document.querySelectorAll('.stat-num');
    if (!counters.length) return;

    function animateCounter (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 1500;
      var startTime = null;

      function step (timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(step);
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------- Custom Cursor ---------------- */
  function initCursor () {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    var dot = document.getElementById('cursorDot');
    var ring = document.getElementById('cursorRing');
    var ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = 'translate(' + mouseX + 'px,' + mouseY + 'px) translate(-50%,-50%)';
    });

    function loop () {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      ring.style.transform = 'translate(' + ringX + 'px,' + ringY + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    }
    loop();

    var hoverTargets = 'a, button, input, textarea, select, .prop-card, .cat-card, .service-card, .testi-card';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(hoverTargets)) ring.classList.add('hovering');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(hoverTargets)) ring.classList.remove('hovering');
    });
  }

  /* ---------------- Button Ripple Effect ---------------- */
  function initRipple () {
    document.addEventListener('click', function (e) {
      var target = e.target.closest('[data-ripple]');
      if (!target) return;

      var circle = document.createElement('span');
      var rect = target.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);

      circle.className = 'ripple';
      circle.style.width = circle.style.height = size + 'px';
      circle.style.left = (e.clientX - rect.left - size / 2) + 'px';
      circle.style.top = (e.clientY - rect.top - size / 2) + 'px';

      target.style.position = target.style.position || 'relative';
      target.appendChild(circle);
      setTimeout(function () { circle.remove(); }, 650);
    });
  }

  /* ---------------- Typing Effect (hero search line) ---------------- */
  function initTyping () {
    var el = document.getElementById('typedSearch');
    if (!el) return;
    var phrases = [
      'Search 3BHK flats in Pilibhit...',
      'Search residential plots near you...',
      'Search agricultural fields for sale...',
      'Search commercial shops on rent...'
    ];
    var phraseIndex = 0, charIndex = 0, deleting = false;

    function tick () {
      var current = phrases[phraseIndex];
      if (!deleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 1400);
          return;
        }
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
        }
      }
      setTimeout(tick, deleting ? 35 : 55);
    }
    tick();
  }

  /* ---------------- Contact Form ---------------- */
  function initForm () {
    var form = document.getElementById('contactForm');
    var status = document.getElementById('formStatus');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        status.textContent = 'Please fill in all required fields correctly.';
        status.style.color = '#EF4444';
        return;
      }
      var name = document.getElementById('fname').value.trim();
      status.style.color = 'var(--primary)';
      status.textContent = 'Thanks, ' + name + '! Your enquiry has been received — our team will contact you shortly.';
      form.reset();
    });
  }

  /* ---------------- Footer Year ---------------- */
  function initYear () {
    var el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------- Init ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderProperties();
    initTheme();
    initMobileNav();
    sections = Array.prototype.slice.call(document.querySelectorAll('main section, main#home'));
    initScrollFx();
    initReveal();
    initCounters();
    initCursor();
    initRipple();
    initTyping();
    initForm();
    initYear();
  });
})();
