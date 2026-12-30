import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight, Check, Clock3, CookingPot, GlassWater, Leaf, X } from 'lucide-react';
import { recipes } from './content.ts';
import type { Recipe } from './content.ts';
import { savedRecipes } from './savedRecipes.ts';
import type { SavedRecipe } from './savedRecipes.ts';
import { GroceryList } from './FoodGuides.tsx';
import { FoodReferences } from './FoodReferences.tsx';
import { SectionIntro, SectionNavigation } from './Tabs.tsx';

const recipeSections = [
  { id: 'shakes', label: 'Shake menu', description: 'Calorie-dense shakes with measured portions, simple prep, and room for your tolerance.' },
  { id: 'saved-recipes', label: 'Saved recipes', description: 'Meals, snacks, and shakes you’ve added to Stillwell.' },
  { id: 'groceries', label: 'Groceries', description: 'Shopping ideas for meals at home and thickshakes. Pick what you enjoy and tolerate.' },
  { id: 'food-references', label: 'Food references', description: 'Browse the chocolate and snack shopping links, diet costs, and three-meal plan from your notes.' },
] as const;
type RecipeSection = (typeof recipeSections)[number]['id'];

type LibraryProps = {
  selected: string;
  dayFlare: boolean;
  hasShake: boolean;
  section: RecipeSection;
  onSelectShake: (id: string) => void;
  onSectionChange: (section: RecipeSection) => void;
};

export function RecipeLibrary({ section, onSectionChange, ...shakeProps }: LibraryProps) {
  const current = recipeSections.find(({ id }) => id === section)!;
  return <>
    <SectionIntro title={current.label}>{current.description}</SectionIntro>
    <SectionNavigation label="Recipe library" items={recipeSections} current={section} onSelect={onSectionChange} />
    {section === 'saved-recipes' && <SavedRecipes />}
    {section === 'groceries' && <GroceryList />}
    {section === 'shakes' && <ShakeMenu {...shakeProps} />}
    {section === 'food-references' && <FoodReferences />}
    {section === 'groceries' && <p className="source-note"><a href="#food-references">Browse saved product links and diet costs</a></p>}
    {(section === 'saved-recipes' || section === 'groceries') && <p className="source-note"><a href="#original-notes">Read the original recipes, grocery list, and supplement notes</a></p>}
  </>;
}

function ShakeMenu({ selected, dayFlare, hasShake, onSelectShake }: Omit<LibraryProps, 'section' | 'onSectionChange'>) {
  const [open, setOpen] = useState<Recipe>();
  const targetMessage = dayFlare ? 'Shake suggestions are paused in flare-up mode.'
    : hasShake ? '' : 'There’s no available shake slot in today’s timeline.';

  return <>
    <div className="recipe-grid">
      {recipes.map((recipe) => <article className="panel recipe-card" key={recipe.id}>
        <div className="recipe-photo"><img src={recipe.image} alt={`${recipe.name} smoothie in a glass`} loading="lazy" />
          <span className="photo-time"><Clock3 size={13} /> {recipe.minutes} min</span>
          {recipe.id === selected && hasShake && !dayFlare && <span className="photo-time photo-planned"><Check size={13} /> Planned today</span>}
        </div>
        <div className="recipe-body">
          <h2>{recipe.name}</h2>
          <p>{recipe.note}</p>
          <div className="recipe-stats"><span>{recipe.nutrition.calories} kcal</span><span>{recipe.nutrition.protein} g protein</span>
            <span>{recipe.nutrition.carbs} g carbs</span><span>{recipe.nutrition.fat} g fat</span>
          </div>
          <button type="button" className="text-button" onClick={() => setOpen(recipe)}>View recipe <ArrowRight size={15} /></button>
        </div>
      </article>)}
    </div>
    <p className="source-note">Nutrition is estimated per serving. Product ingredients and tolerance vary. <a href="https://www.monashfodmap.com/ibs-central/i-have-ibs/get-the-app/" target="_blank" rel="noreferrer">Monash FODMAP</a> · <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">USDA FoodData Central</a></p>
    {open && <ShakeRecipeDialog recipe={open} selected={selected} unavailable={targetMessage} onClose={() => setOpen(undefined)} onSelect={onSelectShake} />}
  </>;
}

