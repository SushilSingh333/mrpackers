/* =========================================================
   MrMoversPackers script.js
   ========================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------
     1. Preloader
     --------------------------------------------------------- */
  var preloader = $('#preloader');
  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add('is-done');
    setTimeout(function () { preloader.remove(); }, 600);
  }
  window.addEventListener('load', function () {
    setTimeout(hidePreloader, reduced ? 0 : 450);
  });
  // safety net if an image hangs
  setTimeout(hidePreloader, 3500);

  /* ---------------------------------------------------------
     2. Header state + back-to-top visibility
     --------------------------------------------------------- */
  var header = $('#header');
  var toTop  = $('#totop');

  function onScrollChrome() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-stuck', y > 40);
    if (toTop)  toTop.classList.toggle('is-visible', y > 600);
  }
  onScrollChrome();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------------------------------------------------------
     3. Mobile menu
     --------------------------------------------------------- */
  var burger = $('#burger');
  var nav    = $('#nav');

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('.nav__link', nav).forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------------------------------------------------------
     4. Scroll reveal
     --------------------------------------------------------- */
  var animated = $$('[data-anim]');

  if (reduced || !('IntersectionObserver' in window)) {
    animated.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        setTimeout(function () { el.classList.add('is-in'); }, delay);
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    animated.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------------------------------------------------
     5. Animated counters
     --------------------------------------------------------- */
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduced) { el.textContent = target + suffix; return; }

    var duration = 1600;
    var start = null;

    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);           // easeOutCubic
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = $$('[data-count]');
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCount);
    } else {
      var countObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCount(entry.target);
          countObserver.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { countObserver.observe(el); });
    }
  }

  /* ---------------------------------------------------------
     6. Reviews slider
     --------------------------------------------------------- */
  var reviews = [
    {
      name: 'Rohit Malhotra',
      role: 'Business Owner, Indore',
      photo: 'images/review-1.jpg',
      text: 'Our office shifted over a single weekend. Monday morning, every desk, file and system was already in place, and the team barely lost an hour of work.'
    },
    {
      name: 'Priya Nair',
      role: 'HR Manager, TechServe',
      photo: 'images/review-2.jpg',
      text: 'We relocated our whole branch with them. One coordinator, one phone number, and every workstation labelled and re-installed exactly as planned.'
    },
    {
      name: 'Suresh Menon',
      role: 'Homeowner, Bhopal',
      photo: 'images/review-3.jpg',
      text: 'Thirty years of household belongings, including my wife\u2019s glass showcase, and not a single scratch. The packing alone was worth every rupee.'
    },
    {
      name: 'Sneha Kulkarni',
      role: 'Homeowner, Pune',
      photo: 'images/review-4.jpg',
      text: 'They arrived on time, finished before the promised hour and charged exactly what was quoted. No hidden costs, no last-minute drama.'
    },
    {
      name: 'Aman Verma',
      role: 'Software Engineer, Bengaluru',
      photo: 'images/review-5.jpg',
      text: 'I booked over a phone call and they handled the rest end to end, from packing and transport to unpacking. Easily the smoothest shifting I have had.'
    },
    {
      name: 'Karan Mehta',
      role: 'Working Professional, Mumbai',
      photo: 'images/review-6.jpg',
      text: 'Room-wise labelled boxes meant I knew exactly where everything was on day one in the new flat. Small thing, huge difference.'
    }
  ];

  var revPhoto  = $('#revPhoto');
  var revName   = $('#revName');
  var revRole   = $('#revRole');
  var revQuote  = $('#revQuote');
  var revIndex  = $('#revIndex');
  var revTotal  = $('#revTotal');
  var revThumbs = $('#revThumbs');
  var portrait  = $('.reviews__portrait');
  var current   = 0;

  if (revThumbs) {
    revTotal.textContent = reviews.length;

    reviews.forEach(function (r, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'thumb' + (i === 0 ? ' is-active' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Review by ' + r.name);
      b.setAttribute('aria-selected', String(i === 0));
      var thumbImg = document.createElement('img');
      thumbImg.src = r.photo;
      thumbImg.alt = '';
      thumbImg.loading = 'lazy';
      b.appendChild(thumbImg);
      b.addEventListener('click', function () { goTo(i); });
      revThumbs.appendChild(b);
    });

    var thumbEls = $$('.thumb', revThumbs);

    function goTo(i) {
      if (i === current) return;
      current = (i + reviews.length) % reviews.length;
      var r = reviews[current];

      revQuote.classList.add('is-swapping');
      if (portrait) portrait.classList.add('is-swapping');

      setTimeout(function () {
        revQuote.textContent = r.text;
        revName.textContent  = r.name;
        revRole.textContent  = r.role;
        revPhoto.src         = r.photo;
        revPhoto.alt         = 'Portrait of ' + r.name;
        revIndex.textContent = current + 1;

        revQuote.classList.remove('is-swapping');
        if (portrait) portrait.classList.remove('is-swapping');
      }, reduced ? 0 : 260);

      thumbEls.forEach(function (t, k) {
        t.classList.toggle('is-active', k === current);
        t.setAttribute('aria-selected', String(k === current));
      });
    }

    $('#revNext').addEventListener('click', function () { goTo(current + 1); });
    $('#revPrev').addEventListener('click', function () { goTo(current - 1); });

    // autoplay, paused on hover
    var timer = null;
    function play() {
      if (reduced) return;
      stop();
      timer = setInterval(function () { goTo(current + 1); }, 6000);
    }
    function stop() { if (timer) clearInterval(timer); }

    var stage = $('.reviews__stage');
    if (stage) {
      stage.addEventListener('mouseenter', stop);
      stage.addEventListener('mouseleave', play);
    }
    document.addEventListener('visibilitychange', function () {
      document.hidden ? stop() : play();
    });
    play();
  }

  /* ---------------------------------------------------------
     7. FAQ accordion
     --------------------------------------------------------- */
  $$('.acc').forEach(function (item) {
    var head = $('.acc__head', item);
    head.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');

      $$('.acc').forEach(function (other) {
        other.classList.remove('is-open');
        $('.acc__head', other).setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        head.setAttribute('aria-expanded', 'true');
      }
    });
  });
  // open the first question by default
  var firstAcc = $('.acc');
  if (firstAcc) {
    firstAcc.classList.add('is-open');
    $('.acc__head', firstAcc).setAttribute('aria-expanded', 'true');
  }

  /* ---------------------------------------------------------
     8. Parallax + scrollspy (single rAF loop)
     --------------------------------------------------------- */
  var parallaxEls = $$('[data-parallax]');
  var navLinks = $$('.nav__link');
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  var ticking = false;

  function frame() {
    var y = window.scrollY;

    if (!reduced) {
      parallaxEls.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0;
        var offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
        el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
      });
    }

    var activeId = null;
    sections.forEach(function (sec) {
      if (sec.offsetTop - 140 <= y) activeId = sec.id;
    });
    if (activeId) {
      navLinks.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + activeId);
      });
    }

    ticking = false;
  }

  function onScroll() {
    onScrollChrome();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  /* ---------------------------------------------------------
     9. Footer year
     --------------------------------------------------------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

})();
