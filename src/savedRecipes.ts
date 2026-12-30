type IngredientGroup = { name?: string; items: string[] };

export type SavedRecipe = {
  id: string;
  name: string;
  creator?: string;
  category: 'Meal' | 'Shake' | 'Snack';
  timing?: string;
  ingredients: IngredientGroup[];
  prep?: string[];
  method?: string[];
  macros?: { calories: number; protein?: number; carbs?: number; fat?: number };
  note?: string;
};

export const dandyShake: SavedRecipe = {
  id: 'dandy-shake',
  name: 'The Dandy Shake',
  category: 'Shake',
  timing: 'Breakfast or dinner',
  ingredients: [{ items: ['60 g oats', '1 banana', '300 ml milk', '2 tbsp peanut butter (64 g as listed in the source)', '10 g cocoa powder', '2 tbsp honey'] }],
  method: ['Blend the ingredients until smooth.'],
  macros: { calories: 1012, carbs: 119, fat: 48, protein: 35 },
};

export const paneerBurji: SavedRecipe = {
  id: 'paneer-burji-rotis',
  name: 'Paneer Burji + 2 Rotis',
  category: 'Meal',
  timing: 'Lunch',
  ingredients: [
    { items: ['2 tbsp olive oil', '1 onion', '1 pinch Kasuri methi', '200 g mashed paneer', '2 rotis'] },
    { name: 'Spices', items: ['1 pinch haldi', '1 pinch red chilli powder', '1 pinch garam masala & dhaniya powder', '½ tbsp salt', '½ tbsp Shahi paneer masala'] },
  ],
  method: ['Heat the olive oil on medium heat. Add the onion and Kasuri methi.', 'Add the mashed paneer and spices. Cook on low heat.', 'Add a little water, cover for 2 minutes, and serve with the rotis.'],
  macros: { calories: 1076, carbs: 43, fat: 82, protein: 43 },
};

