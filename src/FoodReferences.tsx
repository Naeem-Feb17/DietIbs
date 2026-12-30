import { useState } from 'react';
import { ArrowUpRight, ListOrdered, Wallet } from 'lucide-react';
import { dandyShake, paneerBurji } from './savedRecipes.ts';
import { SectionNavigation } from './Tabs.tsx';

const sections = [
  { id: 'shopping', label: 'Shopping lists' },
  { id: 'plans', label: 'Meal plans and costs' },
] as const;

declare const __PRODUCT_GROUPS__: {
  title: string;
  products: { name: string; url: string; note?: string }[];
}[];

const budget = [
  { food: '3 egg whites and 2 whole eggs', rupees: 25 },
  { food: '250 g chicken breast', rupees: 50 },
  { food: '4 bread slices and 25 g peanut butter', rupees: 30 },
  { food: '100 g boiled soya chunks', rupees: 15 },
] as const;
const budgetSum = budget.reduce<number>((sum, { rupees }) => sum + rupees, 0);

export function FoodReferences() {
  const [section, setSection] = useState<(typeof sections)[number]['id']>('shopping');

  return <>
    <SectionNavigation label="Food references" items={sections} current={section} onSelect={setSection} />
    {section === 'shopping' && <ShoppingLists />}
    {section === 'plans' && <MealReferences />}
  </>;
}

function ShoppingLists() {
  return <div className="food-shopping">
    {__PRODUCT_GROUPS__.map(({ title, products }, index) => <details className="panel food-group" key={title} open={index === 0}>
      <summary>{title} <span className="food-item-count">{products.length} items</span></summary>
      <ul className="food-product-list">
        {products.map(({ name, url, note }) => {
          const incomplete = url.endsWith('...');
          const shared = products.filter((product) => product.url === url).length > 1;
          const store = url.startsWith('https://amzn.to/') ? 'Amazon' : 'Blinkit';
          return <li key={name} className="food-product">
            <div><strong>{name}</strong>{note && <p>{note}</p>}{shared && <p>Two products in this list share the same link.</p>}</div>
            {incomplete ? <small>Incomplete {store} link</small> : <a className="text-button" href={url} target="_blank" rel="noreferrer" aria-label={`Open ${name} on ${store}`}>
              {store} <ArrowUpRight size={14} />
            </a>}
          </li>;
        })}
      </ul>
    </details>)}
  </div>;
}

function MealReferences() {
  return <div className="guide-grid">
    <section className="panel guide-card" aria-labelledby="daily-cost-heading">
      <header className="aside-heading"><span className="icon-tile icon-sage"><Wallet size={19} /></span><h2 id="daily-cost-heading">Daily diet cost breakdown</h2></header>
      <dl className="ingredients food-costs">
        {budget.map(({ food, rupees }) => <div key={food}><dt>{food}</dt><dd>₹{rupees}</dd></div>)}
        <div><dt>Itemized total</dt><dd>₹{budgetSum}</dd></div>
        <div><dt>Estimated daily cost</dt><dd>₹145 (± ₹20)</dd></div>
      </dl>
      <p>Bread and peanut butter are ₹15 each. The two totals differ by ₹{145 - budgetSum}. Prices vary by locality.</p>
      <h3 className="food-reference-subheading">Morning drink</h3>
      <p>Warm water, one spoon of honey, pink salt (sendha namak), and half a lemon.</p>
    </section>

    <section className="panel guide-card" aria-labelledby="three-meals-heading">
      <header className="aside-heading"><span className="icon-tile icon-amber"><ListOrdered size={19} /></span><h2 id="three-meals-heading">Three-meal diet plan</h2></header>
      <dl className="ingredients food-costs">
        <div><dt>Breakfast</dt><dd>{dandyShake.name}</dd></div>
        <div><dt>Lunch</dt><dd>{paneerBurji.name}</dd></div>
        <div><dt>Dinner</dt><dd>{dandyShake.name}</dd></div>
      </dl>
      <h3 className="food-reference-subheading">Reported daily totals</h3>
      <div className="recipe-stats food-plan-macros"><span>3,100 kcal</span><span>281 g carbs</span><span>178 g fat</span><span>113 g protein</span></div>
      <p>The recipe cards include the individual amounts and reported nutrition. Choose portions based on what you tolerate.</p>
      <p><a href="#saved-recipes">Open saved recipes</a></p>
    </section>
  </div>;
}
