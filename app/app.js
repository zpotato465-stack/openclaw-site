'use strict';
/*
 * SnapCal — free, offline-first photo calorie tracker (PWA).
 *
 * - Daily goal from Mifflin-St Jeor BMR x activity, adjusted for goal.
 * - Food log persisted in localStorage, reset each day; 7-day history kept.
 * - Photo detection on-device via TensorFlow.js MobileNet (no API key).
 * - Barcode scanning via ZXing + the free Open Food Facts database.
 * - English + Arabic (RTL) via i18n.js.
 */
(function () {
  var t = function (k, v) { return window.I18N.t(k, v); };

  // ---------- storage ----------
  var PROFILE_KEY = 'snapcal_profile_v1';
  var LOG_KEY = 'snapcal_log_v1';
  var HIST_KEY = 'snapcal_history_v1';

  function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; } }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {} }
  function todayStr() { return new Date().toISOString().slice(0, 10); }

  // ---------- emoji for foods ----------
  function emojiFor(name) {
    var n = name.toLowerCase();
    var map = {
      apple: '🍎', banana: '🍌', orange: '🍊', strawberr: '🍓', grape: '🍇',
      pineapple: '🍍', watermelon: '🍉', lemon: '🍋', pomegranate: '🍎', fig: '🟣',
      pizza: '🍕', burger: '🍔', cheeseburger: '🍔', 'hot dog': '🌭', fries: '🍟',
      chicken: '🍗', taco: '🌮', burrito: '🌯', sushi: '🍣', sandwich: '🥪',
      bagel: '🥯', pretzel: '🥨', donut: '🍩', croissant: '🥐', waffle: '🧇',
      pancake: '🥞', rice: '🍚', pasta: '🍝', bread: '🍞', potato: '🥔',
      corn: '🌽', broccoli: '🥦', carrot: '🥕', cucumber: '🥒', salad: '🥗',
      pepper: '🫑', mushroom: '🍄', tomato: '🍅', egg: '🥚', steak: '🥩',
      salmon: '🐟', fish: '🐟', shrimp: '🦐', bacon: '🥓', tofu: '🧊',
      milk: '🥛', cheese: '🧀', yogurt: '🥛', 'ice cream': '🍨', butter: '🧈',
      chocolate: '🍫', cookie: '🍪', cake: '🍰', candy: '🍬', chip: '🥔',
      popcorn: '🍿', guacamole: '🥑', avocado: '🥑', coffee: '☕', latte: '☕',
      soda: '🥤', juice: '🧃', beer: '🍺', wine: '🍷', smoothie: '🥤',
      soup: '🍲', ramen: '🍜', oatmeal: '🥣', cereal: '🥣', peanut: '🥜', almond: '🥜',
    };
    for (var k in map) { if (n.indexOf(k) !== -1) return map[k]; }
    return '🍽️';
  }

  // ---------- calorie math ----------
  function computeGoal(p) {
    var bmr = 10 * p.kg + 6.25 * p.cm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
    var tdee = bmr * p.activity;
    var goal = tdee;
    if (p.goal === 'lose') goal = tdee - 500;
    else if (p.goal === 'gain') goal = tdee + 500;
    goal = Math.max(1200, Math.round(goal / 10) * 10);
    return { tdee: Math.round(tdee), goal: goal };
  }

  // ---------- DOM helpers ----------
  function $(id) { return document.getElementById(id); }
  function show(el) { el.classList.remove('hidden'); }
  function hide(el) { el.classList.add('hidden'); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var toastTimer;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg; show(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { hide(el); }, 1800);
  }

  // localized display name for a food (falls back to English)
  function displayName(food) { return window.I18N.foodName(food); }

  // ============================================================
  // ONBOARDING
  // ============================================================
  var units = 'metric';
  function wireOnboarding() {
    var segBtns = $('units-seg').querySelectorAll('.seg-btn');
    segBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        segBtns.forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        units = b.dataset.units;
        var imperial = units === 'imperial';
        $('lbl-height').classList.toggle('hidden', imperial);
        $('imp-height').classList.toggle('hidden', !imperial);
        $('lbl-weight').setAttribute('data-i18n', imperial ? 'weight_lb' : 'weight_kg');
        $('lbl-weight').firstChild.textContent = t(imperial ? 'weight_lb' : 'weight_kg');
        $('ob-weight').value = imperial ? 154 : 70;
      });
    });

    $('ob-save').addEventListener('click', function () {
      var age = parseInt($('ob-age').value, 10) || 25;
      var cm, kg;
      if (units === 'imperial') {
        var ft = parseFloat($('ob-ft').value) || 0;
        var inch = parseFloat($('ob-in').value) || 0;
        cm = (ft * 12 + inch) * 2.54;
        kg = (parseFloat($('ob-weight').value) || 0) * 0.45359237;
      } else {
        cm = parseFloat($('ob-height').value) || 0;
        kg = parseFloat($('ob-weight').value) || 0;
      }
      if (cm < 90 || cm > 250 || kg < 30 || kg > 400) { toast(t('check_hw')); return; }
      var p = {
        goal: $('ob-goal').value, sex: $('ob-sex').value, age: age,
        activity: parseFloat($('ob-activity').value), cm: Math.round(cm), kg: Math.round(kg),
      };
      var r = computeGoal(p);
      p.tdee = r.tdee; p.dailyGoal = r.goal;
      save(PROFILE_KEY, p);
      hide($('onboard'));
      startApp(p);
      toast(t('goal_set', { n: r.goal }));
    });
  }

  // ============================================================
  // MAIN APP STATE
  // ============================================================
  var profile, logState;

  function getLog() {
    var l = load(LOG_KEY);
    if (!l || l.date !== todayStr()) { l = { date: todayStr(), items: [] }; save(LOG_KEY, l); }
    return l;
  }
  function totalKcal() {
    return logState.items.reduce(function (s, it) { return s + it.kcal; }, 0);
  }

  // keep a rolling per-day history for the 7-day chart
  function recordHistory() {
    var h = load(HIST_KEY) || {};
    h[todayStr()] = Math.round(totalKcal());
    // prune to last ~30 days
    var keys = Object.keys(h).sort();
    while (keys.length > 30) { delete h[keys.shift()]; }
    save(HIST_KEY, h);
  }

  function renderRing() {
    var eaten = Math.round(totalKcal());
    var goal = profile.dailyGoal;
    var left = goal - eaten;
    $('kcal-eaten').textContent = eaten;
    $('kcal-of').textContent = t('of_kcal', { n: goal });
    $('kcal-left').textContent = left >= 0 ? t('kcal_left', { n: left }) : t('kcal_over', { n: -left });

    var C = 2 * Math.PI * 52;
    var pct = Math.min(1, eaten / goal);
    var fg = $('ring-fg');
    fg.style.strokeDasharray = C;
    fg.style.strokeDashoffset = C * (1 - pct);
    fg.style.stroke = left < 0 ? 'var(--danger)' : (pct > 0.85 ? 'var(--warn)' : 'var(--accent)');
  }

  function renderMacros() {
    var goal = profile.dailyGoal;
    var eaten = totalKcal();
    var data = [
      { key: 'carbs', kcal: goal * 0.40, perG: 4 },
      { key: 'protein', kcal: goal * 0.30, perG: 4 },
      { key: 'fat', kcal: goal * 0.30, perG: 9 },
    ];
    var ratio = goal ? Math.min(1, eaten / goal) : 0;
    $('macros').innerHTML = data.map(function (m) {
      var targetG = Math.round(m.kcal / m.perG);
      var eatenG = Math.round(targetG * ratio);
      return '<div class="macro"><b>' + eatenG + '/' + targetG + 'g</b><span>' + t(m.key) + '</span></div>';
    }).join('');
  }

  function renderHistory() {
    var h = load(HIST_KEY) || {};
    var goal = profile.dailyGoal;
    var box = $('hist-bars');
    box.innerHTML = '';
    var locale = window.I18N.locale();
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var key = d.toISOString().slice(0, 10);
      var val = key === todayStr() ? Math.round(totalKcal()) : (h[key] || 0);
      var pct = goal ? Math.min(1, val / goal) : 0;
      var over = val > goal;
      var bar = document.createElement('div');
      bar.className = 'hist-col';
      var dayLabel = d.toLocaleDateString(locale, { weekday: 'short' }).slice(0, 2);
      bar.innerHTML =
        '<div class="hist-bar-track">' +
        '<div class="hist-bar-fill' + (over ? ' over' : '') + (key === todayStr() ? ' today' : '') +
        '" style="height:' + Math.round(pct * 100) + '%"></div></div>' +
        '<div class="hist-val">' + (val || '') + '</div>' +
        '<div class="hist-day">' + esc(dayLabel) + '</div>';
      box.appendChild(bar);
    }
  }

  function renderLog() {
    var ul = $('log');
    ul.innerHTML = '';
    if (!logState.items.length) { show($('log-empty')); } else { hide($('log-empty')); }
    logState.items.forEach(function (it, i) {
      var name = it.foodKey ? displayNameFromKey(it) : it.name;
      var li = document.createElement('li');
      li.innerHTML =
        '<span class="li-emoji">' + emojiFor(it.name) + '</span>' +
        '<div class="li-main"><div class="li-name">' + esc(name) + '</div>' +
        '<div class="li-sub">' + (it.qty !== 1 ? it.qty + '× ' : '') + esc(it.serving || '') + '</div></div>' +
        '<span class="li-kcal">' + Math.round(it.kcal) + '</span>' +
        '<button class="li-del" data-i="' + i + '" aria-label="Delete">🗑️</button>';
      ul.appendChild(li);
    });
    ul.querySelectorAll('.li-del').forEach(function (b) {
      b.addEventListener('click', function () {
        logState.items.splice(parseInt(b.dataset.i, 10), 1);
        save(LOG_KEY, logState);
        renderAll();
      });
    });
  }

  // logged items store the English name; re-localize known DB foods on render
  function displayNameFromKey(it) {
    var f = window.FOODS.find(function (x) { return x.name === it.name; });
    return f ? displayName(f) : it.name;
  }

  function renderAll() {
    recordHistory();
    renderRing(); renderMacros(); renderHistory(); renderLog();
  }

  function addFood(food, qty) {
    qty = qty || 1;
    var kcal = food.kcal * qty;
    logState.items.push({ name: food.name, serving: food.serving, kcal: kcal, qty: qty, foodKey: 1 });
    save(LOG_KEY, logState);
    renderAll();
    toast(t('added', { name: displayName(food), n: Math.round(kcal) }));
  }

  function startApp(p) {
    profile = p;
    logState = getLog();
    show($('app'));
    var d = new Date();
    $('today-date').textContent = d.toLocaleDateString(window.I18N.locale(), { month: 'short', day: 'numeric' });
    renderAll();
  }

  // ============================================================
  // QUANTITY PICKER
  // ============================================================
  var pendingFood = null;
  function openQty(food) {
    pendingFood = food;
    $('qty-title').textContent = displayName(food);
    $('qty-serving').textContent = t('each_kcal', { serving: food.serving, n: food.kcal });
    $('qty-val').value = 1;
    updateQtyKcal();
    show($('qty-sheet'));
  }
  function updateQtyKcal() {
    var q = parseFloat($('qty-val').value) || 0;
    $('qty-kcal').textContent = Math.round((pendingFood ? pendingFood.kcal : 0) * q);
  }
  function wireQty() {
    $('qty-minus').addEventListener('click', function () {
      $('qty-val').value = Math.max(0.5, (parseFloat($('qty-val').value) || 1) - 0.5); updateQtyKcal();
    });
    $('qty-plus').addEventListener('click', function () {
      $('qty-val').value = (parseFloat($('qty-val').value) || 0) + 0.5; updateQtyKcal();
    });
    $('qty-val').addEventListener('input', updateQtyKcal);
    $('qty-add').addEventListener('click', function () {
      addFood(pendingFood, parseFloat($('qty-val').value) || 1);
      hide($('qty-sheet')); hide($('search-sheet')); hide($('cam-sheet')); hide($('scan-sheet'));
      stopScan();
    });
    $('qty-close').addEventListener('click', function () { hide($('qty-sheet')); });
  }

  // ============================================================
  // SEARCH
  // ============================================================
  function wireSearch() {
    $('search-btn').addEventListener('click', function () {
      $('search-input').value = '';
      renderSearch('');
      show($('search-sheet'));
      setTimeout(function () { $('search-input').focus(); }, 100);
    });
    $('search-close').addEventListener('click', function () { hide($('search-sheet')); });
    $('search-input').addEventListener('input', function () { renderSearch(this.value); });
  }
  function renderSearch(q) {
    q = q.trim().toLowerCase();
    var list = window.FOODS;
    if (q) {
      list = list.filter(function (f) {
        return f.name.toLowerCase().indexOf(q) !== -1 ||
          displayName(f).indexOf(q) !== -1 ||
          f.tags.some(function (t2) { return t2.indexOf(q) !== -1; });
      });
    }
    var ul = $('search-results');
    ul.innerHTML = list.slice(0, 40).map(function (f) {
      return '<li data-name="' + esc(f.name) + '">' +
        '<span class="sr-emoji">' + emojiFor(f.name) + '</span>' +
        '<div class="sr-main"><div class="sr-name">' + esc(displayName(f)) + '</div>' +
        '<div class="sr-sub">' + esc(f.serving) + '</div></div>' +
        '<span class="sr-kcal">' + f.kcal + '</span></li>';
    }).join('') || '<li class="muted" style="cursor:default">' + t('no_matches') + '</li>';
    ul.querySelectorAll('li[data-name]').forEach(function (li) {
      li.addEventListener('click', function () {
        var food = window.FOODS.find(function (f) { return f.name === li.dataset.name; });
        if (food) openQty(food);
      });
    });
  }

  // ============================================================
  // PHOTO DETECTION (on-device, TensorFlow.js MobileNet)
  // ============================================================
  var mobilenetModel = null, modelLoading = null;
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = function () { rej(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }
  function ensureModel() {
    if (mobilenetModel) return Promise.resolve(mobilenetModel);
    if (modelLoading) return modelLoading;
    modelLoading = (async function () {
      await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js');
      await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js');
      mobilenetModel = await window.mobilenet.load({ version: 2, alpha: 1.0 });
      return mobilenetModel;
    })();
    return modelLoading;
  }
  function matchFood(label) {
    var parts = label.toLowerCase().split(/,\s*/);
    for (var p = 0; p < parts.length; p++) {
      var term = parts[p].trim();
      for (var i = 0; i < window.FOODS.length; i++) {
        var f = window.FOODS[i];
        for (var ti = 0; ti < f.tags.length; ti++) {
          if (term.indexOf(f.tags[ti]) !== -1 || f.tags[ti].indexOf(term) !== -1) return f;
        }
      }
    }
    return null;
  }
  function wireCamera() {
    $('snap-btn').addEventListener('click', function () {
      $('detect-results').innerHTML = '';
      hide($('detect-status'));
      $('preview-img').hidden = true;
      $('cam-hint').hidden = false;
      show($('cam-sheet'));
    });
    $('cam-close').addEventListener('click', function () { hide($('cam-sheet')); });
    $('pick-photo').addEventListener('click', function () { $('cam-input').click(); });
    $('cam-input').addEventListener('change', handlePhoto);
  }
  async function handlePhoto(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var img = $('preview-img');
    img.src = URL.createObjectURL(file); img.hidden = false;
    $('cam-hint').hidden = true;
    $('detect-results').innerHTML = '';
    var status = $('detect-status'); status.hidden = false;
    status.textContent = mobilenetModel ? t('analyzing') : t('loading_detector');
    try {
      await imgLoaded(img);
      var model = await ensureModel();
      status.textContent = t('analyzing');
      var preds = await model.classify(img, 5);
      renderDetections(preds);
    } catch (err) {
      status.textContent = t('detect_fail');
    }
    e.target.value = '';
  }
  function imgLoaded(img) {
    return new Promise(function (res) {
      if (img.complete && img.naturalWidth) return res();
      img.onload = res;
    });
  }
  function renderDetections(preds) {
    var status = $('detect-status');
    var box = $('detect-results');
    box.innerHTML = '';
    var shown = 0, seen = {};
    preds.forEach(function (pr) {
      var food = matchFood(pr.className);
      if (!food || seen[food.name]) return;
      seen[food.name] = true; shown++;
      var conf = Math.round(pr.probability * 100);
      var item = document.createElement('div');
      item.className = 'detect-item';
      item.innerHTML =
        '<span class="di-emoji">' + emojiFor(food.name) + '</span>' +
        '<div class="di-main"><div class="di-name">' + esc(displayName(food)) + '</div>' +
        '<div class="di-conf">' + conf + '% · ' + esc(food.serving) + '</div></div>' +
        '<span class="di-kcal">' + food.kcal + '</span>';
      item.addEventListener('click', function () { openQty(food); });
      box.appendChild(item);
    });
    if (shown) {
      status.textContent = t('tap_to_add');
    } else {
      status.textContent = t('no_confident');
      var b = document.createElement('button');
      b.className = 'btn alt block'; b.textContent = t('search_manually');
      b.addEventListener('click', function () { hide($('cam-sheet')); $('search-btn').click(); });
      box.appendChild(b);
    }
  }

  // ============================================================
  // BARCODE SCANNING (ZXing + Open Food Facts)
  // ============================================================
  var zxingReader = null, zxingLoading = null, scanActive = false;
  function ensureZxing() {
    if (window.ZXing && zxingReader) return Promise.resolve(zxingReader);
    if (zxingLoading) return zxingLoading;
    zxingLoading = (async function () {
      if (!window.ZXing) {
        await loadScript('https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js');
      }
      zxingReader = new window.ZXing.BrowserMultiFormatReader();
      return zxingReader;
    })();
    return zxingLoading;
  }
  function wireScan() {
    $('scan-btn').addEventListener('click', function () {
      $('scan-status').hidden = true;
      show($('scan-sheet'));
    });
    $('scan-close').addEventListener('click', function () { stopScan(); hide($('scan-sheet')); });
    $('scan-start').addEventListener('click', startScan);
  }
  async function startScan() {
    var status = $('scan-status');
    status.hidden = false; status.textContent = t('scan_loading');
    try {
      var reader = await ensureZxing();
      scanActive = true;
      await reader.decodeFromVideoDevice(null, $('scan-video'), function (result, err) {
        if (result && scanActive) {
          scanActive = false;
          stopScan();
          lookupBarcode(result.getText());
        }
      });
      if (scanActive) status.textContent = t('scanning');
    } catch (err) {
      status.textContent = t('scan_cam_error');
    }
  }
  function stopScan() {
    scanActive = false;
    if (zxingReader) { try { zxingReader.reset(); } catch (_) {} }
  }
  async function lookupBarcode(code) {
    var status = $('scan-status');
    status.hidden = false; status.textContent = t('scan_lookup');
    try {
      var res = await fetch('https://world.openfoodfacts.org/api/v2/product/' +
        encodeURIComponent(code) + '.json?fields=product_name,product_name_ar,nutriments,serving_size');
      var data = await res.json();
      if (!data || data.status !== 1 || !data.product) { status.textContent = t('scan_not_found'); return; }
      var pr = data.product;
      var nut = pr.nutriments || {};
      var kcal, serving;
      if (nut['energy-kcal_serving']) {
        kcal = Math.round(nut['energy-kcal_serving']);
        serving = pr.serving_size || '1 serving';
      } else if (nut['energy-kcal_100g']) {
        kcal = Math.round(nut['energy-kcal_100g']);
        serving = '100 g';
      } else { status.textContent = t('scan_not_found'); return; }
      var name = (window.I18N.lang === 'ar' && pr.product_name_ar) ||
        pr.product_name || ('#' + code);
      hide($('scan-sheet'));
      openQty({ name: name, kcal: kcal, serving: serving, tags: [] });
    } catch (err) {
      status.textContent = t('scan_error');
    }
  }

  // ============================================================
  // SETTINGS + LANGUAGE
  // ============================================================
  function wireSettings() {
    $('open-settings').addEventListener('click', function () {
      $('set-goal').textContent = profile.dailyGoal + ' kcal';
      $('set-tdee').textContent = (profile.tdee || '—') + ' kcal';
      show($('settings-sheet'));
    });
    $('settings-close').addEventListener('click', function () { hide($('settings-sheet')); });
    $('set-recalc').addEventListener('click', function () {
      hide($('settings-sheet')); hide($('app'));
      $('ob-goal').value = profile.goal;
      $('ob-sex').value = profile.sex;
      $('ob-age').value = profile.age;
      $('ob-activity').value = profile.activity;
      $('ob-height').value = profile.cm;
      $('ob-weight').value = profile.kg;
      show($('onboard'));
    });
    $('set-clear').addEventListener('click', function () {
      logState = { date: todayStr(), items: [] };
      save(LOG_KEY, logState);
      renderAll();
      hide($('settings-sheet'));
      toast(t('today_cleared'));
    });
  }

  function wireLanguage() {
    document.querySelectorAll('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () { window.I18N.set(b.dataset.lang); });
    });
    // re-render dynamic content when language changes
    window.onLangChange = function () {
      if (profile && logState) {
        var d = new Date();
        $('today-date').textContent = d.toLocaleDateString(window.I18N.locale(), { month: 'short', day: 'numeric' });
        renderAll();
      }
    };
  }

  function wireBackdrops() {
    document.querySelectorAll('.sheet-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function (e) {
        if (e.target === bd) { hide(bd); if (bd.id === 'scan-sheet') stopScan(); }
      });
    });
  }

  // ============================================================
  // BOOT
  // ============================================================
  function boot() {
    window.I18N.init();
    window.I18N.apply();
    wireLanguage();
    wireOnboarding();
    wireSearch();
    wireCamera();
    wireScan();
    wireQty();
    wireSettings();
    wireBackdrops();

    var p = load(PROFILE_KEY);
    if (p && p.dailyGoal) { startApp(p); } else { show($('onboard')); }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
