// Scroll reveals, reading progress, and expandable drafts.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i, 4) * 60 + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  var bar = document.querySelector('.progress');
  if (bar) {
    var tick = false;
    var update = function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
      tick = false;
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  // gentle parallax on photo headers
  var heroImg = document.querySelector('.photohero-img img');
  if (heroImg && !reduce) {
    var ph = false;
    addEventListener('scroll', function () {
      if (ph) return; ph = true;
      requestAnimationFrame(function () {
        if (scrollY < innerHeight) heroImg.style.setProperty('--py', (scrollY * 0.3) + 'px');
        ph = false;
      });
    }, { passive: true });
    heroImg.addEventListener('animationend', function () { heroImg.style.animation = 'none'; });
  }

  document.querySelectorAll('.more').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var body = btn.previousElementSibling;
      var open = body.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      btn.textContent = open ? 'Show less' : 'Read the full post';
      if (!open) body.closest('.draft').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  // Opening a draft from the chip list expands it.
  function openHash() {
    var t = location.hash && document.getElementById(location.hash.slice(1));
    if (t && t.classList.contains('draft')) {
      var b = t.querySelector('.draft-body.clamp'), m = t.querySelector('.more');
      if (b && m && !b.classList.contains('open')) m.click();
    }
  }
  addEventListener('hashchange', openHash);
  openHash();
})();