function ShakeRecipeDialog({ recipe, selected, unavailable, onClose, onSelect }: { recipe: Recipe; selected: string; unavailable: string; onClose: () => void; onSelect: (id: string) => void }) {
  return <RecipeDialog image={recipe.image} onClose={onClose}>
    <div className="eyebrow date-label"><Clock3 size={14} /> {recipe.minutes} minutes <span>·</span> 1 serving</div>
    <h2 id="recipe-title">{recipe.name}</h2>
    <RecipeMacros nutrition={recipe.nutrition} />
    <h3>Ingredients</h3>
    <dl className="ingredients">{recipe.ingredients.map((ingredient) => <div key={ingredient.label}><dt>{ingredient.label}</dt><dd>{ingredient.amount} {ingredient.unit}</dd></div>)}</dl>
    <h3>Preparation</h3>
    <ol className="recipe-steps">{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
    <div className="prep-tip"><Leaf size={18} /><div><strong>IBS prep tip</strong><p>{recipe.tip}</p></div></div>
    {unavailable && <p className="source-note">{unavailable}</p>}
    <button className="primary-button" disabled={Boolean(unavailable) || selected === recipe.id} type="button" onClick={() => onSelect(recipe.id)}>
      {selected === recipe.id && !unavailable ? <><Check size={17} /> Planned for today</> : <>Use for today’s shake <ArrowRight size={17} /></>}
    </button>
  </RecipeDialog>;
}

const filters = [
  { key: 'All', label: 'All recipes' },
  { key: 'Meal', label: 'Meals' },
  { key: 'Shake', label: 'Shakes' },
  { key: 'Snack', label: 'Snacks' },
] as const;

function SavedRecipes() {
  const [filter, setFilter] = useState<(typeof filters)[number]['key']>('All');
  const [open, setOpen] = useState<SavedRecipe>();
  const visible = savedRecipes.filter((recipe) => filter === 'All' || recipe.category === filter);

  return <>
    <div className="saved-recipes-controls">
      <div className="segments" aria-label="Filter saved recipes">
        {filters.map(({ key, label }) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
      <p className="saved-recipes-note"><Leaf size={15} /> Some recipes contain common IBS triggers such as onion, garlic, regular milk, cashews, and dried fruit.</p>
    </div>
    <div className="recipe-grid">
      {visible.map((recipe) => {
        const Icon = recipe.category === 'Shake' ? GlassWater : CookingPot;
        return <article className="panel recipe-card saved-recipe-card" key={recipe.id}>
          <div className="recipe-body">
            <div className="saved-recipe-header"><span className="icon-tile icon-sage"><Icon size={19} /></span><span className="event-label">{recipe.timing ?? recipe.category}</span></div>
            <h2>{recipe.name}</h2>
            {recipe.creator && <p>@{recipe.creator}</p>}
            {recipe.macros && <div className="recipe-stats"><span>{recipe.macros.calories.toLocaleString('en-US')} kcal reported</span></div>}
            <button type="button" className="text-button" aria-label={`View ${recipe.name}`} onClick={() => setOpen(recipe)}>View recipe <ArrowRight size={15} /></button>
          </div>
        </article>;
      })}
    </div>
    {open && <SavedRecipeDialog recipe={open} onClose={() => setOpen(undefined)} />}
  </>;
}

function SavedRecipeDialog({ recipe, onClose }: { recipe: SavedRecipe; onClose: () => void }) {
  return <RecipeDialog onClose={onClose}>
    <div className="eyebrow date-label">{recipe.timing ?? recipe.category}</div>
    <h2 id="recipe-title">{recipe.name}</h2>
    {recipe.creator && <p className="recipe-attribution">From @{recipe.creator}</p>}
    {recipe.macros && <>
      <h3>Creator-reported nutrition</h3>
      <RecipeMacros nutrition={recipe.macros} />
    </>}
    <h3>Ingredients</h3>
    {recipe.ingredients.map((group) => <div key={group.name ?? 'main'}>
      {group.name && <h4 className="ingredients-group">{group.name}</h4>}
      <ul className="recipe-steps saved-ingredients">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>)}
    {recipe.prep && <><h3>Preparation</h3><ul className="recipe-steps">{recipe.prep.map((step) => <li key={step}>{step}</li>)}</ul></>}
    {recipe.method && <><h3>Method</h3><ol className="recipe-steps">{recipe.method.map((step) => <li key={step}>{step}</li>)}</ol></>}
    {recipe.note && <p className="setting-note">{recipe.note}</p>}
  </RecipeDialog>;
}

function RecipeMacros({ nutrition }: { nutrition: NonNullable<SavedRecipe['macros']> }) {
  const metrics = [
    { value: nutrition.calories.toLocaleString('en-US'), label: 'kcal' },
    ...([
      [nutrition.protein, 'protein'],
      [nutrition.carbs, 'carbs'],
      [nutrition.fat, 'fat'],
    ] as const).flatMap(([value, label]) => value === undefined ? [] : [{ value: `${value} g`, label }]),
  ];
  return <div className="dialog-macros">{metrics.map(({ value, label }) => <div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>;
}

function RecipeDialog({ image, children, onClose }: { image?: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);

  const close = <button type="button" className="dialog-close icon-button" aria-label="Close recipe" onClick={onClose}><X size={20} /></button>;
  return <dialog ref={ref} className="recipe-dialog" aria-labelledby="recipe-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-inner">
      {image ? <div className="dialog-photo"><img src={image} alt="" />{close}</div> : close}
      <div className={`dialog-body${image ? '' : ' saved-dialog-body'}`}>{children}</div>
    </div>
  </dialog>;
}
