'use strict';
/*
 * SnapCal — free, offline-first photo calorie tracker (PWA).
 *
 * - Daily goal from Mifflin-St Jeor BMR × activity, adjusted for goal.
 * - Food log persisted in localStorage, reset each day.
 * - Photo detection runs ON-DEVICE via TensorFlow.js MobileNet (ImageNet
 *   classes include many foods). Loaded lazily on first camera use so the
 *   app opens instantly. No API keys, no server, the photo never leaves
 *   the device.
 */
(function () {
  // ---------- storage ----------
  var PROFILE_KEY = 'snapcal_profile_v1';
  var LOG_KEY = 'snapcal_log_v1';

  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }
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
    // Mifflin-St Jeor
    var bmr = 10 * p.kg + 6.25 * p.cm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
    var tdee = bmr * p.activity;
    var goal = tdee;
    if (p.goal === 'lose') goal = tdee - 500;
    else if (p.goal === 'gain') goal = tdee + 500;
    goal = Math.max(1200, Math.round(goal / 10) * 10); // floor + round to 10
    return { tdee: Math.round(tdee), goal: goal };
  }

  // ---------- DOM helpers ----------
  function $(id) { return document.getElementById(id); }
  function show(el) { el.classList.remove('hidden'); }
  function hide(el) { el.classList.add('hidden'); }

  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; show(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { hide(t); }, 1800);
  }

  // ============================================================
  // ONBOARDING
  // ============================================================
  var units = 'metric';
  function wireOnboarding() {
    var segBtns = document.querySelectorAll('.seg-btn');
    segBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        segBtns.forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        units = b.dataset.units;
        var imperial = units === 'imperial';
        $('lbl-height').classList.toggle('hidden', imperial);
        $('imp-height').classList.toggle('hidden', !imperial);
        $('lbl-weight').firstChild.textContent = imperial ? 'Weight (lb)' : 'Weight (kg)';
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
      if (cm < 90 || cm > 250 || kg < 30 || kg > 400) {
        toast('Please check your height/weight'); return;
      }
      var p = {
        goal: $('ob-goal').value, sex: $('ob-sex').value, age: age,
        activity: parseFloat($('ob-activity').value), cm: Math.round(cm), kg: Math.round(kg),
      };
      var r = computeGoal(p);
      p.tdee = r.tdee; p.dailyGoal = r.goal;
      save(PROFILE_KEY, p);
      hide($('onboard'));
      startApp(p);
      toast('Goal set: ' + r.goal + ' kcal/day');
    });
  }

  // ============================================================
  // MAIN APP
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

  function renderRing() {
    var eaten = Math.round(totalKcal());
    var goal = profile.dailyGoal;
    var left = goal - eaten;
    $('kcal-eaten').textContent = eaten;
    $('kcal-goal').textContent = goal;
    $('kcal-left').textContent = (left >= 0 ? left + ' left' : (-left) + ' over');

    var C = 2 * Math.PI * 52; // circumference
    var pct = Math.min(1, eaten / goal);
    var fg = $('ring-fg');
    fg.style.strokeDasharray = C;
    fg.style.strokeDashoffset = C * (1 - pct);
    fg.style.stroke = left < 0 ? 'var(--danger)' : (pct > 0.85 ? 'var(--warn)' : 'var(--accent)');
  }

  function renderMacros() {
    // Simple split of the GOAL into macro targets (40C/30P/30F), shown as remaining.
    var goal = profile.dailyGoal;
    var eaten = totalKcal();
    var data = [
      { label: 'Carbs', kcal: goal * 0.40, perG: 4 },
      { label: 'Protein', kcal: goal * 0.30, perG: 4 },
      { label: 'Fat', kcal: goal * 0.30, perG: 9 },
    ];
    // We only track total kcal, so estimate each macro proportionally to intake.
    var ratio = goal ? Math.min(1, eaten / goal) : 0;
    $('macros').innerHTML = data.map(function (m) {
      var targetG = Math.round(m.kcal / m.perG);
      var eatenG = Math.round(targetG * ratio);
      return '<div class="macro"><b>' + eatenG + '/' + targetG + 'g</b><span>' + m.label + '</span></div>';
    }).join('');
  }

  function renderLog() {
    var ul = $('log');
    ul.innerHTML = '';
    if (!logState.items.length) { show($('log-empty')); } else { hide($('log-empty')); }
    logState.items.forEach(function (it, i) {
      var li = document.createElement('li');
      li.innerHTML =
        '<span class="li-emoji">' + emojiFor(it.name) + '</span>' +
        '<div class="li-main"><div class="li-name">' + esc(it.name) + '</div>' +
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

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderAll() { renderRing(); renderMacros(); renderLog(); }

  function addFood(food, qty) {
    qty = qty || 1;
    logState.items.push({
      name: food.name, serving: food.serving, kcal: food.kcal * qty, qty: qty,
    });
    save(LOG_KEY, logState);
    renderAll();
    toast('Added ' + food.name + ' · ' + Math.round(food.kcal * qty) + ' kcal');
  }

  function startApp(p) {
    profile = p;
    logState = getLog();
    show($('app'));
    var d = new Date();
    $('today-date').textContent = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    renderAll();
  }

  // ============================================================
  // QUANTITY PICKER
  // ============================================================
  var pendingFood = null;
  function openQty(food) {
    pendingFood = food;
    $('qty-title').textContent = food.name;
    $('qty-serving').textContent = food.serving + ' · ' + food.kcal + ' kcal each';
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
      var q = parseFloat($('qty-val').value) || 1;
      addFood(pendingFood, q);
      hide($('qty-sheet'));
      hide($('search-sheet'));
      hide($('cam-sheet'));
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
          f.tags.some(function (t) { return t.indexOf(q) !== -1; });
      });
    }
    var ul = $('search-results');
    ul.innerHTML = list.slice(0, 40).map(function (f) {
      return '<li data-name="' + esc(f.name) + '">' +
        '<span class="sr-emoji">' + emojiFor(f.name) + '</span>' +
        '<div class="sr-main"><div class="sr-name">' + esc(f.name) + '</div>' +
        '<div class="sr-sub">' + esc(f.serving) + '</div></div>' +
        '<span class="sr-kcal">' + f.kcal + '</span></li>';
    }).join('') || '<li class="muted" style="cursor:default">No matches.</li>';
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
  var mobilenetModel = null;
  var modelLoading = null;

  // Load TF.js + MobileNet from CDN on first use.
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

  // Map a MobileNet ImageNet label to a food in our DB.
  function matchFood(label) {
    var parts = label.toLowerCase().split(/,\s*/); // labels are comma-separated synonyms
    for (var p = 0; p < parts.length; p++) {
      var term = parts[p].trim();
      for (var i = 0; i < window.FOODS.length; i++) {
        var f = window.FOODS[i];
        for (var t = 0; t < f.tags.length; t++) {
          if (term.indexOf(f.tags[t]) !== -1 || f.tags[t].indexOf(term) !== -1) return f;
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
    var url = URL.createObjectURL(file);
    var img = $('preview-img');
    img.src = url; img.hidden = false;
    $('cam-hint').hidden = true;
    $('detect-results').innerHTML = '';
    var status = $('detect-status');
    status.hidden = false;
    status.textContent = mobilenetModel ? '🔍 Analyzing…' : '⏳ Loading detector (first time only)…';

    try {
      await imgLoaded(img);
      var model = await ensureModel();
      status.textContent = '🔍 Analyzing…';
      var preds = await model.classify(img, 5);
      renderDetections(preds);
    } catch (err) {
      status.textContent = '⚠️ Couldn\'t run detection. Check your connection (the AI model downloads once), or search manually.';
    }
    // allow re-picking same file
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
        '<div class="di-main"><div class="di-name">' + esc(food.name) + '</div>' +
        '<div class="di-conf">' + conf + '% match · ' + esc(food.serving) + '</div></div>' +
        '<span class="di-kcal">' + food.kcal + '</span>';
      item.addEventListener('click', function () { openQty(food); });
      box.appendChild(item);
    });
    if (shown) {
      status.textContent = '✅ Tap a result to add it:';
    } else {
      status.textContent = '🤔 Couldn\'t confidently identify the food. Try a clearer photo or search manually.';
      var b = document.createElement('button');
      b.className = 'btn alt block'; b.textContent = '🔎 Search manually';
      b.addEventListener('click', function () {
        hide($('cam-sheet'));
        $('search-btn').click();
      });
      box.appendChild(b);
    }
  }

  // ============================================================
  // SETTINGS
  // ============================================================
  function wireSettings() {
    $('open-settings').addEventListener('click', function () {
      $('set-goal').textContent = profile.dailyGoal + ' kcal';
      $('set-tdee').textContent = (profile.tdee || '—') + ' kcal';
      show($('settings-sheet'));
    });
    $('settings-close').addEventListener('click', function () { hide($('settings-sheet')); });
    $('set-recalc').addEventListener('click', function () {
      hide($('settings-sheet'));
      hide($('app'));
      // prefill onboarding with existing values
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
      toast('Today cleared');
    });
  }

  // close sheets by tapping backdrop
  function wireBackdrops() {
    document.querySelectorAll('.sheet-backdrop').forEach(function (bd) {
      bd.addEventListener('click', function (e) { if (e.target === bd) hide(bd); });
    });
  }

  // ============================================================
  // BOOT
  // ============================================================
  function boot() {
    wireOnboarding();
    wireSearch();
    wireCamera();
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
