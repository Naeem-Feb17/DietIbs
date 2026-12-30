export type Nutrition = { calories: number; protein: number; carbs: number; fat: number };
type Ingredient = { label: string; amount: number; unit: 'g' | 'ml'; per100: Nutrition };
export type Recipe = {
  id: string;
  name: string;
  note: string;
  minutes: number;
  imageAlt: string;
  ingredients: Ingredient[];
  steps: string[];
  tip: string;
  nutrition: Nutrition;
};

type Food = { label: string; unit: Ingredient['unit']; per100: Nutrition };
function food(label: string, unit: Ingredient['unit'], calories: number, protein: number, carbs: number, fat: number): Food {
  return { label, unit, per100: { calories, protein, carbs, fat } };
}

const milk = food('Lactose-free whole milk', 'ml', 62.5, 3.33, 5, 3.33);
const almondMilk = food('Unsweetened almond milk', 'ml', 12.5, 0.42, 0.42, 1.04);
const banana = food('Firm banana, peeled', 'g', 89, 1.09, 22.84, 0.33);
const peanut = food('Smooth peanut butter', 'g', 588, 25, 20, 50);
const oat = food('Rolled oats', 'g', 379, 13.15, 67.7, 6.52);
const maple = food('Pure maple syrup', 'g', 260, 0.04, 67.04, 0.06);
const strawberry = food('Strawberries, hulled', 'g', 32, 0.67, 7.68, 0.3);
const chia = food('Chia seeds', 'g', 486, 16.54, 42.12, 30.74);
const blueberry = food('Blueberries', 'g', 57, 0.74, 14.49, 0.33);
const almond = food('Almond butter', 'g', 614, 20.96, 18.82, 55.5);
const whey = food('Plain lactose-free whey isolate', 'g', 366.7, 83.33, 3.33, 1.67);
const riceProtein = food('Plain brown rice protein powder', 'g', 400, 80, 10, 5);
const vanilla = food('Vanilla extract', 'ml', 288, 0.06, 12.65, 0.06);

const measure = (ingredient: Food, amount: number): Ingredient => ({ ...ingredient, amount });

function recipe(input: Omit<Recipe, 'nutrition'>): Recipe {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  (Object.keys(totals) as (keyof Nutrition)[]).forEach((key) => {
    totals[key] = Math.round(input.ingredients.reduce((sum, part) => sum + part.per100[key] * part.amount / 100, 0));
  });
  return { ...input, nutrition: totals };
}

export const recipes = [
  recipe({
    id: 'banana-peanut', name: 'Banana Peanut Butter', note: 'Creamy banana, rolled oats, and a spoonful of peanut butter.', minutes: 5,
    imageAlt: 'Creamy tan shake beside banana slices and peanuts',
    ingredients: [measure(milk, 240), measure(banana, 65), measure(peanut, 24), measure(oat, 22)],
    steps: ['Pulse the dry oats into a fine powder.', 'Add the milk, banana, and peanut butter.', 'Blend for 30–45 seconds and serve.'],
    tip: 'Use a firm, slightly green banana and weigh it after peeling. Try half a serving first if fruit and oats together feel filling.',
  }),
  recipe({
    id: 'maple-oat', name: 'Maple Oat', note: 'A lightly sweet oat shake with a mellow maple finish.', minutes: 5,
    imageAlt: 'Oat shake topped with rolled oats beside a small jug of maple syrup',
    ingredients: [measure(milk, 240), measure(oat, 30), measure(peanut, 16), measure(maple, 18)],
    steps: ['Pulse the oats to a flour-like texture.', 'Pour in the milk and add peanut butter and maple syrup.', 'Blend until smooth, then let the foam settle for a minute.'],
    tip: 'Use pure maple syrup and lactose-free milk. Blend the oats fine for a smoother texture and keep the 30 g oat portion as measured.',
  }),
  recipe({
    id: 'strawberry-chia', name: 'Strawberry Chia', note: 'Strawberry and almond milk with a little chia for body.', minutes: 8,
    imageAlt: 'Pink strawberry shake sprinkled with chia seeds',
    ingredients: [measure(almondMilk, 240), measure(strawberry, 55), measure(chia, 10), measure(peanut, 24), measure(oat, 22), measure(maple, 12)],
    steps: ['Stir the chia into the almond milk and rest for 5 minutes.', 'Pulse oats in the blender, then add the milk mixture and remaining ingredients.', 'Blend until smooth.'],
    tip: 'Choose almond milk without added inulin or chicory root. Chia adds fiber, so start with half the shake if you’re increasing fiber slowly.',
  }),
  recipe({
    id: 'blueberry-almond', name: 'Blueberry Almond', note: 'A berry shake with almond butter and a protein boost.', minutes: 5,
    imageAlt: 'Purple shake flecked with blueberries beside whole almonds',
    ingredients: [measure(milk, 240), measure(blueberry, 45), measure(almond, 12), measure(oat, 22), measure(whey, 20)],
    steps: ['Pulse the oats until fine.', 'Add the milk, blueberries, almond butter, and whey isolate.', 'Blend for 30–45 seconds, then let it settle before sipping.'],
    tip: 'Pick a lactose-free isolate with no added inulin or sugar alcohols. Keep almond butter to the measured 12 g and check how the full serving feels.',
  }),
  recipe({
    id: 'vanilla-rice', name: 'Vanilla Rice Protein', note: 'Soft vanilla, pure maple, and plain rice protein.', minutes: 4,
    imageAlt: 'Pale vanilla shake with a vanilla bean and rice grains alongside',
    ingredients: [measure(milk, 240), measure(riceProtein, 22), measure(peanut, 24), measure(maple, 12), measure(vanilla, 2)],
    steps: ['Whisk the rice protein into half the milk to break up clumps.', 'Add the remaining milk, peanut butter, maple syrup, and vanilla.', 'Blend briefly and serve at a temperature you prefer.'],
    tip: 'Use a single-ingredient rice protein or a certified low-FODMAP powder. Protein blends can contain added fibers and sweeteners.',
  }),
];

