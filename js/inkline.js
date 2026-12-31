/* ==========================================================================
   inkline · Runtime（2.0.0 融合版）
   --------------------------------------------------------------------------
   零依赖：主题、27+1 主题色、4 套收支翻转、字体/UI 缩放、三形态单滑块导航、
   无障碍弹层、Toast、纸张撕边。公开 API 挂 window.inkline，支持 data-* 绑定。
   ========================================================================== */
(function () {
  'use strict';

  var LS_THEME = 'inkline_theme_v1';
  var LS_NAV = 'inkline_nav_v1';
  var LS_ACCENT = 'inkline_accent_v2';
  var LS_INCOME_PALETTE = 'inkline_income_palette_v1';
  var LS_INCOME_SCHEME = 'inkline_income_scheme_v1';
  var LS_FONT_LEVEL = 'inkline_font_scale_level_v1';
  var LS_FONT_CUSTOM = 'inkline_custom_font_scale_v1';
  var root = document.documentElement;
  var initialized = false;
  var raf = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function (fn) { return setTimeout(fn, 16); };

  function store(key, val) { try { window.localStorage.setItem(key, val); } catch (e) {} }
  function read(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function removeStore(key) { try { window.localStorage.removeItem(key); } catch (e) {} }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function isDisabled(el) { return !!(el && (el.disabled || el.getAttribute('aria-disabled') === 'true')); }

  /* ---------------- 主题 ---------------- */
  function resolveTheme(mode) {
    if (mode === 'dark' || mode === 'light') return mode;
    var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    return mq && mq.matches ? 'dark' : 'light';
  }
  function applyTheme(mode, silent) {
    if (mode !== 'light' && mode !== 'dark' && mode !== 'system') mode = 'system';
    var effective = resolveTheme(mode);
    root.setAttribute('data-theme', effective);
    root.setAttribute('data-theme-mode', mode);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', effective === 'dark' ? '#000000' : '#F5F6F7');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', effective === 'dark' ? 'true' : 'false');
      var label = btn.querySelector('[data-theme-label]');
      if (label) label.textContent = effective === 'dark' ? '夜间' : '日间';
    });
    if (!silent) document.dispatchEvent(new CustomEvent('inkline:theme', { detail: { mode: mode, effective: effective } }));
    return effective;
  }
  function setTheme(mode) { store(LS_THEME, mode); return applyTheme(mode); }
  function toggleTheme() { return setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); }
  function initTheme() {
    applyTheme(read(LS_THEME) || root.getAttribute('data-theme-mode') || 'system', true);
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        if ((root.getAttribute('data-theme-mode') || 'system') === 'system') applyTheme('system', false);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* ---------------- 27+1 主题色派生（与 Python 生成器同算法） ---------------- */
  var INK_ACCENT_PRESETS = [
    { key: 'honey', label: '蜜金', hex: '#F8C91C' },
    { key: 'orange', label: '橙', hex: '#FF7043' },
    { key: 'green', label: '绿（青）', hex: '#26A69A' },
    { key: 'purple', label: '紫', hex: '#7E57C2' },
    { key: 'pink', label: '粉', hex: '#E91E63' },
    { key: 'blue', label: '蓝', hex: '#2196F3' },
    { key: 'mint', label: '薄荷', hex: '#80CBC4' },
    { key: 'sand', label: '沙', hex: '#FFCC80' },
    { key: 'lavender', label: '薰衣草', hex: '#B39DDB' },
    { key: 'sky', label: '天蓝', hex: '#90CAF9' },
    { key: 'warmOrange', label: '暖橙', hex: '#FF8A65' },
    { key: 'mintGreen', label: '薄荷绿', hex: '#4DB6AC' },
    { key: 'roseGold', label: '玫瑰金', hex: '#AD7A99' },
    { key: 'deepBlue', label: '深蓝', hex: '#1565C0' },
    { key: 'mapleRed', label: '枫叶红', hex: '#D32F2F' },
    { key: 'emerald', label: '祖母绿', hex: '#388E3C' },
    { key: 'lavenderPurple', label: '薰衣草紫', hex: '#9575CD' },
    { key: 'amber', label: '琥珀', hex: '#FFA726' },
    { key: 'rouge', label: '胭脂', hex: '#C2185B' },
    { key: 'indigo', label: '靛蓝', hex: '#3F51B5' },
    { key: 'olive', label: '橄榄绿', hex: '#689F38' },
    { key: 'coral', label: '珊瑚', hex: '#FF8A80' },
    { key: 'darkGreen', label: '深绿', hex: '#2E7D32' },
    { key: 'violet', label: '堇紫', hex: '#673AB7' },
    { key: 'sunset', label: '落日', hex: '#FF5722' },
    { key: 'peacock', label: '孔雀青', hex: '#00ACC1' },
    { key: 'lime', label: '青柠', hex: '#CDDC39' },
    { key: 'inklineIndigo', label: '墨线靛蓝', hex: '#3F49AD' }
  ];
  var accentHex = '#3F49AD';

  function hexToRgb(hex) {
    if (typeof hex !== 'string') return null;
    var h = hex.trim().replace(/^#/, '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    function c(v) { var s = Math.round(clamp(v, 0, 255)).toString(16).toUpperCase(); return s.length < 2 ? '0' + s : s; }
    return '#' + c(r) + c(g) + c(b);
  }
  function rgbToHsl(rgb) {
    var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    var h = 0, l = (max + min) / 2, s = 0;
    if (d > 0) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    return [((h % 360) + 360) % 360, s, l];
  }
  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }
  function relLum(hex) {
    var rgb = hexToRgb(hex) || [0, 0, 0];
    function f(v) { var c = v / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
  }
  function wcagContrast(a, b) {
    var l1 = relLum(a), l2 = relLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function compositeOver(fg, bg, alpha) {
    var f = hexToRgb(fg), b = hexToRgb(bg);
    return rgbToHex(f[0] * alpha + b[0] * (1 - alpha), f[1] * alpha + b[1] * (1 - alpha), f[2] * alpha + b[2] * (1 - alpha));
  }
  function deriveAccentTextHex(accent, mode) {
    var hsl = rgbToHsl(hexToRgb(accent)), h = hsl[0], s = hsl[1], l0 = hsl[2];
    var aSoft = mode === 'dark' ? 0.16 : 0.12;
    var card = mode === 'dark' ? '#242424' : '#FFFFFF';
    var canv = mode === 'dark' ? '#000000' : '#F5F6F7';
    var bgs = [card, canv, compositeOver(accent, card, aSoft), compositeOver(accent, canv, aSoft)];
    function minRatio(L) {
      var hx = hslToHex(h, s, L), m = Infinity;
      for (var i = 0; i < bgs.length; i++) m = Math.min(m, wcagContrast(hx, bgs[i]));
      return m;
    }
    if (minRatio(l0) >= 4.6) return accent.toUpperCase();
    var lo = mode === 'light' ? 0 : l0, hi = mode === 'light' ? l0 : 1;
    for (var i = 0; i < 40; i++) {
      var mid = (lo + hi) / 2;
      if (mode === 'light') { if (minRatio(mid) >= 4.6) lo = mid; else hi = mid; }
      else { if (minRatio(mid) >= 4.6) hi = mid; else lo = mid; }
    }
    var curL = mode === 'light' ? lo : hi, step = mode === 'light' ? -0.0015 : 0.0015, res = hslToHex(h, s, curL);
    for (var k = 0; k < 500; k++) {
      res = hslToHex(h, s, curL);
      var ok = true;
      for (var j = 0; j < bgs.length; j++) if (wcagContrast(res, bgs[j]) < 4.5) { ok = false; break; }
      if (ok) return res;
      curL += step;
    }
    return res;
  }
  function computeAccentTokens(inputHex) {
    var rgb = hexToRgb(inputHex);
    if (!rgb) return null;
    var accent = rgbToHex(rgb[0], rgb[1], rgb[2]);
    var cw = wcagContrast('#FFFFFF', accent), cd = wcagContrast('#25282C', accent);
    var on = cw > cd ? '#FFFFFF' : '#25282C';
    var hsl = rgbToHsl(rgb), h = hsl[0], s = hsl[1], l = hsl[2];
    function darken(want) {
      if (on === '#FFFFFF') return hslToHex(h, s, Math.max(0.05, l - want));
      var orig = wcagContrast(on, accent), floor = orig >= 4.5 ? 4.5 : Math.max(3.8, orig - 0.15);
      var lo = 0, hi = want;
      for (var i = 0; i < 30; i++) {
        var mid = (lo + hi) / 2;
        if (wcagContrast(on, hslToHex(h, s, Math.max(0.04, l - mid))) >= floor) lo = mid; else hi = mid;
      }
      return hslToHex(h, s, Math.max(0.04, l - lo));
    }
    return {
      hex: accent,
      vars: {
        '--ink-accent': accent,
        '--ink-accent-rgb': rgb[0] + ', ' + rgb[1] + ', ' + rgb[2],
        '--ink-accent-hover': darken(0.06),
        '--ink-accent-pressed': darken(0.11),
        '--ink-on-accent': on,
        '--ink-accent-text-light': deriveAccentTextHex(accent, 'light'),
        '--ink-accent-text-dark': deriveAccentTextHex(accent, 'dark')
      }
    };
  }
  function resolveAccentHex(value) {
    if (typeof value === 'number' && isFinite(value)) {
      var p = INK_ACCENT_PRESETS[Math.round(value)];
      return p ? p.hex : null;
    }
    if (typeof value !== 'string') return null;
    var v = value.trim();
    var lower = v.toLowerCase();
    for (var i = 0; i < INK_ACCENT_PRESETS.length; i++) {
      if (INK_ACCENT_PRESETS[i].key.toLowerCase() === lower) return INK_ACCENT_PRESETS[i].hex;
    }
    var rgb = hexToRgb(v);
    return rgb ? rgbToHex(rgb[0], rgb[1], rgb[2]) : null;
  }
  function accentKeyForHex(hex) {
    for (var i = 0; i < INK_ACCENT_PRESETS.length; i++) if (INK_ACCENT_PRESETS[i].hex === hex) return INK_ACCENT_PRESETS[i].key;
    return null;
  }
  function syncAccentControls() {
    document.querySelectorAll('[data-accent-set]').forEach(function (btn) {
      var target = resolveAccentHex(btn.getAttribute('data-accent-set'));
      btn.setAttribute('aria-pressed', target && target === accentHex ? 'true' : 'false');
    });
  }
  function setAccent(value, silent) {
    var hex = resolveAccentHex(value);
    if (!hex) return null;
    var r = computeAccentTokens(hex);
    if (!r) return null;
    Object.keys(r.vars).forEach(function (k) { root.style.setProperty(k, r.vars[k]); });
    root.setAttribute('data-accent', hex);
    accentHex = hex;
    store(LS_ACCENT, hex);
    syncAccentControls();
    scheduleAllDocks();
    if (!silent) document.dispatchEvent(new CustomEvent('inkline:accent', { detail: { hex: hex, key: accentKeyForHex(hex) } }));
    return hex;
  }
  function initAccent() {
    var initial = read(LS_ACCENT) || root.getAttribute('data-accent') || 'inklineIndigo';
    if (!setAccent(initial, true)) setAccent('inklineIndigo', true);
  }

  /* ---------------- 收支色板与方向（纯 CSS 交换语义槽） ---------------- */
  var INCOME_PALETTES = ['soft', 'vivid', 'report', 'ink'];
  var incomePalette = 'soft';
  var incomeIsRed = true;

  function syncIncomeControls() {
    var scheme = incomeIsRed ? 'income-red' : 'expense-red';
    document.querySelectorAll('[data-income-palette-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-income-palette-set') === incomePalette ? 'true' : 'false');
    });
    document.querySelectorAll('[data-income-scheme-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-income-scheme-set') === scheme ? 'true' : 'false');
    });
  }
  function applyIncome(opts, silent) {
    opts = typeof opts === 'string' ? (INCOME_PALETTES.indexOf(opts) >= 0 ? { palette: opts } : { scheme: opts }) : (opts || {});
    if (opts.palette !== undefined) {
      var p = String(opts.palette);
      incomePalette = INCOME_PALETTES.indexOf(p) >= 0 ? p : incomePalette;
    }
    if (opts.scheme === 'income-red' || opts.scheme === 'expense-red') incomeIsRed = opts.scheme === 'income-red';
    if (typeof opts.incomeIsRed === 'boolean') incomeIsRed = opts.incomeIsRed;
    if (typeof opts.redIncome === 'boolean') incomeIsRed = opts.redIncome;
    var scheme = incomeIsRed ? 'income-red' : 'expense-red';
    root.setAttribute('data-income-palette', incomePalette);
    root.setAttribute('data-income-scheme', scheme);
    store(LS_INCOME_PALETTE, incomePalette);
    store(LS_INCOME_SCHEME, scheme);
    syncIncomeControls();
    if (!silent) document.dispatchEvent(new CustomEvent('inkline:income', { detail: { palette: incomePalette, incomeIsRed: incomeIsRed, scheme: scheme } }));
    return { palette: incomePalette, incomeIsRed: incomeIsRed, scheme: scheme };
  }
  function initIncome() {
    var p = read(LS_INCOME_PALETTE) || root.getAttribute('data-income-palette') || 'soft';
    var s = read(LS_INCOME_SCHEME) || root.getAttribute('data-income-scheme') || (incomeIsRed ? 'income-red' : 'expense-red');
    incomePalette = INCOME_PALETTES.indexOf(p) >= 0 ? p : 'soft';
    incomeIsRed = s !== 'expense-red';
    applyIncome({ palette: incomePalette, incomeIsRed: incomeIsRed }, true);
  }

  /* ---------------- 显示缩放与 UIScaleService Web 映射 ---------------- */
  var FONT_LEVELS = { '-3': 0.80, '-2': 0.86, '-1': 0.92, '0': 1.0, '1': 1.08, '2': 1.16, '3': 1.24, '4': 1.32 };
  var scaleState = { level: 0, custom: 1 };

  function clampLevel(v) { v = Math.round(Number(v)); return isFinite(v) ? clamp(v, -3, 4) : 0; }
  function clampCustom(v) { v = Number(v); return isFinite(v) ? clamp(v, 0.7, 1.5) : 1; }
  function customIsPreset(c) { return Math.abs(c - 1) <= 0.01; }
  function computeUserScale(level, custom) {
    return customIsPreset(custom) ? (FONT_LEVELS[String(level)] || 1) : clampCustom(custom);
  }
  function computeUiComp() {
    if (root.getAttribute('data-ui-comp') === 'off') return 1;
    if (window.innerWidth >= 840) return 1;
    var dpr = window.devicePixelRatio || 1;
    var comp = 0.8 * (dpr / 3.0) + 0.2 * (window.innerWidth / 407.0);
    return clamp(comp, 0.85, 1.15);
  }
  function getScale() {
    var us = computeUserScale(scaleState.level, scaleState.custom), comp = computeUiComp();
    return { level: scaleState.level, custom: scaleState.custom, userScale: us, fontScale: us, uiComp: comp, uiScale: us * comp };
  }
  function syncScaleControls() {
    var s = getScale(), presetMode = customIsPreset(scaleState.custom);
    document.querySelectorAll('[data-font-level-set]').forEach(function (btn) {
      var lv = parseInt(btn.getAttribute('data-font-level-set'), 10);
      btn.setAttribute('aria-pressed', presetMode && lv === s.level ? 'true' : 'false');
    });
    document.querySelectorAll('[data-scale-level]').forEach(function (btn) {
      var lv = parseInt(btn.getAttribute('data-scale-level'), 10);
      btn.setAttribute('aria-pressed', presetMode && lv === s.level ? 'true' : 'false');
    });
    document.querySelectorAll('.ink-range[data-scale-range], #inkFontRange').forEach(function (range) {
      if (document.activeElement !== range || Math.abs(parseFloat(range.value) - s.userScale) > 0.005) range.value = s.userScale.toFixed(2);
      range.setAttribute('aria-valuetext', Math.round(s.userScale * 100) + '%（' + s.userScale.toFixed(2) + ' 倍）');
    });
    document.querySelectorAll('[data-scale-output], #inkFontOutput').forEach(function (out) {
      out.textContent = Math.round(s.userScale * 100) + '%';
    });
  }
  function applyFontScale(persist, silent) {
    var s = getScale();
    root.style.setProperty('--ink-font-scale', String(Number(s.userScale.toFixed(4))));
    root.style.setProperty('--ink-ui-comp', String(Number(s.uiComp.toFixed(4))));
    root.style.setProperty('--ink-ui-scale', String(Number(s.uiScale.toFixed(4))));
    root.setAttribute('data-font-scale', String(Number(s.userScale.toFixed(2))));
    root.setAttribute('data-font-density', s.userScale > 1.16 ? 'large' : 'normal');
    if (persist) {
      store(LS_FONT_LEVEL, String(scaleState.level));
      store(LS_FONT_CUSTOM, String(scaleState.custom));
    }
    syncScaleControls();
    if (!silent) document.dispatchEvent(new CustomEvent('inkline:scale', { detail: s }));
  }
  function setScaleLevel(level, silent) {
    scaleState.level = clampLevel(level);
    scaleState.custom = 1;
    applyFontScale(true, !!silent);
    return getScale();
  }
  function setScaleCustom(custom, silent) {
    if (custom === null || custom === undefined || custom === '') scaleState.custom = 1;
    else scaleState.custom = clampCustom(custom);
    if (!customIsPreset(scaleState.custom)) scaleState.level = 0;
    applyFontScale(true, !!silent);
    return getScale();
  }
  function refreshScale(silent) { applyFontScale(false, !!silent); return getScale(); }
  function initScale() {
    var rawLv = read(LS_FONT_LEVEL);
    var rawCustom = read(LS_FONT_CUSTOM);
    if (rawLv === null && rawCustom === null) {
      var legacyLv = read('fontScaleLevel'), legacyCustom = read('customFontScale');
      if (legacyLv !== null) rawLv = legacyLv;
      if (legacyCustom !== null) rawCustom = legacyCustom;
    }
    scaleState.level = rawLv !== null ? clampLevel(parseInt(rawLv, 10)) : 0;
    scaleState.custom = rawCustom !== null ? clampCustom(parseFloat(rawCustom)) : 1;
    applyFontScale(rawLv !== null || rawCustom !== null, true);
  }

  /* ---------------- 导航模式 ---------------- */
  function applyNav(mode, silent) {
    mode = mode === 'solid' ? 'solid' : 'float';
    if (mode === 'solid') document.body.setAttribute('data-nav', 'solid');
    else document.body.removeAttribute('data-nav');
    document.querySelectorAll('[data-nav-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-nav-set') === mode ? 'true' : 'false');
    });
    if (!silent) document.dispatchEvent(new CustomEvent('inkline:navmode', { detail: { mode: mode } }));
    scheduleAllDocks();
    return mode;
  }
  function setNav(mode) { store(LS_NAV, mode); return applyNav(mode); }
  function initNav() { applyNav(read(LS_NAV) || 'float', true); }

  /* ---------------- Dock 选中与单滑块实测几何 ---------------- */
  function getDockItems(dock) { return Array.prototype.slice.call(dock.querySelectorAll('.ink-dock-item')).filter(function (el) { return el.closest('.ink-dock') === dock; }); }
  function getNormalTabs(dock, onlyEnabled) {
    return getDockItems(dock).filter(function (el) { return !el.hasAttribute('data-dock-action') && (!onlyEnabled || !isDisabled(el)); });
  }
  function getDockMode(dock) {
    if (dock.classList.contains('ink-dock--rail')) return 'rail';
    if (dock.classList.contains('ink-dock--float')) return 'float';
    if (dock.classList.contains('ink-dock--solid')) return 'solid';
    if (document.body.getAttribute('data-nav') === 'solid') return 'solid';
    return 'float';
  }
  function positionDockPill(dock, item) {
    if (!dock) return;
    item = item || dock.querySelector('.ink-dock-item[aria-selected="true"]') || getNormalTabs(dock, false)[0];
    var pill = dock.querySelector('.ink-dock-pill');
    if (!pill || !item) return;
    if (dock.offsetWidth === 0 || item.offsetWidth === 0) return;
    var dr = dock.getBoundingClientRect(), r = item.getBoundingClientRect();
    var bx = r.left - dr.left - dock.clientLeft + dock.scrollLeft;
    var by = r.top - dr.top - dock.clientTop + dock.scrollTop;
    var mode = getDockMode(dock), x, y, w, h;
    if (mode === 'rail') {
      x = bx; y = by; w = r.width; h = r.height;
    } else if (mode === 'solid') {
      w = 18; h = 3; x = bx + (r.width - w) / 2; y = by + r.height - 5;
    } else {
      w = Math.max(0, r.width - 8); h = Math.max(0, r.height - 4); x = bx + 4; y = by + 2;
    }
    dock.style.setProperty('--dock-x', x.toFixed(2) + 'px');
    dock.style.setProperty('--dock-y', y.toFixed(2) + 'px');
    dock.style.setProperty('--dock-pill-w', w.toFixed(2) + 'px');
    dock.style.setProperty('--dock-pill-h', h.toFixed(2) + 'px');
    dock.style.setProperty('--dock-w', w.toFixed(2) + 'px');
    dock.style.setProperty('--dock-h', h.toFixed(2) + 'px');
    if (mode !== 'rail' && window.getComputedStyle(dock).position === 'fixed') {
      root.style.setProperty('--ink-dock-h-actual', dr.height.toFixed(2) + 'px');
    }
    if (!dock.__inkPillShown) {
      void pill.offsetWidth;
      dock.__inkPillShown = true;
      raf(function () { dock.classList.add('is-pill-ready'); });
    }
  }
  var dockRafPending = false;
  function scheduleAllDocks() {
    if (dockRafPending) return;
    dockRafPending = true;
    raf(function () {
      dockRafPending = false;
      syncAllRailTitleAlign();
      document.querySelectorAll('.ink-dock').forEach(function (dock) { positionDockPill(dock); });
    });
  }

  /* ---------------- Rail 位置契约：LedgerSideNav 几何 + 首键顶部对齐页面标题顶部 ---------------- */
  var RAIL_TITLE_SELECTORS = ['[data-page-title]', '.ink-title-root', '.ink-title-page', '.ink-page-title', 'main h1', 'header h1', 'h1'];
  var railSafeProbe = null;
  var railTitleRO = null;

  function railSafeAreaTop() {
    if (!railSafeProbe || !document.documentElement.contains(railSafeProbe)) {
      railSafeProbe = document.createElement('div');
      railSafeProbe.setAttribute('aria-hidden', 'true');
      railSafeProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);pointer-events:none;visibility:hidden;';
      (document.body || document.documentElement).appendChild(railSafeProbe);
    }
    return parseFloat(window.getComputedStyle(railSafeProbe).paddingTop) || 0;
  }

  function isRailTitleVisible(el, dock) {
    if (!el || (dock && (el === dock || dock.contains(el)))) return false;
    var cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden], [inert]')) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function queryRailSelector(sel) {
    if (!sel) return null;
    try { return document.querySelector(sel); } catch (e) { return null; }
  }

  function findRailTitle(dock, explicit) {
    var t = explicit || null;
    if (typeof t === 'string') t = queryRailSelector(t);
    if (!t && explicit) return isRailTitleVisible(t, dock) ? t : null;
    if (!t) t = queryRailSelector(dock.getAttribute('data-rail-title'));
    if (t) return isRailTitleVisible(t, dock) ? t : null;
    for (var i = 0; i < RAIL_TITLE_SELECTORS.length; i++) {
      var list = document.querySelectorAll(RAIL_TITLE_SELECTORS[i]);
      for (var j = 0; j < list.length; j++) {
        if (isRailTitleVisible(list[j], dock)) return list[j];
      }
    }
    return null;
  }

  function isPinnedToViewport(el) {
    var node = el;
    while (node && node !== document.body && node !== document.documentElement) {
      var cs = window.getComputedStyle(node);
      if (cs.position === 'fixed') return true;
      if (cs.position === 'sticky') {
        var stTop = parseFloat(cs.top);
        if (!isNaN(stTop) && node.getBoundingClientRect().top <= stTop + 0.5) return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  // 统一到 window.scrollY = 0 的参考系；fixed 或已吸顶 sticky（含固定页头内标题）不随 window 滚动，直接取当前视口 top
  function railTopAtScrollZero(el) {
    var top = el.getBoundingClientRect().top;
    return isPinnedToViewport(el) ? top : top + (window.pageYOffset || document.documentElement.scrollTop || 0);
  }

  function railAlignEnabledByDefault(dock) {
    if (!dock.classList.contains('ink-dock--rail')) return false;
    var mode = dock.getAttribute('data-rail-align');
    if (mode === 'none' || mode === 'manual') return false;
    if (mode === 'title') return true;
    return window.getComputedStyle(dock).position === 'fixed';
  }

  function restoreRailPadTop(dock) {
    if (dock.__inkRailAlign && dock.__inkRailAlign.savedInline) dock.style.setProperty('--ink-rail-pad-top', dock.__inkRailAlign.savedInline);
    else dock.style.removeProperty('--ink-rail-pad-top');
  }

  function applyRailTitleAlign(dock) {
    if (!dock || !dock.classList.contains('ink-dock--rail')) return null;
    if (!dock.__inkRailAlign) {
      dock.__inkRailAlign = { savedInline: dock.style.getPropertyValue('--ink-rail-pad-top'), manualTitle: undefined, force: false, observedTitle: null };
    }
    var st = dock.__inkRailAlign;
    if (!st.force && !railAlignEnabledByDefault(dock)) {
      restoreRailPadTop(dock);
      positionDockPill(dock);
      return null;
    }
    var t = findRailTitle(dock, st.manualTitle);
    if (!t) {
      restoreRailPadTop(dock);
      positionDockPill(dock);
      return null;
    }
    var titleTop0 = railTopAtScrollZero(t);
    var dockTop0 = railTopAtScrollZero(dock);
    var targetComputedPadTop = titleTop0 - dockTop0 - dock.clientTop;
    var padVar = Math.max(0, targetComputedPadTop - railSafeAreaTop());
    var nextVal = padVar.toFixed(2) + 'px';
    if (dock.style.getPropertyValue('--ink-rail-pad-top') !== nextVal) dock.style.setProperty('--ink-rail-pad-top', nextVal);
    positionDockPill(dock);
    if (window.ResizeObserver) {
      if (!railTitleRO) {
        railTitleRO = new ResizeObserver(function () { scheduleAllDocks(); });
      }
      if (st.observedTitle !== t) {
        if (st.observedTitle) { try { railTitleRO.unobserve(st.observedTitle); } catch (e) {} }
        railTitleRO.observe(t);
        st.observedTitle = t;
      }
    }
    var items = getDockItems(dock);
    var firstItem = items[0] || null;
    return {
      title: t,
      titleTop: t.getBoundingClientRect().top,
      itemTop: firstItem ? firstItem.getBoundingClientRect().top : null,
      titleTopAtRest: titleTop0,
      padTop: padVar
    };
  }

  function syncAllRailTitleAlign() {
    document.querySelectorAll('.ink-dock--rail').forEach(function (d) {
      if (railAlignEnabledByDefault(d) || (d.__inkRailAlign && d.__inkRailAlign.force)) applyRailTitleAlign(d);
      else if (d.__inkRailAlign) { restoreRailPadTop(d); positionDockPill(d); }
    });
  }

  function alignRail(dock, title) {
    if (typeof dock === 'string') dock = document.getElementById(dock);
    if (!dock) return null;
    if (!dock.__inkRailAlign) {
      dock.__inkRailAlign = { savedInline: dock.style.getPropertyValue('--ink-rail-pad-top'), manualTitle: undefined, force: false, observedTitle: null };
    }
    dock.__inkRailAlign.force = true;
    if (title !== undefined) dock.__inkRailAlign.manualTitle = title;
    return applyRailTitleAlign(dock);
  }

  function resetRailAlign(dock) {
    if (typeof dock === 'string') dock = document.getElementById(dock);
    if (!dock || !dock.__inkRailAlign) return;
    var st = dock.__inkRailAlign;
    st.force = false;
    st.manualTitle = undefined;
    if (railTitleRO && st.observedTitle) { try { railTitleRO.unobserve(st.observedTitle); } catch (e) {} }
    st.observedTitle = null;
    restoreRailPadTop(dock);
    positionDockPill(dock);
  }
  function selectDock(dock, item) {
    if (typeof dock === 'string') dock = document.getElementById(dock);
    if (!dock) return;
    var items = getDockItems(dock), idx = items.indexOf(item);
    if (idx < 0 || isDisabled(item) || item.hasAttribute('data-dock-action')) return;
    getNormalTabs(dock, false).forEach(function (el) {
      var on = el === item;
      el.setAttribute('aria-selected', on ? 'true' : 'false');
      el.tabIndex = on ? 0 : -1;
    });
    dock.style.setProperty('--dock-idx', String(idx));
    dock.style.setProperty('--ink-dock-count', String(items.length));
    var key = item.getAttribute('data-key') || String(idx);
    dock.setAttribute('data-sel', key);
    positionDockPill(dock, item);
    document.dispatchEvent(new CustomEvent('inkline:select', { detail: { key: key, index: idx, item: item } }));
  }
  function initDocks(scope) {
    (scope || document).querySelectorAll('.ink-dock').forEach(function (dock) {
      if (dock.__inkBound) return;
      dock.__inkBound = true;
      var pill = dock.querySelector(':scope > .ink-dock-pill');
      if (!pill) {
        pill = document.createElement('span');
        pill.className = 'ink-dock-pill';
        dock.insertBefore(pill, dock.firstChild);
      }
      pill.setAttribute('aria-hidden', 'true');
      var items = getDockItems(dock);
      if (!items.length) return;
      dock.setAttribute('role', dock.getAttribute('role') || 'tablist');
      if (!dock.getAttribute('aria-label') && !dock.getAttribute('aria-labelledby')) dock.setAttribute('aria-label', '导航');
      dock.style.setProperty('--ink-dock-count', String(items.length));
      var normal = getNormalTabs(dock, false);
      var selected = normal.filter(function (el) { return el.getAttribute('aria-selected') === 'true'; })[0] || normal[0];
      normal.forEach(function (el) {
        if (!el.getAttribute('role')) el.setAttribute('role', 'tab');
        var on = el === selected;
        el.setAttribute('aria-selected', on ? 'true' : 'false');
        el.tabIndex = on ? 0 : -1;
      });
      items.filter(function (el) { return el.hasAttribute('data-dock-action'); }).forEach(function (el) {
        el.setAttribute('role', 'button');
        el.tabIndex = 0;
        el.removeAttribute('aria-selected');
      });
      dock.style.setProperty('--dock-idx', String(items.indexOf(selected)));
      if (!dock.getAttribute('data-sel')) dock.setAttribute('data-sel', selected.getAttribute('data-key') || String(items.indexOf(selected)));
      if (dock.classList.contains('ink-dock--rail')) applyRailTitleAlign(dock);
      positionDockPill(dock, selected);

      dock.addEventListener('click', function (ev) {
        var item = ev.target.closest ? ev.target.closest('.ink-dock-item') : null;
        if (!item || !dock.contains(item) || item.closest('.ink-dock') !== dock) return;
        if (item.hasAttribute('data-dock-action')) {
          if (item.focus) item.focus({ preventScroll: true });
          document.dispatchEvent(new CustomEvent('inkline:dock-action', {
            detail: { action: item.getAttribute('data-dock-action') || 'record', key: item.getAttribute('data-key') || item.getAttribute('data-dock-action'), item: item }
          }));
          return;
        }
        selectDock(dock, item);
      });
      dock.addEventListener('keydown', function (ev) {
        var item = ev.target.closest ? ev.target.closest('.ink-dock-item') : null;
        if (!item || item.closest('.ink-dock') !== dock) return;
        var keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
        if (keys.indexOf(ev.key) < 0) return;
        ev.preventDefault();
        var tabs = getNormalTabs(dock, true);
        if (!tabs.length) return;
        var next;
        if (ev.key === 'Home') next = tabs[0];
        else if (ev.key === 'End') next = tabs[tabs.length - 1];
        else {
          var dir = (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? 1 : -1;
          var all = getDockItems(dock), pos = all.indexOf(item);
          if (item.hasAttribute('data-dock-action')) {
            var cursor = pos + dir;
            while (cursor >= 0 && cursor < all.length) {
              if (tabs.indexOf(all[cursor]) >= 0) { next = all[cursor]; break; }
              cursor += dir;
            }
            if (!next) next = dir > 0 ? tabs[0] : tabs[tabs.length - 1];
          } else {
            var i = tabs.indexOf(item);
            next = tabs[(Math.max(0, i) + dir + tabs.length) % tabs.length];
          }
        }
        next.focus({ preventScroll: true });
        selectDock(dock, next);
      });
      if (window.ResizeObserver) {
        var roScheduled = false;
        var ro = new ResizeObserver(function () {
          if (roScheduled) return;
          roScheduled = true;
          raf(function () { roScheduled = false; positionDockPill(dock); });
        });
        ro.observe(dock);
        items.forEach(function (el) { ro.observe(el); });
        dock.__inkRO = ro;
      }
      if (window.MutationObserver && !dock.__inkClassMO) {
        var classQueued = false;
        dock.__inkClassMO = new MutationObserver(function (muts) {
          var relevant = muts.some(function (m) { return m.target === dock || !m.target.classList.contains('ink-dock-pill'); });
          if (!relevant || classQueued) return;
          classQueued = true;
          raf(function () { classQueued = false; positionDockPill(dock); });
        });
        dock.__inkClassMO.observe(dock, { attributes: true, attributeFilter: ['class'], subtree: true });
      }
    });
    scheduleAllDocks();
  }

  /* ---------------- 无障碍弹层：focus trap、背景 inert、栈与焦点归还 ---------------- */
  var openStack = [];
  var inertRecords = [];
  var bodyOverflowSaved = false;
  var bodyOverflowBefore = '';
  var FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function getFocusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll(FOCUSABLE)).filter(function (el) {
      return !el.closest('[inert]') && (el.offsetParent !== null || window.getComputedStyle(el).position === 'fixed') && window.getComputedStyle(el).visibility !== 'hidden';
    });
  }
  function restoreInertRecords() {
    inertRecords.forEach(function (rec) {
      if (rec.prev) rec.el.setAttribute('inert', ''); else rec.el.removeAttribute('inert');
      if ('inert' in rec.el) rec.el.inert = rec.prev;
    });
    inertRecords = [];
  }
  function markInert(el) {
    if (!el || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
    inertRecords.push({ el: el, prev: el.hasAttribute('inert') });
    el.setAttribute('inert', '');
    if ('inert' in el) el.inert = true;
  }
  function syncModalState() {
    restoreInertRecords();
    openStack = openStack.filter(function (m) { return m && m.classList.contains('is-open'); });
    var top = openStack[openStack.length - 1] || null;
    openStack.forEach(function (m, i) {
      /* 显式按打开栈顺序分配层叠，避免同 z-index 下 DOM 顺序与栈顶不一致 */
      m.style.zIndex = 'calc(var(--ink-z-overlay) + ' + (i * 2) + ')';
    });
    if (openStack.length) {
      if (!bodyOverflowSaved) { bodyOverflowBefore = document.body.style.overflow; bodyOverflowSaved = true; }
      document.body.style.overflow = 'hidden';
      if (top) {
        top.removeAttribute('inert');
        if ('inert' in top) top.inert = false;
      }
      if (top && document.body.contains(top)) {
        /* 沿 top 的祖先链逐级隔离兄弟子树：既不 inert top 自身或其祖先，也能完整隔离背景与底层弹层 */
        var node = top;
        while (node && node !== document.body && node.parentNode) {
          var parent = node.parentNode;
          Array.prototype.slice.call(parent.children).forEach(function (el) {
            if (el !== node) markInert(el);
          });
          node = parent;
        }
      } else {
        Array.prototype.slice.call(document.body.children).forEach(function (el) {
          if (el !== top) markInert(el);
        });
      }
    } else if (bodyOverflowSaved) {
      document.body.style.overflow = bodyOverflowBefore;
      bodyOverflowSaved = false;
    }
  }
  function openSheet(id, opener) {
    var mask = typeof id === 'string' ? document.getElementById(id) : id;
    if (!mask) return;
    var wasOpen = mask.classList.contains('is-open');
    if (!wasOpen) mask.__inkTrigger = opener || document.activeElement;
    openStack = openStack.filter(function (m) { return m !== mask; });
    openStack.push(mask);
    mask.removeAttribute('inert');
    if ('inert' in mask) mask.inert = false;
    mask.classList.add('is-open');
    mask.setAttribute('aria-hidden', 'false');
    var sheet = mask.querySelector('.ink-sheet');
    if (sheet) {
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('tabindex', '-1');
      if (!sheet.getAttribute('aria-labelledby') && !sheet.getAttribute('aria-label')) {
        var heading = sheet.querySelector('.ink-sheet__title, h1, h2, h3');
        if (heading) {
          if (!heading.id) heading.id = 'ink-dialog-title-' + Math.random().toString(36).slice(2, 9);
          sheet.setAttribute('aria-labelledby', heading.id);
        } else sheet.setAttribute('aria-label', '对话框');
      }
    }
    syncModalState();
    if (sheet) sheet.focus({ preventScroll: true });
  }
  function closeSheet(id) {
    var mask;
    if (id) mask = typeof id === 'string' ? document.getElementById(id) : id;
    else mask = openStack[openStack.length - 1];
    if (!mask) return;
    var wasOpen = mask.classList.contains('is-open') || openStack.indexOf(mask) >= 0;
    var trigger = mask.__inkTrigger;
    mask.classList.remove('is-open');
    mask.setAttribute('aria-hidden', 'true');
    openStack = openStack.filter(function (m) { return m !== mask; });
    mask.style.removeProperty('z-index');
    syncModalState();
    mask.setAttribute('inert', '');
    if ('inert' in mask) mask.inert = true;
    if (!wasOpen) return;
    var topAfter = openStack[openStack.length - 1] || null;
    if (trigger && document.contains(trigger) && trigger.focus && !trigger.closest('[inert]')) {
      trigger.focus({ preventScroll: true });
    } else if (topAfter) {
      var topSheet = topAfter.querySelector('.ink-sheet');
      if (topSheet) topSheet.focus({ preventScroll: true });
    } else {
      var fallback = getFocusable(document.body)[0];
      if (fallback) fallback.focus({ preventScroll: true });
    }
  }
  function initSheets() {
    document.querySelectorAll('.ink-mask:not(.is-open)').forEach(function (mask) { mask.setAttribute('inert', ''); });
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var opener = t.closest('[data-sheet-open]');
      if (opener) { openSheet(opener.getAttribute('data-sheet-open'), opener); return; }
      var closer = t.closest('[data-sheet-close]');
      if (closer) {
        var mask = closer.closest('.ink-mask');
        if (mask) closeSheet(mask);
        return;
      }
      if (t.classList && t.classList.contains('ink-mask') && t.classList.contains('is-open')) closeSheet(t);
    });
    document.addEventListener('keydown', function (ev) {
      if (!openStack.length) return;
      var top = openStack[openStack.length - 1], sheet = top && top.querySelector('.ink-sheet');
      if (!top) return;
      if (ev.key === 'Escape') { ev.preventDefault(); closeSheet(top); return; }
      if (ev.key !== 'Tab' || !sheet) return;
      var focusables = getFocusable(sheet);
      if (!focusables.length) { ev.preventDefault(); sheet.focus(); return; }
      var active = document.activeElement, idx = focusables.indexOf(active);
      if (idx < 0) { ev.preventDefault(); (ev.shiftKey ? focusables[focusables.length - 1] : focusables[0]).focus(); }
      else if (!ev.shiftKey && idx === focusables.length - 1) { ev.preventDefault(); focusables[0].focus(); }
      else if (ev.shiftKey && idx === 0) { ev.preventDefault(); focusables[focusables.length - 1].focus(); }
    });
  }

  /* ---------------- Toast ---------------- */
  var toastTimer = null, toastTextTimer = null;
  function toast(message, ms) {
    var el = document.getElementById('inkToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'inkToast';
      el.className = 'ink-toast';
      document.body.appendChild(el);
    }
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-atomic', 'true');
    el.removeAttribute('aria-hidden');
    el.textContent = String(message) + '\u00A0';
    clearTimeout(toastTextTimer);
    toastTextTimer = setTimeout(function () { if (el.textContent === String(message) + '\u00A0') el.textContent = String(message); }, 60);
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-open'); }, ms || 2200);
  }

  /* ---------------- 纸张撕边（12px 周期、6px 齿高、无右端残齿） ---------------- */
  function applyPaperTear(el) {
    var w = el.offsetWidth, h = el.offsetHeight;
    if (w <= 0 || h <= 8) return;
    var count = Math.max(1, Math.min(1000, Math.round(w / 12)));
    var step = w / count;
    var pts = [[0, 0], [w, 0], [w, h - 6]];
    for (var i = count; i > 0; i--) pts.push([(i - 0.5) * step, h], [(i - 1) * step, h - 6]);
    var poly = pts.map(function (p) {
      return (Math.round((p[0] / w) * 100000) / 1000) + '% ' + (Math.round((p[1] / h) * 100000) / 1000) + '%';
    }).join(', ');
    el.style.clipPath = 'polygon(' + poly + ')';
  }
  function initPaper() {
    document.querySelectorAll('.ink-paper--tear').forEach(function (el) {
      applyPaperTear(el);
      if (window.ResizeObserver && !el.__inkPaperRO) {
        el.__inkPaperRO = new ResizeObserver(function () { applyPaperTear(el); });
        el.__inkPaperRO.observe(el);
      }
    });
  }

  /* ---------------- 声明式绑定 ---------------- */
  function initBindings() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var el;
      if ((el = t.closest('[data-theme-toggle]'))) { toggleTheme(); return; }
      if ((el = t.closest('[data-nav-set]'))) { setNav(el.getAttribute('data-nav-set')); return; }
      if ((el = t.closest('[data-accent-set]'))) { setAccent(el.getAttribute('data-accent-set')); return; }
      if ((el = t.closest('[data-income-palette-set], button[data-income-palette]'))) { applyIncome({ palette: el.getAttribute('data-income-palette-set') || el.getAttribute('data-income-palette') }); return; }
      if ((el = t.closest('[data-income-scheme-set]'))) { applyIncome({ scheme: el.getAttribute('data-income-scheme-set') }); return; }
      if ((el = t.closest('[data-income-scheme-toggle]'))) { applyIncome({ incomeIsRed: !incomeIsRed }); return; }
      if ((el = t.closest('[data-income-red]'))) { applyIncome({ incomeIsRed: el.getAttribute('data-income-red') !== 'false' }); return; }
      if ((el = t.closest('[data-font-level-set], [data-scale-level]'))) { setScaleLevel(el.getAttribute('data-font-level-set') || el.getAttribute('data-scale-level')); return; }
      if ((el = t.closest('[data-font-level-step]'))) { setScaleLevel(scaleState.level + (parseInt(el.getAttribute('data-font-level-step'), 10) || 0)); return; }
      if ((el = t.closest('[data-scale-reset]'))) { setScaleLevel(0); return; }
      if ((el = t.closest('.ink-switch')) && !el.hasAttribute('data-switch-manual')) {
        var checked = el.getAttribute('aria-checked') !== 'true';
        el.setAttribute('aria-checked', checked ? 'true' : 'false');
        if (el.hasAttribute('data-ui-comp-switch')) {
          if (checked) root.setAttribute('data-ui-comp', 'off'); else root.removeAttribute('data-ui-comp');
          refreshScale(false);
        }
      }
    });
    document.addEventListener('input', function (ev) {
      var range = ev.target && ev.target.closest ? ev.target.closest('.ink-range[data-scale-range], #inkFontRange') : null;
      if (!range) return;
      var v = Math.round(parseFloat(range.value) * 100) / 100;
      if (!isFinite(v)) return;
      if (v === 1) setScaleLevel(0); else setScaleCustom(v);
    });
    window.addEventListener('resize', function () {
      refreshScale(true);
      scheduleAllDocks();
    });
    document.addEventListener('inkline:navmode', scheduleAllDocks);
    document.addEventListener('inkline:scale', scheduleAllDocks);
    document.addEventListener('inkline:select', scheduleAllDocks);
    document.addEventListener('inkline:accent', function () { scheduleAllDocks(); });
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(function () { scheduleAllDocks(); });
  }

  function init() {
    if (initialized) return window.inkline;
    initialized = true;
    initAccent();
    initTheme();
    initIncome();
    initScale();
    initNav();
    initDocks();
    initSheets();
    initBindings();
    initPaper();
    return window.inkline;
  }

  window.inkline = {
    init: init,
    initDocks: initDocks,
    theme: { get: function () { return root.getAttribute('data-theme'); }, set: setTheme, toggle: toggleTheme, apply: applyTheme },
    nav: { get: function () { return document.body.getAttribute('data-nav') === 'solid' ? 'solid' : 'float'; }, set: setNav, apply: applyNav },
    accent: {
      presets: INK_ACCENT_PRESETS,
      list: function () { return INK_ACCENT_PRESETS.slice(); },
      get: function () { return accentHex; },
      getKey: function () { return accentKeyForHex(accentHex); },
      set: setAccent,
      reset: function () { return setAccent('inklineIndigo'); },
      compute: computeAccentTokens
    },
    income: {
      get: function () { return { palette: incomePalette, incomeIsRed: incomeIsRed, scheme: incomeIsRed ? 'income-red' : 'expense-red' }; },
      set: applyIncome,
      setPalette: function (name) { return applyIncome({ palette: name }); },
      setRedIncome: function (bool) { return applyIncome({ incomeIsRed: !!bool }); },
      setScheme: function (scheme) { return applyIncome({ scheme: scheme }); }
    },
    scale: {
      get: getScale,
      setLevel: function (level) { return setScaleLevel(level, false); },
      setCustom: function (custom) { return setScaleCustom(custom, false); },
      reset: function () { return setScaleLevel(0, false); },
      refresh: function () { return refreshScale(false); }
    },
    selectDock: selectDock,
    dock: {
      refresh: function (dock) {
        if (dock) {
          if (typeof dock === 'string') dock = document.getElementById(dock);
          if (dock) { applyRailTitleAlign(dock); positionDockPill(dock); }
        } else {
          syncAllRailTitleAlign();
          document.querySelectorAll('.ink-dock').forEach(function (d) { positionDockPill(d); });
        }
        scheduleAllDocks();
      },
      position: positionDockPill,
      alignRail: alignRail,
      resetRailAlign: resetRailAlign
    },
    sheet: { open: openSheet, close: closeSheet },
    toast: toast,
    paper: { refresh: function () { document.querySelectorAll('.ink-paper--tear').forEach(applyPaperTear); } }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
