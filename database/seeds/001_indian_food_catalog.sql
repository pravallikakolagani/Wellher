-- ============================================================
-- WellHer — NutriHer Indian & Regional Food Seed Data
-- Approximate household nutritional estimates (informational only).
-- Safe to re-run (uses ON CONFLICT DO NOTHING).
-- ============================================================

insert into public.food_items (
  name, regional_name, region, category, dietary_type,
  serving_label, serving_grams, calories, protein_g, carbs_g, fat_g,
  fiber_g, iron_mg, calcium_mg, vitamin_c_mg,
  estimated_cost_inr, is_budget_friendly, common_ingredients,
  healthier_substitute_hint, affordable_substitute_hint
) values
  ('Plain Dosa', 'Sada Dosa / Dosai', 'South Indian', 'breakfast', 'vegan',
   '1 medium dosa', 80, 168, 3.9, 29.0, 3.7, 1.6, 0.9, 18, 0,
   18, true, array['rice', 'urad dal', 'salt', 'oil'],
   'Try ragi dosa or pesarattu for more fiber and protein', 'Homemade batter lowers cost to ~₹10 per dosa'),

  ('Ragi Dosa', 'Nachni / Finger Millet Dosa', 'South Indian', 'breakfast', 'vegan',
   '1 medium dosa', 85, 145, 4.2, 26.5, 2.5, 3.8, 2.1, 140, 0,
   20, true, array['ragi flour', 'rice flour', 'onion', 'green chilli'],
   'Pair with sambar and mint chutney for balanced iron & vitamin C', 'Mix ragi with wheat flour to stretch ingredients'),

  ('Idli', 'Steamed Rice Cakes', 'South Indian', 'breakfast', 'vegan',
   '2 medium idlis', 100, 130, 4.0, 26.0, 0.6, 1.4, 0.7, 16, 0,
   15, true, array['rice', 'urad dal', 'salt'],
   'Pair with vegetable sambar for protein & fiber', 'Make with idli rava at home for low cost'),

  ('Sambar', 'Lentil Vegetable Stew', 'South Indian', 'dal_legume', 'vegan',
   '1 katori (150g)', 150, 110, 4.8, 16.5, 2.8, 4.0, 1.4, 38, 12,
   18, true, array['toor dal', 'drumstick', 'tomato', 'onion', 'tamarind', 'sambar powder'],
   'Add extra moringa leaves or carrots for micronutrients', 'Use seasonal vegetables like pumpkin or brinjal'),

  ('Coconut Chutney', 'Thengai Chutney', 'South Indian', 'other', 'vegan',
   '2 tbsp (40g)', 40, 95, 1.4, 4.2, 8.2, 2.1, 0.6, 12, 1,
   10, true, array['coconut', 'roasted chana dal', 'green chilli', 'curry leaves'],
   'Use roasted chana & mint chutney for less saturated fat', 'Increase roasted chana ratio to reduce cost'),

  ('Pesarattu', 'Moong Dal Dosa', 'South Indian', 'breakfast', 'vegan',
   '1 medium pesarattu', 95, 175, 8.5, 25.0, 4.2, 4.6, 1.9, 32, 3,
   22, true, array['whole green moong', 'ginger', 'green chilli', 'onion'],
   'Already high in plant protein; add grated carrot topping', 'Soaked whole moong is one of the cheapest protein bases'),

  ('Upma', 'Rava Upma / Sooji Upma', 'South Indian', 'breakfast', 'vegetarian',
   '1 bowl (180g)', 180, 210, 5.2, 32.0, 6.8, 2.6, 1.1, 24, 5,
   18, true, array['semolina', 'onion', 'green chilli', 'mustard seeds', 'curry leaves', 'vegetables'],
   'Swap half the rava for oats or broken wheat (dalia)', 'Add peas, onion, and peanuts for affordable nutrition'),

  ('Poha', 'Chivda / Flattened Rice', 'West Indian', 'breakfast', 'vegan',
   '1 bowl (180g)', 180, 250, 5.5, 42.0, 6.5, 2.8, 3.2, 26, 14,
   20, true, array['flattened rice', 'onion', 'peanuts', 'turmeric', 'lemon', 'curry leaves'],
   'Squeeze fresh lemon to boost iron absorption', 'Add sprouts or peanuts instead of sev'),

  ('Steamed Rice', 'Plain White Rice / Chawal', 'Pan-Indian', 'bread_grain', 'vegan',
   '1 katori cooked (150g)', 150, 195, 4.0, 42.5, 0.4, 0.6, 0.3, 15, 0,
   12, true, array['rice', 'water'],
   'Mix with brown rice, dal, or millets to raise fiber', 'White rice paired with dal forms a low-cost complete meal'),

  ('Roti / Chapati', 'Whole Wheat Phulka', 'North Indian', 'bread_grain', 'vegan',
   '2 medium rotis', 80, 210, 6.8, 38.0, 3.2, 5.2, 2.0, 24, 0,
   14, true, array['whole wheat flour', 'water', 'salt'],
   'Add bajra, jowar, or besan to dough for extra iron and protein', 'Home-rolled wheat roti beats packaged breads on price'),

  ('Dal Tadka', 'Tempered Toor/Moong Dal', 'North Indian', 'dal_legume', 'vegetarian',
   '1 katori (150g)', 150, 165, 8.2, 22.0, 4.8, 4.8, 2.1, 34, 6,
   22, true, array['toor dal', 'moong dal', 'tomato', 'onion', 'garlic', 'turmeric', 'cumin'],
   'Use 1 tsp ghee/oil and add spinach for extra iron', 'Yellow moong or masoor dal cooks quickly and saves fuel'),

  ('Rajma Curry', 'Kidney Bean Curry', 'North Indian', 'dal_legume', 'vegan',
   '1 katori (180g)', 180, 225, 11.0, 32.0, 5.5, 8.0, 3.1, 56, 8,
   28, true, array['rajma', 'tomato', 'onion', 'ginger', 'garlic', 'spices'],
   'Pair with roti or brown rice and cucumber-lemon salad', 'Dried rajma soaked overnight is much cheaper than canned'),

  ('Chana Masala', 'Chickpea Curry', 'North Indian', 'dal_legume', 'vegan',
   '1 katori (180g)', 180, 240, 10.5, 34.0, 6.8, 7.6, 2.9, 64, 9,
   28, true, array['chickpeas', 'tomato', 'onion', 'ginger', 'spices'],
   'Finish with lemon juice and coriander for vitamin C', 'Black chana (kala chana) is even cheaper and richer in iron'),

  ('Moong Dal Khichdi', 'Rice & Lentil Porridge', 'Pan-Indian', 'main', 'vegetarian',
   '1 bowl (220g)', 220, 260, 10.2, 42.0, 5.4, 4.5, 2.2, 38, 4,
   25, true, array['rice', 'moong dal', 'turmeric', 'cumin', 'vegetables'],
   'Fold in spinach, carrots, and peas for micronutrients', 'One-pot budget meal with great digestibility'),

  ('Mixed Vegetable Sabzi', 'Seasonal Veg Stir-Fry', 'Pan-Indian', 'vegetable', 'vegan',
   '1 katori (150g)', 150, 120, 3.2, 16.0, 4.8, 4.6, 1.3, 45, 24,
   22, true, array['carrot', 'beans', 'peas', 'potato', 'onion', 'tomato', 'spices'],
   'Use less potato and more leafy/green vegetables', 'Choose seasonal local vegetables to keep meal cost low'),

  ('Palak Paneer', 'Spinach & Cottage Cheese', 'North Indian', 'main', 'vegetarian',
   '1 katori (180g)', 180, 265, 13.5, 10.5, 18.5, 3.8, 3.4, 290, 22,
   65, false, array['spinach', 'paneer', 'tomato', 'onion', 'garlic', 'spices'],
   'Use low-fat paneer or half tofu to cut saturated fat', 'Swap paneer for boiled chana or dal to make palak dal for ~₹25'),

  ('Paneer Bhurji', 'Scrambled Cottage Cheese', 'North Indian', 'main', 'vegetarian',
   '1 katori (130g)', 130, 270, 15.0, 8.0, 19.5, 1.8, 0.9, 260, 12,
   70, false, array['paneer', 'onion', 'tomato', 'green chilli', 'turmeric'],
   'Add bell peppers and peas for volume and vitamin C', 'Try soya chunk bhurji or egg bhurji for much lower cost'),

  ('Curd / Dahi', 'Plain Homemade Yogurt', 'Pan-Indian', 'dairy', 'vegetarian',
   '1 katori (120g)', 120, 74, 4.2, 5.6, 3.8, 0, 0.1, 145, 0,
   15, true, array['milk', 'curd culture'],
   'Toned milk curd gives similar calcium & protein with less fat', 'Set curd at home instead of buying packaged cups'),

  ('Boiled Eggs', '2 Whole Boiled Eggs', 'Pan-Indian', 'main', 'eggetarian',
   '2 large eggs', 100, 155, 12.6, 1.1, 10.6, 0, 1.8, 56, 0,
   18, true, array['eggs'],
   'Excellent complete protein; add veggies or toast for fiber', 'One of the most affordable high-protein additions'),

  ('Sprouts Chaat', 'Moong Sprouts Salad', 'Pan-Indian', 'snack', 'vegan',
   '1 bowl (150g)', 150, 140, 8.5, 22.0, 1.2, 5.4, 2.4, 42, 28,
   18, true, array['moong sprouts', 'onion', 'tomato', 'lemon', 'coriander', 'chaat masala'],
   'Rich in vitamin C and fiber; pairs well with any lunch gap', 'Sprouting moong at home costs under ₹10 per bowl'),

  ('Roasted Chana', 'Bhuna Chana', 'Pan-Indian', 'snack', 'vegan',
   '1 handful (40g)', 40, 145, 7.6, 23.0, 2.4, 5.0, 2.2, 48, 0,
   10, true, array['roasted chickpeas'],
   'Great crunchy replacement for fried chips or biscuits', 'High protein-per-rupee evening snack'),

  ('Banana', 'Fresh Banana / Kela', 'Pan-Indian', 'fruit', 'vegan',
   '1 medium banana', 110, 98, 1.2, 25.0, 0.3, 2.8, 0.3, 6, 10,
   7, true, array['banana'],
   'Pair with peanuts or curd to slow blood sugar spike', 'Reliable year-round budget fruit'),

  ('Guava', 'Amrood / Koyya', 'Pan-Indian', 'fruit', 'vegan',
   '1 medium guava', 120, 82, 3.0, 17.0, 1.1, 6.4, 0.4, 22, 228,
   12, true, array['guava'],
   'Top vitamin C booster — ideal with iron-rich dal meals', 'Far cheaper and higher in vitamin C than imported berries'),

  ('Soya Chunk Curry', 'Nutrela / Meal Maker Curry', 'Pan-Indian', 'dal_legume', 'vegan',
   '1 katori (150g)', 150, 195, 16.5, 14.0, 6.2, 4.2, 3.0, 110, 8,
   25, true, array['soya chunks', 'tomato', 'onion', 'ginger', 'garlic', 'spices'],
   'Very high plant protein and iron; soak and squeeze well', 'More protein per ₹ than paneer or almonds'),

  ('Oats Porridge', 'Milk & Oats Bowl', 'Pan-Indian', 'breakfast', 'vegetarian',
   '1 bowl (250g)', 250, 225, 9.0, 32.0, 6.2, 4.2, 1.8, 210, 2,
   24, true, array['oats', 'milk', 'banana', 'cinnamon'],
   'Add roasted flaxseeds or chia seeds for omega-3s', 'Plain rolled oats beat flavoured instant packets on price & sugar'),

  ('Peanut Chikki', 'Groundnut Jaggery Bar', 'Pan-Indian', 'snack', 'vegan',
   '1 small piece (30g)', 30, 152, 4.8, 16.5, 7.6, 1.8, 1.1, 24, 0,
   8, true, array['peanuts', 'jaggery'],
   'Better than refined sugar candy, enjoy in small portions', 'Provides quick iron and energy on a tight budget'),

  ('Ragi Malt', 'Finger Millet Drink', 'South Indian', 'beverage', 'vegetarian',
   '1 glass (250ml)', 250, 135, 5.0, 21.0, 3.2, 2.2, 1.8, 195, 0,
   14, true, array['ragi flour', 'milk', 'jaggery', 'cardamom'],
   'Strong calcium and iron drink; reduce jaggery for lower sugar', 'Very affordable homemade wellness drink'),

  ('Buttermilk', 'Chaas / Mor', 'Pan-Indian', 'beverage', 'vegetarian',
   '1 glass (250ml)', 250, 48, 2.6, 4.0, 2.2, 0, 0.1, 95, 1,
   8, true, array['curd', 'water', 'cumin', 'mint', 'salt'],
   'Cooling probiotic drink with minimal calories', 'Homemade from 2 tbsp curd costs ~₹5')
