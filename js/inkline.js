/* ==========================================================================
   inkline · Runtime
   --------------------------------------------------------------------------
   零依赖：主题（日间/夜间）、导航模式（悬浮/实体）、Dock 选中、弹层、Toast。
   通过 window.inkline 暴露 API，也支持 data-* 声明式绑定。
   ========================================================================== */
(function () {
  'use strict';

  var LS_THEME = 'inkline_theme_v1';
  var LS_NAV = 'inkline_nav_v1';
  var root = document.documentElement;

  function store(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* ---------------- 主题 ---------------- */
  function resolveTheme(mode) {
    if (mode === 'dark' || mode === 'light') return mode;
    var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    return mq && mq.matches ? 'dark' : 'light';
  }
  function applyTheme(mode, silent) {
    var effective = resolveTheme(mode);
    root.setAttribute('data-theme', effective);
    root.setAttribute('data-theme-mode', mode);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', effective === 'dark' ? '#000000' : '#FFFFFF');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', effective === 'dark' ? 'true' : 'false');
      var label = btn.querySelector('[data-theme-label]');
      if (label) label.textContent = effective === 'dark' ? '夜间' : '日间';
    });
    if (!silent) {
      document.dispatchEvent(new CustomEvent('inkline:theme', { detail: { mode: mode, effective: effective } }));
    }
    return effective;
  }
  function setTheme(mode) {
    store(LS_THEME, mode);
    return applyTheme(mode);
  }
  function toggleTheme() {
    var cur = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    return setTheme(cur === 'dark' ? 'light' : 'dark');
  }
  function initTheme() {
    var saved = read(LS_THEME) || 'system';
    applyTheme(saved, true);
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        if ((root.getAttribute('data-theme-mode') || 'system') === 'system') applyTheme('system', true);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* ---------------- 导航模式 ---------------- */
  function applyNav(mode, silent) {
    mode = mode === 'solid' ? 'solid' : 'float';
    if (mode === 'solid') document.body.setAttribute('data-nav', 'solid');
    else document.body.removeAttribute('data-nav');
    document.querySelectorAll('[data-nav-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-nav-set') === mode ? 'true' : 'false');
    });
    if (!silent) {
      document.dispatchEvent(new CustomEvent('inkline:navmode', { detail: { mode: mode } }));
    }
    return mode;
  }
  function setNav(mode) {
    store(LS_NAV, mode);
    return applyNav(mode);
  }
  function initNav() {
    applyNav(read(LS_NAV) || 'float', true);
  }

  /* ---------------- Dock 选中 ---------------- */
  function selectDock(dock, item) {
    var items = Array.prototype.slice.call(dock.querySelectorAll('.ink-dock-item'));
    var idx = items.indexOf(item);
    if (idx < 0) return;
    items.forEach(function (el) { el.setAttribute('aria-selected', el === item ? 'true' : 'false'); });
    dock.style.setProperty('--dock-idx', String(idx));
    var key = item.getAttribute('data-key') || String(idx);
    dock.setAttribute('data-sel', key);
    document.dispatchEvent(new CustomEvent('inkline:select', { detail: { key: key, index: idx, item: item } }));
  }
  function initDocks(scope) {
    (scope || document).querySelectorAll('.ink-dock').forEach(function (dock) {
      if (dock.__inkBound) return;
      dock.__inkBound = true;
      var items = Array.prototype.slice.call(dock.querySelectorAll('.ink-dock-item'));
      if (!items.length) return;
      var current = dock.querySelector('.ink-dock-item[aria-selected="true"]') || items[0];
      dock.style.setProperty('--dock-idx', String(items.indexOf(current)));
      dock.setAttribute('data-sel', current.getAttribute('data-key') || String(items.indexOf(current)));
      dock.addEventListener('click', function (ev) {
        var item = ev.target.closest ? ev.target.closest('.ink-dock-item') : null;
        if (!item || !dock.contains(item)) return;
        selectDock(dock, item);
      });
      dock.addEventListener('keydown', function (ev) {
        var item = ev.target.closest ? ev.target.closest('.ink-dock-item') : null;
        if (!item) return;
        var i = items.indexOf(item);
        var dir = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
        if (!dir) return;
        ev.preventDefault();
        var next = items[(i + dir + items.length) % items.length];
        next.focus();
        selectDock(dock, next);
      });
    });
  }

  /* ---------------- 弹层 ---------------- */
  function openSheet(id) {
    var mask = typeof id === 'string' ? document.getElementById(id) : id;
    if (!mask) return;
    mask.classList.add('is-open');
    mask.setAttribute('aria-hidden', 'false');
    mask.__inkTrigger = document.activeElement;
    var sheet = mask.querySelector('.ink-sheet');
    if (sheet) { sheet.setAttribute('tabindex', '-1'); sheet.focus(); }
  }
  function closeSheet(id) {
    var mask = typeof id === 'string' ? document.getElementById(id) : id;
    if (!mask) return;
    mask.classList.remove('is-open');
    mask.setAttribute('aria-hidden', 'true');
    if (mask.__inkTrigger && mask.__inkTrigger.focus) mask.__inkTrigger.focus();
  }
  function initSheets() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var opener = t.closest('[data-sheet-open]');
      if (opener) { openSheet(opener.getAttribute('data-sheet-open')); return; }
      var closer = t.closest('[data-sheet-close]');
      if (closer) {
        var mask = closer.closest('.ink-mask');
        if (mask) closeSheet(mask);
        return;
      }
      if (t.classList && t.classList.contains('ink-mask')) closeSheet(t);
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      var open = document.querySelector('.ink-mask.is-open');
      if (open) closeSheet(open);
    });
  }

  /* ---------------- Toast ---------------- */
  var toastTimer = null;
  function toast(message, ms) {
    var el = document.getElementById('inkToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'inkToast';
      el.className = 'ink-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-open'); }, ms || 2200);
  }

  /* ---------------- 声明式绑定 ---------------- */
  function initBindings() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-theme-toggle]')) { toggleTheme(); return; }
      var navBtn = t.closest('[data-nav-set]');
      if (navBtn) { setNav(navBtn.getAttribute('data-nav-set')); return; }
    });
  }

  function init() {
    initTheme();
    initNav();
    initDocks();
    initSheets();
    initBindings();
  }

  window.inkline = {
    init: init,
    initDocks: initDocks,
    theme: { get: function () { return root.getAttribute('data-theme'); }, set: setTheme, toggle: toggleTheme, apply: applyTheme },
    nav: { get: function () { return document.body.getAttribute('data-nav') === 'solid' ? 'solid' : 'float'; }, set: setNav, apply: applyNav },
    selectDock: selectDock,
    sheet: { open: openSheet, close: closeSheet },
    toast: toast
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