export const savedRecipes: SavedRecipe[] = [
  {
    id: 'mughlai-chicken-handi',
    name: 'Mughlai Chicken Handi',
    creator: 'chef_nehalkarkera',
    category: 'Meal',
    ingredients: [
      { items: ['500 g boneless chicken thighs, cut into medium pieces'] },
      { name: 'Marination', items: ['1 tsp salt', '¾ tsp crushed pepper', '½ tsp turmeric powder'] },
      { name: 'Masala', items: [
        '3 tbsp refined oil', '100 g grated onion (2 small onions)', '2 tsp ginger garlic paste',
        '½ tsp turmeric powder', '1½ tsp red chilli powder', '2 tsp coriander powder', '½ tsp cumin powder',
        '3 tbsp whisked curd or yogurt', '12 cashews, ground with 3 tbsp water', '3 sliced green chillies',
        '4 tbsp ready-made tomato purée or 1–2 chopped tomatoes', '¾ tsp garam masala powder',
        '2 tsp Kasuri methi (dried fenugreek leaves), dry roasted and crushed', '2 tbsp chopped coriander leaves',
        '150 ml water',
      ] },
    ],
    prep: [
      'Marinate the chicken with salt and crushed pepper and set it aside for 30 minutes.',
      'Grate the onions, whisk the yogurt, and grind the cashews with water to a smooth paste.',
      'Dry roast the Kasuri methi and crush it with your hands.',
    ],
    method: [
      'Heat oil in a wok or kadhai. Fry the grated onion over medium heat for 4–5 minutes until light brown. Add ginger garlic paste and fry over low to medium heat for 2–3 minutes.',
      'Add the marinated chicken and cook over high heat for 1–2 minutes until it turns white and slightly browned.',
      'Add turmeric, red chilli, coriander, and cumin powders. Fry over medium heat for 3–4 minutes until the spices are well blended.',
      'Add the chopped tomato or purée. Mix and cook over medium-low heat until the masala cooks through and the oil starts to separate.',
      'Add the cashew paste and whisked yogurt. Mix well and cook over low heat until the oil separates again.',
      'Add 150 ml water and the sliced green chillies. Cover and cook over low heat for 15 minutes until the chicken is tender and the oil separates.',
      'Add garam masala and crushed Kasuri methi. Mix and simmer for 2–3 minutes.',
      'Garnish with coriander leaves and serve hot.',
    ],
  },
  {
    id: 'high-calorie-shake',
    name: 'High-Calorie Shake',
    creator: 'sumit_lift',
    category: 'Shake',
    ingredients: [{ items: [
      '200 g whole grain oats — 800 kcal, 136 g carbs, 18 g fat, 24 g protein',
      '400 ml cow’s milk — 253 kcal, 19 g carbs, 14 g fat, 12 g protein',
      '3 bananas — 270 kcal, 69 g carbs, 1 g fat, 3 g protein',
      '8 almonds — 55 kcal, 2 g carbs, 4 g fat, 2 g protein',
      '8 kaju (cashews) — 80 kcal, 4 g carbs, 6 g fat, 2 g protein',
      '4 dates — 90 kcal, 24 g carbs, 0 g fat, 0 g protein',
      '1 tbsp honey — 60 kcal',
      '2 spoonfuls peanut butter — 120 kcal, 22 g fat, 6 g protein',
    ] }],
    macros: { calories: 1700, carbs: 255, fat: 60, protein: 49.7 },
    note: 'The reported totals and ingredient estimates differ. Both are shown as provided.',
  },
  {
    id: 'egg-white-power',
    name: 'Egg White Power',
    creator: 'self_seld',
    category: 'Meal',
    timing: 'Breakfast',
    ingredients: [{ items: ['3–4 egg whites', 'Black pepper and salt to taste', 'A little ghee or butter'] }],
    method: ['Cook the egg whites in the ghee or butter and season to taste.'],
  },
  {
    id: 'paneer-sandwich-delight',
    name: 'Paneer Sandwich Delight',
    creator: 'self_seld',
    category: 'Meal',
    timing: 'Mid-morning',
    ingredients: [{ items: ['Whole wheat or multigrain bread', 'Cottage cheese (paneer)', 'Cucumber, tomato, and lettuce', 'Green chutney'] }],
  },
  {
    id: 'nuts-and-seeds-crunch',
    name: 'Nuts & Seeds Crunch',
    creator: 'self_seld',
    category: 'Snack',
    timing: 'Snack time',
    ingredients: [{ items: ['Almonds, walnuts, and cashews', 'Pumpkin, sunflower, and chia seeds'] }],
  },
  {
    id: 'oats-and-protein-power',
    name: 'Post-Workout Oats & Protein',
    creator: 'self_seld',
    category: 'Meal',
    timing: 'Post-workout',
    ingredients: [{ items: ['Rolled oats', 'Protein powder (flavor of choice)', 'Almond milk or water', 'Banana and peanut butter'] }],
  },
  {
    id: 'rice-porridge',
    name: 'Rice Porridge',
    creator: 'self_seld',
    category: 'Meal',
    timing: 'Dinner',
    ingredients: [{ items: ['Cooked rice', 'Milk or water', 'Nuts and jaggery'] }],
  },
  {
    id: 'bulking-shake',
    name: 'Bulking Shake',
    creator: '_harshprataps',
    category: 'Shake',
    ingredients: [{ items: ['300 ml milk', '2 bananas', '50 g oats', '1 tbsp peanut butter'] }],
    macros: { calories: 811, protein: 30, carbs: 86, fat: 38 },
    note: 'The creator suggests almonds as an optional addition to this shake or the sandwich.',
  },
  {
    id: 'banana-peanut-butter-sandwich',
    name: 'Banana Peanut Butter Sandwich',
    creator: '_harshprataps',
    category: 'Meal',
    ingredients: [{ items: ['4 slices whole wheat bread', '2 tbsp peanut butter', '1 banana', 'Butter for cooking', 'Almonds (optional)'] }],
    method: ['Cook the sandwich lightly in butter.'],
    macros: { calories: 791, protein: 29, carbs: 89, fat: 35 },
  },
  {
    id: 'paneer-sabji-roti',
    name: 'Paneer Sabji Roti',
    creator: '_harshprataps',
    category: 'Meal',
    ingredients: [{ items: ['200 g paneer', '4 roti', '100 g curd'] }],
    macros: { calories: 947 },
  },
  {
    id: 'sprouts-paneer-and-nuts',
    name: 'Sprouts, Paneer & Nuts',
    creator: 'thebigboyzbody',
    category: 'Snack',
    ingredients: [{ items: ['30 g sprouts', '100 g paneer', '25 g peanuts', '3 anjeer (figs)', '5 badam (almonds)', '3 dates', '15 kismis (raisins)'] }],
  },
  {
    id: 'soya-chunks-and-curd',
    name: 'Soya Chunks & Curd',
    creator: 'thebigboyzbody',
    category: 'Meal',
    ingredients: [{ items: ['50 g soaked soya chunks', '100 g curd', 'Cucumber', 'Onion', 'Tomato', 'Spices', '1 tbsp mint chutney'] }],
  },
  {
    id: 'overnight-oats',
    name: 'Overnight Oats',
    creator: 'thebigboyzbody',
    category: 'Meal',
    ingredients: [{ items: ['50 g oats', '50 g muesli', '3 anjeer (figs)', '5–6 almonds', '20 kismis (raisins)', 'Honey', '1 tbsp peanut butter', '250 ml milk'] }],
    method: ['Refrigerate overnight.'],
  },
  {
    id: 'sprouted-chana-and-moong',
    name: 'Sprouted Chana & Moong',
    creator: 'thebigboyzbody',
    category: 'Snack',
    ingredients: [{ items: ['50 g black sprouted chana', '50 g sprouted moong', 'Almonds and kismis (raisins)', 'Anjeer (figs)', 'Dates'] }],
  },
  {
    id: 'crispy-potato-bread-bites',
    name: 'Crispy Potato Bread Bites',
    creator: 'khana_peena_recipe',
    category: 'Snack',
    ingredients: [
      { name: 'Filling', items: ['2 mashed potatoes', '1 chopped onion', '1 chopped green chilli', '1 tbsp Kashmiri red mirch', '1 tbsp table salt', '1 tbsp garam masala', '1 tbsp coriander powder'] },
      { name: 'Bread and coating', items: ['Bread', 'Cornflour, maida, and water for the slurry', 'Breadcrumbs', 'Oil for deep frying'] },
    ],
    method: [
      'Mix the mashed potatoes with the chopped onion, green chilli, red mirch, salt, garam masala, and coriander powder.',
      'Spread the filling on the bread and cut it into four pieces.',
      'Mix cornflour, maida, and water into a slurry. Dip each piece in the slurry and roll it in breadcrumbs.',
      'Deep-fry the bites over medium-high heat.',
    ],
  },
  {
    id: 'banana-peanut-butter-thickshake',
    name: 'Banana Peanut Butter Thickshake',
    category: 'Shake',
    ingredients: [{ items: ['1 banana', '1 cup unsweetened almond milk', '1 tbsp peanut butter', '1 tbsp soaked oats', 'Ice cubes'] }],
    method: ['Blend until thick and smooth.'],
    note: 'Start with half a banana if a whole one feels too filling. A firm banana is an option if ripe bananas bother you.',
  },
  {
    id: 'chocolate-coconut-shake',
    name: 'Chocolate Coconut Shake',
    category: 'Shake',
    ingredients: [{ items: ['1 cup unsweetened coconut milk beverage', '1 tbsp cocoa powder', '2 soft dates', '1 tbsp cashew butter', 'A pinch of cinnamon or cardamom (optional)'] }],
    method: ['Blend until smooth.'],
    note: 'Dates and cashew butter may trigger symptoms. Try a smaller serving or use a sweetener or nut butter you already tolerate.',
  },
  {
    id: 'mango-yogurt-smoothie',
    name: 'Mango Yogurt Smoothie',
    category: 'Shake',
    ingredients: [{ items: ['½ cup chopped ripe mango', '½ cup plain lactose-free or plant yogurt', '½ cup oat milk', '1 tbsp chia seeds or soaked almonds'] }],
    method: ['Blend until thick and creamy.'],
    note: 'Mango and oat milk can be portion-sensitive. Try a small serving and reduce or swap either ingredient if you know it bothers you.',
  },
  dandyShake,
  paneerBurji,
  {
    id: 'banana-nut-date-smoothie',
    name: 'Banana, Nut & Date Smoothie',
    creator: 'dhanushh.x',
    category: 'Shake',
    ingredients: [{ items: ['2 bananas', '20 g almonds', '20 g cashews', '6 dates', '20 g raisins', '2 tbsp honey', '250 ml milk'] }],
    method: ['Blend the ingredients until smooth.'],
    macros: { calories: 800 },
    note: 'Around 800 kcal in the source. The full recipe contains several ingredients that can be portion-sensitive, including cashews, dried fruit, honey, and regular milk.',
  },
];