on conflict (name) do nothing;

-- ------------------------------------------------------------
-- Food Substitutions catalog (healthier & affordable swaps)
-- ------------------------------------------------------------
insert into public.food_substitutions (
  original_food, healthier_option, healthier_reason,
  affordable_option, affordable_reason, estimated_savings_inr
) values
  ('White Bread', 'Whole Wheat Roti / Multigrain Bhakri',
   'Higher fiber and slower energy release than refined maida bread',
   'Homemade Wheat Roti', 'Costs less per serving than store-bought specialty loaves', 15),

  ('Fried Chips', 'Roasted Chana or Makhana',
   'More protein and fiber with far less oil and sodium',
   'Roasted Chana (Bhuna Chana)', 'Delivers crunch and 7g+ protein for under ₹10', 15),

  ('Sugary Cold Drink', 'Spiced Buttermilk (Chaas) or Lemon Water',
   'Zero refined syrup, adds hydration, probiotics, or vitamin C',
   'Homemade Lemon Water / Chaas', 'Saves money and eliminates empty sugar calories', 30),

  ('Paneer Curry', 'Soya Chunk Curry or Dal Palak',
   'Lower saturated fat while maintaining strong protein & iron',
   'Soya Chunk Curry / Boiled Eggs', 'Similar protein at less than half the cost per bowl', 40),

  ('Imported Berries', 'Guava (Amrood) or Amla',
   'Exceptional vitamin C and fiber to aid iron absorption',
   'Guava or Seasonal Banana', 'Costs a fraction of imported berries year-round', 120),

  ('Instant Noodles', 'Moong Dal Khichdi or Vegetable Poha',
   'Whole ingredients, higher protein, and much less sodium',
   'Homemade Poha with Peanuts', 'Quick, filling, and roughly ₹15–₹20 per bowl', 15),

  ('Flavoured Instant Oats', 'Plain Rolled Oats with Banana',
   'Avoids added sugars and artificial flavourings',
   'Plain Oats or Dalia (Broken Wheat)', 'Bulk plain grains are far cheaper per breakfast', 25),

  ('White Rice Only', 'Half Rice + Dal + Sprouts/Veg',
   'Balances carbohydrates with protein, fiber, and micronutrients',
   'Rice + Dal Tadka + Lemon', 'Budget staple combo with complete amino acid profile', 0),

  ('Creamy Milkshake', 'Ragi Malt or Curd + Banana Lassi',
   'Boosts calcium and iron while cutting heavy sugar syrup',
   'Homemade Banana Lassi / Ragi Malt', 'Simple kitchen staples at a fraction of cafe prices', 70),

  ('Packaged Biscuits', 'Peanut Chikki (small) or Roasted Peanuts',
   'Replaces refined flour and palm oil with protein and minerals',
   'Roasted Peanuts or Chana', 'More filling per rupee with steady energy', 12)
on conflict (original_food) do nothing;