type Meal = { title: string; description: string; calories: number; protein: number; foodKey?: string };
const meal = (title: string, description: string, calories: number, protein: number): Meal => ({ title, description, calories, protein });

const standard: Record<string, Meal> = {
  breakfast: meal('Peanut butter oats & eggs', '35 g rolled oats, 120 ml lactose-free milk, 16 g peanut butter, and 2 eggs.', 442, 25),
  lunch: meal('Chicken & rice bowl', '185 g cooked white rice, 110 g chicken, cooked carrots, and 1 tbsp olive oil.', 570, 39),
  dinner: meal('Salmon & roasted potatoes', '120 g salmon, 180 g peeled potatoes, cooked carrots, and 1 tbsp olive oil.', 533, 31),
  evening: meal('Yogurt with maple & walnuts', '170 g lactose-free plain Greek yogurt, 20 g walnuts, and 15 g maple syrup.', 295, 20),
  preWorkout: meal('Sweet potato bites', '75 g peeled, boiled sweet potato. An optional small snack 75 minutes before training.', 57, 1),
  recovery: meal('Sweet potato & chicken', '75 g peeled sweet potato, 100 g chicken, 100 g cooked rice, and 1 tsp olive oil.', 392, 35),
};

const flare: Record<string, Meal> = {
  breakfast: meal('Soft rice & scrambled eggs', 'Try soft-cooked white rice and two plain eggs if they feel comfortable.', 299, 16),
  shake: meal('Rice cakes & broth', 'Two plain rice cakes and a cup of warm onion- and garlic-free broth.', 110, 5),
  lunch: meal('Plain chicken & white rice', '100 g chicken, 150 g white rice, and soft cooked carrots.', 380, 35),
  dinner: meal('Peeled potatoes & chicken', '160 g peeled boiled potatoes, 100 g chicken, and a little broth.', 315, 34),
  evening: meal('Rice & peppermint tea', 'A small bowl of soft white rice. Try peppermint tea if it sits well with you.', 130, 3),
  preWorkout: meal('Plain boiled potato', 'A small peeled potato, boiled until soft. Choose a portion that feels manageable.', 70, 2),
  recovery: meal('White rice & eggs', '150 g soft white rice and two plain eggs.', 339, 17),
};

export function foodFor(template: string, recipeId: string, flareMode: boolean, recovery = false): Meal {
  const entry = flareMode ? flare[template] : standard[template];
  if (entry) {
    const recoveryMeal = recovery && !flareMode
      ? { ...entry, description: `${entry.description} Add 75 g of boiled sweet potato if it suits you.`, calories: entry.calories + 57, protein: entry.protein + 1 }
      : entry;
    return { ...recoveryMeal, foodKey: `${flareMode ? 'flare' : 'standard'}-${template}${recovery && !flareMode ? '-recovery' : ''}` };
  }
  const selected = recipes.find((item) => item.id === recipeId) ?? recipes[0];
  return { title: selected.name + ' shake', description: selected.note, ...selected.nutrition, foodKey: selected.id };
}

export const habits = [
  { id: 'slow', label: 'Eat slowly', text: 'Take smaller bites and pause between them. Give yourself time to notice fullness.', type: 'do', timing: 'With breakfast' },
  { id: 'cooked', label: 'Try cooked vegetables', text: 'Choose a portion of soft cooked vegetables if raw vegetables feel harder to tolerate.', type: 'do', timing: 'With lunch' },
  { id: 'walk', label: 'Take an easy 10-minute walk', text: 'Try a short, relaxed walk after lunch if it feels comfortable today.', type: 'do', timing: 'After lunch' },
  { id: 'caffeine', label: 'Skip coffee on an empty stomach if it triggers symptoms', text: 'If caffeine is a trigger, try it with breakfast or choose a drink you tolerate.', type: 'avoid', timing: 'After waking' },
  { id: 'sips', label: 'Avoid chugging large drinks before meals if you feel full', text: 'Try smaller sips with food and fit larger drinks between meals if that helps.', type: 'avoid', timing: 'Between meals' },
  { id: 'triggers', label: 'Skip foods you already know trigger symptoms', text: 'Use your check-in history to choose foods and portions that work for you.', type: 'avoid', timing: 'When planning meals' },
] as const;
