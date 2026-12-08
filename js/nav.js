/* Project Baseline : shared site nav behaviour (pairs with css/nav.css).
   Mobile: hamburger opens a full-height panel, AI and Services expand
   on tap, the page is locked while open, Escape or a link tap closes.
   Desktop: dropdowns open on hover and keyboard focus (pure CSS).
   Also marks the current page's link (and its parent group) active. */
(function () {
  'use strict';

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  function init() {
    var nav = document.querySelector('nav.nav');
    if (!nav || nav.getAttribute('data-nav-ready')) return;
    nav.setAttribute('data-nav-ready', '1');

    var toggle = nav.querySelector('.nav-toggle');
    var links = nav.querySelector('.nav-links');
    if (!links) return;
    var mq = window.matchMedia('(max-width: 900px)');

    if (!links.id) links.id = 'site-nav-links';
    if (toggle) {
      toggle.setAttribute('aria-controls', links.id);
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }

    function collapseGroups() {
      each(nav.querySelectorAll('.nav-dropdown.is-open'), function (d) {
        d.classList.remove('is-open');
        var p = d.querySelector(':scope > a');
        if (p) p.setAttribute('aria-expanded', 'false');
      });
    }

    function setOpen(open) {
      links.classList.toggle('open', open);
      document.documentElement.classList.toggle('nav-open', open);
      if (toggle) {
        toggle.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      }
      if (!open) collapseGroups();
    }

    if (toggle) {
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(!links.classList.contains('open'));
      });
    }

    // group parents: on mobile they expand their list instead of navigating
    each(nav.querySelectorAll('.nav-dropdown > a'), function (parent) {
      parent.setAttribute('aria-haspopup', 'true');
      parent.addEventListener('click', function (e) {
        if (!mq.matches) return;
        e.preventDefault();
        var group = parent.parentNode;
        var willOpen = !group.classList.contains('is-open');
        group.classList.toggle('is-open', willOpen);
        parent.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });

    // any real link tap closes the panel
    links.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (!a) return;
      if (a.parentNode && a.parentNode.classList.contains('nav-dropdown') && mq.matches) return;
      setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        setOpen(false);
        if (toggle) toggle.focus();
      }
    });

    var onChange = function () { setOpen(false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);

    markActive(nav);
  }

  function norm(path) {
    path = (path || '/').replace(/index\.html$/, '').replace(/\.html$/, '');
    if (path.length > 1) path = path.replace(/\/+$/, '');
    return path || '/';
  }

  function markActive(nav) {
    var here = norm(window.location.pathname);
    each(nav.querySelectorAll('.nav-links a'), function (a) { a.classList.remove('active'); });
    each(nav.querySelectorAll('.nav-links a:not(.nav-cta)'), function (a) {
      var url;
      try { url = new URL(a.getAttribute('href'), window.location.href); } catch (err) { return; }
      if (url.origin !== window.location.origin) return;
      if (norm(url.pathname) !== here) return;
      var inMenu = a.parentNode && a.parentNode.classList.contains('dropdown-menu');
      var isParent = a.parentNode && a.parentNode.classList.contains('nav-dropdown');
      if (inMenu) {
        a.classList.add('active');
        var parent = a.parentNode.parentNode.querySelector(':scope > a');
        if (parent) parent.classList.add('active');
      } else if (isParent || a.parentNode === nav.querySelector('.nav-links')) {
        a.classList.add('active');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
