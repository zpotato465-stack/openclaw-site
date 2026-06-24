'use strict';
/*
 * Tiny i18n layer for SnapCal. English + Arabic (with RTL).
 * - UI strings live in DICT and are applied to [data-i18n] / [data-i18n-ph].
 * - Food names are translated via FOOD_AR (keyed by the English name).
 * - t(key, vars) does {var} interpolation for dynamic strings used in JS.
 */
(function () {
  var DICT = {
    en: {
      tagline: "Let's figure out your daily calorie goal. Takes 20 seconds.",
      language: 'Language',
      goal: 'Goal',
      goal_lose: 'Lose weight', goal_maintain: 'Maintain weight', goal_gain: 'Gain weight',
      sex: 'Sex', sex_male: 'Male', sex_female: 'Female',
      age: 'Age', activity: 'Activity',
      act_sed: 'Sedentary', act_light: 'Light (1–3 d/wk)', act_mod: 'Moderate (3–5 d/wk)',
      act_very: 'Very active', act_athlete: 'Athlete',
      units: 'Units', metric: 'Metric', imperial: 'Imperial',
      height_cm: 'Height (cm)', weight_kg: 'Weight (kg)', weight_lb: 'Weight (lb)',
      height_ft: 'Height (ft)', height_in: 'Height (in)',
      calc_goal: 'Calculate my goal →',
      privacy_note: 'Everything stays on your device. Estimates only — not medical advice.',

      of_kcal: 'of {n} kcal',
      kcal_left: '{n} left', kcal_over: '{n} over',
      carbs: 'Carbs', protein: 'Protein', fat: 'Fat',
      snap_btn: '📷 Snap a photo of food',
      scan_btn: '🏷️ Scan a barcode',
      search_btn: '🔎 Search food manually',
      last7: 'Last 7 days',
      today: 'Today',
      log_empty: 'No food logged yet. Snap a photo to start!',

      detect_food: '📷 Detect food',
      cam_hint: 'Tap below to take or choose a photo. The food is detected on your device — your photo never leaves your phone.',
      pick_photo: 'Take / choose photo',
      analyzing: '🔍 Analyzing…',
      loading_detector: '⏳ Loading detector (first time only)…',
      detect_fail: "⚠️ Couldn't run detection. Check your connection (the AI model downloads once), or search manually.",
      tap_to_add: '✅ Tap a result to add it:',
      no_confident: "🤔 Couldn't confidently identify the food. Try a clearer photo or search manually.",
      search_manually: '🔎 Search manually',

      scan_title: '🏷️ Scan barcode',
      scan_hint: 'Point your camera at a product barcode. Looked up in the free Open Food Facts database.',
      start_scan: 'Start camera',
      scanning: '📷 Scanning… hold steady',
      scan_loading: '⏳ Starting camera…',
      scan_lookup: '🔍 Looking up product…',
      scan_not_found: "Product not in the free database. Try a photo or manual search.",
      scan_error: "Couldn't read the barcode — try again or search manually.",
      scan_cam_error: "Couldn't access the camera. Allow camera access, or use a photo instead.",

      add_food: '🔎 Add food',
      search_ph: 'Search e.g. banana, pizza…',
      no_matches: 'No matches.',

      servings: 'Servings',
      add_today: 'Add to today',
      each_kcal: '{serving} · {n} kcal each',

      settings: '⚙️ Settings',
      daily_goal: 'Daily goal',
      maintenance: 'Maintenance (TDEE)',
      recalc: 'Recalculate my goal',
      clear_today: "Clear today's log",
      settings_note: 'SnapCal is a free, offline-first PWA. Data is stored only on this device.',

      goal_set: 'Goal set: {n} kcal/day',
      added: 'Added {name} · {n} kcal',
      today_cleared: 'Today cleared',
      check_hw: 'Please check your height/weight',
    },
    ar: {
      tagline: 'لنحسب هدفك اليومي من السعرات. يستغرق ٢٠ ثانية.',
      language: 'اللغة',
      goal: 'الهدف',
      goal_lose: 'إنقاص الوزن', goal_maintain: 'المحافظة على الوزن', goal_gain: 'زيادة الوزن',
      sex: 'الجنس', sex_male: 'ذكر', sex_female: 'أنثى',
      age: 'العمر', activity: 'النشاط',
      act_sed: 'خامل', act_light: 'خفيف (١–٣ أيام/أسبوع)', act_mod: 'متوسط (٣–٥ أيام/أسبوع)',
      act_very: 'نشيط جدًا', act_athlete: 'رياضي محترف',
      units: 'الوحدات', metric: 'متري', imperial: 'إنجليزي',
      height_cm: 'الطول (سم)', weight_kg: 'الوزن (كغ)', weight_lb: 'الوزن (رطل)',
      height_ft: 'الطول (قدم)', height_in: 'الطول (بوصة)',
      calc_goal: 'احسب هدفي ←',
      privacy_note: 'كل البيانات تبقى على جهازك. تقديرات فقط — وليست نصيحة طبية.',

      of_kcal: 'من {n} سعرة',
      kcal_left: 'متبقٍّ {n}', kcal_over: 'تجاوزت {n}',
      carbs: 'كربوهيدرات', protein: 'بروتين', fat: 'دهون',
      snap_btn: '📷 صوّر طعامك',
      scan_btn: '🏷️ امسح الباركود',
      search_btn: '🔎 ابحث عن الطعام يدويًا',
      last7: 'آخر ٧ أيام',
      today: 'اليوم',
      log_empty: 'لم تُسجّل أي طعام بعد. صوّر وجبتك للبدء!',

      detect_food: '📷 اكتشاف الطعام',
      cam_hint: 'اضغط بالأسفل لالتقاط أو اختيار صورة. يتم التعرّف على الطعام على جهازك — صورتك لا تغادر هاتفك.',
      pick_photo: 'التقط / اختر صورة',
      analyzing: '🔍 جارٍ التحليل…',
      loading_detector: '⏳ جارٍ تحميل أداة الكشف (أول مرة فقط)…',
      detect_fail: '⚠️ تعذّر تشغيل الكشف. تحقق من اتصالك (يُحمّل نموذج الذكاء مرة واحدة)، أو ابحث يدويًا.',
      tap_to_add: '✅ اضغط على نتيجة لإضافتها:',
      no_confident: '🤔 تعذّر التعرّف على الطعام بثقة. جرّب صورة أوضح أو ابحث يدويًا.',
      search_manually: '🔎 ابحث يدويًا',

      scan_title: '🏷️ مسح الباركود',
      scan_hint: 'وجّه الكاميرا نحو باركود المنتج. يُبحث عنه في قاعدة Open Food Facts المجانية.',
      start_scan: 'تشغيل الكاميرا',
      scanning: '📷 جارٍ المسح… ثبّت الكاميرا',
      scan_loading: '⏳ جارٍ تشغيل الكاميرا…',
      scan_lookup: '🔍 جارٍ البحث عن المنتج…',
      scan_not_found: 'المنتج غير موجود في القاعدة المجانية. جرّب صورة أو البحث اليدوي.',
      scan_error: 'تعذّر قراءة الباركود — حاول مجددًا أو ابحث يدويًا.',
      scan_cam_error: 'تعذّر الوصول إلى الكاميرا. اسمح بالوصول، أو استخدم صورة بدلًا من ذلك.',

      add_food: '🔎 إضافة طعام',
      search_ph: 'ابحث مثل: موز، بيتزا…',
      no_matches: 'لا توجد نتائج.',

      servings: 'الحصص',
      add_today: 'أضف إلى اليوم',
      each_kcal: '{serving} · {n} سعرة لكل حصة',

      settings: '⚙️ الإعدادات',
      daily_goal: 'الهدف اليومي',
      maintenance: 'سعرات المحافظة (TDEE)',
      recalc: 'إعادة حساب هدفي',
      clear_today: 'مسح سجل اليوم',
      settings_note: 'سناب كال تطبيق مجاني يعمل دون إنترنت. تُخزَّن البيانات على هذا الجهاز فقط.',

      goal_set: 'تم تحديد الهدف: {n} سعرة/يوم',
      added: 'أُضيف {name} · {n} سعرة',
      today_cleared: 'تم مسح اليوم',
      check_hw: 'يرجى التحقق من الطول/الوزن',
    },
  };

  var FOOD_AR = {
    'Apple': 'تفاحة', 'Banana': 'موزة', 'Orange': 'برتقالة', 'Strawberries': 'فراولة',
    'Grapes': 'عنب', 'Pineapple': 'أناناس', 'Watermelon': 'بطيخ', 'Lemon': 'ليمون',
    'Pomegranate': 'رمان', 'Fig': 'تين',
    'Pizza (slice)': 'بيتزا (شريحة)', 'Cheeseburger': 'تشيز برجر', 'Hot dog': 'هوت دوغ',
    'French fries': 'بطاطس مقلية', 'Fried chicken': 'دجاج مقلي', 'Taco': 'تاكو',
    'Burrito': 'بوريتو', 'Sushi': 'سوشي', 'Sandwich': 'ساندويتش', 'Bagel': 'بيغل',
    'Pretzel': 'بريتزل', 'Donut': 'دونات', 'Croissant': 'كرواسون', 'Waffle': 'وافل',
    'Pancakes': 'فطائر بان كيك',
    'Rice (cooked)': 'أرز (مطبوخ)', 'Pasta (cooked)': 'معكرونة (مطبوخة)', 'Bread (slice)': 'خبز (شريحة)',
    'Mashed potatoes': 'بطاطس مهروسة', 'Baked potato': 'بطاطس مشوية', 'Corn': 'ذرة',
    'Broccoli': 'بروكلي', 'Carrot': 'جزر', 'Cucumber': 'خيار', 'Salad (mixed)': 'سلطة مشكّلة',
    'Bell pepper': 'فلفل حلو', 'Mushroom': 'فطر', 'Tomato': 'طماطم',
    'Egg': 'بيضة', 'Scrambled eggs': 'بيض مخفوق', 'Chicken breast': 'صدر دجاج', 'Steak': 'ستيك',
    'Salmon': 'سلمون', 'Shrimp': 'روبيان', 'Bacon': 'لحم مقدد', 'Tofu': 'توفو',
    'Milk': 'حليب', 'Cheese': 'جبن', 'Yogurt': 'زبادي', 'Ice cream': 'آيس كريم', 'Butter': 'زبدة',
    'Chocolate bar': 'لوح شوكولاتة', 'Cookie': 'بسكويت', 'Cake (slice)': 'كعكة (شريحة)',
    'Candy': 'حلوى', 'Potato chips': 'رقائق بطاطس', 'Popcorn': 'فشار', 'Guacamole': 'غواكامولي',
    'Avocado': 'أفوكادو',
    'Coffee (black)': 'قهوة سوداء', 'Latte': 'لاتيه', 'Soda': 'مشروب غازي',
    'Orange juice': 'عصير برتقال', 'Beer': 'جعة', 'Wine (red)': 'نبيذ أحمر', 'Smoothie': 'سموذي',
    'Soup': 'حساء', 'Ramen': 'رامن', 'Oatmeal': 'شوفان', 'Cereal': 'حبوب الإفطار',
    'Peanut butter': 'زبدة الفول السوداني', 'Almonds': 'لوز',
  };

  var LANG_KEY = 'snapcal_lang_v1';

  var I18N = {
    lang: 'en',
    t: function (key, vars) {
      var table = DICT[this.lang] || DICT.en;
      var s = table[key] != null ? table[key] : (DICT.en[key] != null ? DICT.en[key] : key);
      if (vars) {
        s = s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : '{' + k + '}'; });
      }
      return s;
    },
    foodName: function (food) {
      if (this.lang === 'ar' && FOOD_AR[food.name]) return FOOD_AR[food.name];
      return food.name;
    },
    locale: function () { return this.lang === 'ar' ? 'ar' : undefined; },
    apply: function () {
      var self = this;
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        el.textContent = self.t(el.getAttribute('data-i18n'));
      });
      document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
        el.setAttribute('placeholder', self.t(el.getAttribute('data-i18n-ph')));
      });
      document.documentElement.lang = this.lang;
      document.documentElement.dir = this.lang === 'ar' ? 'rtl' : 'ltr';
      // reflect active state on any language segmented controls
      document.querySelectorAll('.lang-btn').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-lang') === self.lang);
      });
    },
    set: function (lang) {
      this.lang = (lang === 'ar') ? 'ar' : 'en';
      try { localStorage.setItem(LANG_KEY, this.lang); } catch (_) {}
      this.apply();
      if (typeof window.onLangChange === 'function') window.onLangChange();
    },
    init: function () {
      var saved;
      try { saved = localStorage.getItem(LANG_KEY); } catch (_) {}
      if (!saved) {
        var nav = (navigator.language || '').toLowerCase();
        saved = nav.indexOf('ar') === 0 ? 'ar' : 'en';
      }
      this.lang = saved === 'ar' ? 'ar' : 'en';
    },
  };

  window.I18N = I18N;
})();
