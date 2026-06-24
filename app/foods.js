'use strict';
/*
 * Built-in food database. Calories are kcal per the listed serving.
 * Kept intentionally compact but covering common foods so the app is
 * useful offline with zero network calls.
 *
 * Each entry: { name, kcal, serving, tags }
 *  - kcal:    calories for ONE serving
 *  - serving: human description of one serving
 *  - tags:    lowercase keywords used to match photo-detection labels
 */
window.FOODS = [
  { name: 'Apple', kcal: 95, serving: '1 medium (182g)', tags: ['apple', 'granny smith'] },
  { name: 'Banana', kcal: 105, serving: '1 medium (118g)', tags: ['banana'] },
  { name: 'Orange', kcal: 62, serving: '1 medium (131g)', tags: ['orange'] },
  { name: 'Strawberries', kcal: 49, serving: '1 cup (152g)', tags: ['strawberry'] },
  { name: 'Grapes', kcal: 104, serving: '1 cup (151g)', tags: ['grape'] },
  { name: 'Pineapple', kcal: 82, serving: '1 cup (165g)', tags: ['pineapple'] },
  { name: 'Watermelon', kcal: 46, serving: '1 cup (152g)', tags: ['watermelon'] },
  { name: 'Lemon', kcal: 17, serving: '1 fruit (58g)', tags: ['lemon'] },
  { name: 'Pomegranate', kcal: 234, serving: '1 fruit (282g)', tags: ['pomegranate'] },
  { name: 'Fig', kcal: 37, serving: '1 large (64g)', tags: ['fig'] },

  { name: 'Pizza (slice)', kcal: 285, serving: '1 slice', tags: ['pizza'] },
  { name: 'Cheeseburger', kcal: 303, serving: '1 burger', tags: ['cheeseburger', 'hamburger', 'burger'] },
  { name: 'Hot dog', kcal: 290, serving: '1 with bun', tags: ['hotdog', 'hot dog', 'frankfurter'] },
  { name: 'French fries', kcal: 365, serving: 'medium (117g)', tags: ['fries', 'french fries', 'chips'] },
  { name: 'Fried chicken', kcal: 320, serving: '1 piece', tags: ['fried chicken', 'drumstick', 'chicken'] },
  { name: 'Taco', kcal: 210, serving: '1 taco', tags: ['taco'] },
  { name: 'Burrito', kcal: 450, serving: '1 burrito', tags: ['burrito'] },
  { name: 'Sushi', kcal: 200, serving: '6 pieces', tags: ['sushi'] },
  { name: 'Sandwich', kcal: 350, serving: '1 sandwich', tags: ['sandwich', 'hot dog bun'] },
  { name: 'Bagel', kcal: 245, serving: '1 bagel', tags: ['bagel'] },
  { name: 'Pretzel', kcal: 380, serving: '1 soft pretzel', tags: ['pretzel'] },
  { name: 'Donut', kcal: 250, serving: '1 donut', tags: ['donut', 'doughnut'] },
  { name: 'Croissant', kcal: 270, serving: '1 croissant', tags: ['croissant'] },
  { name: 'Waffle', kcal: 220, serving: '1 waffle', tags: ['waffle'] },
  { name: 'Pancakes', kcal: 350, serving: '3 pancakes', tags: ['pancake'] },

  { name: 'Rice (cooked)', kcal: 205, serving: '1 cup (158g)', tags: ['rice'] },
  { name: 'Pasta (cooked)', kcal: 220, serving: '1 cup (140g)', tags: ['pasta', 'spaghetti', 'carbonara'] },
  { name: 'Bread (slice)', kcal: 80, serving: '1 slice', tags: ['bread', 'loaf'] },
  { name: 'Mashed potatoes', kcal: 210, serving: '1 cup (210g)', tags: ['mashed potato', 'potato'] },
  { name: 'Baked potato', kcal: 161, serving: '1 medium', tags: ['baked potato', 'potato'] },
  { name: 'Corn', kcal: 125, serving: '1 ear', tags: ['corn'] },

  { name: 'Broccoli', kcal: 55, serving: '1 cup (91g)', tags: ['broccoli'] },
  { name: 'Carrot', kcal: 25, serving: '1 medium', tags: ['carrot'] },
  { name: 'Cucumber', kcal: 16, serving: '1 cup (104g)', tags: ['cucumber'] },
  { name: 'Salad (mixed)', kcal: 150, serving: '1 bowl', tags: ['salad', 'head cabbage'] },
  { name: 'Bell pepper', kcal: 31, serving: '1 medium', tags: ['bell pepper', 'pepper'] },
  { name: 'Mushroom', kcal: 15, serving: '1 cup (70g)', tags: ['mushroom'] },
  { name: 'Tomato', kcal: 22, serving: '1 medium', tags: ['tomato'] },

  { name: 'Egg', kcal: 78, serving: '1 large', tags: ['egg'] },
  { name: 'Scrambled eggs', kcal: 200, serving: '2 eggs', tags: ['scrambled egg', 'omelette', 'omelet'] },
  { name: 'Chicken breast', kcal: 165, serving: '100g', tags: ['chicken breast', 'chicken'] },
  { name: 'Steak', kcal: 271, serving: '100g', tags: ['steak', 'beef'] },
  { name: 'Salmon', kcal: 208, serving: '100g', tags: ['salmon', 'fish'] },
  { name: 'Shrimp', kcal: 99, serving: '100g', tags: ['shrimp', 'prawn'] },
  { name: 'Bacon', kcal: 90, serving: '2 slices', tags: ['bacon'] },
  { name: 'Tofu', kcal: 144, serving: '100g', tags: ['tofu'] },

  { name: 'Milk', kcal: 122, serving: '1 cup (244g)', tags: ['milk'] },
  { name: 'Cheese', kcal: 113, serving: '1 slice (28g)', tags: ['cheese'] },
  { name: 'Yogurt', kcal: 150, serving: '1 cup', tags: ['yogurt', 'yoghurt'] },
  { name: 'Ice cream', kcal: 270, serving: '1 cup', tags: ['ice cream', 'icecream'] },
  { name: 'Butter', kcal: 102, serving: '1 tbsp', tags: ['butter'] },

  { name: 'Chocolate bar', kcal: 235, serving: '1 bar (44g)', tags: ['chocolate', 'chocolate sauce'] },
  { name: 'Cookie', kcal: 160, serving: '1 cookie', tags: ['cookie'] },
  { name: 'Cake (slice)', kcal: 350, serving: '1 slice', tags: ['cake', 'trifle'] },
  { name: 'Candy', kcal: 150, serving: '1 oz (28g)', tags: ['candy', 'confectionery'] },
  { name: 'Potato chips', kcal: 152, serving: '1 oz (28g)', tags: ['chip', 'crisps'] },
  { name: 'Popcorn', kcal: 110, serving: '3 cups', tags: ['popcorn'] },
  { name: 'Guacamole', kcal: 234, serving: '1 cup', tags: ['guacamole'] },
  { name: 'Avocado', kcal: 240, serving: '1 fruit', tags: ['avocado'] },

  { name: 'Coffee (black)', kcal: 2, serving: '1 cup', tags: ['coffee', 'espresso'] },
  { name: 'Latte', kcal: 190, serving: '1 medium', tags: ['latte', 'cappuccino'] },
  { name: 'Soda', kcal: 140, serving: '1 can (355ml)', tags: ['soda', 'pop', 'cola'] },
  { name: 'Orange juice', kcal: 112, serving: '1 cup', tags: ['juice', 'orange juice'] },
  { name: 'Beer', kcal: 153, serving: '1 can (355ml)', tags: ['beer'] },
  { name: 'Wine (red)', kcal: 125, serving: '1 glass (147ml)', tags: ['wine', 'red wine'] },
  { name: 'Smoothie', kcal: 200, serving: '1 cup', tags: ['smoothie'] },

  { name: 'Soup', kcal: 170, serving: '1 bowl', tags: ['soup', 'consomme', 'broth'] },
  { name: 'Ramen', kcal: 380, serving: '1 bowl', tags: ['ramen', 'noodle'] },
  { name: 'Oatmeal', kcal: 150, serving: '1 cup', tags: ['oatmeal', 'porridge'] },
  { name: 'Cereal', kcal: 200, serving: '1 cup with milk', tags: ['cereal'] },
  { name: 'Peanut butter', kcal: 188, serving: '2 tbsp', tags: ['peanut butter', 'peanut'] },
  { name: 'Almonds', kcal: 164, serving: '1 oz (28g)', tags: ['almond', 'nut'] },
];
