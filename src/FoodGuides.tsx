import { CalendarDays, Coffee, Droplets, Moon, Salad, ShoppingBasket, Sun, Utensils } from 'lucide-react';
import { SectionIntro } from './Tabs.tsx';

const sampleMeals = [
  { time: '8:30–9:00 a.m.', title: 'Breakfast', food: 'Idli or dosa from home, with a banana or two boiled eggs. Oats with milk you tolerate or roti with curd are other options.' },
  { time: '11:30 a.m.', title: 'Mid-morning snack', food: 'A banana, six almonds, or bread with peanut butter.' },
  { time: '1:00–2:00 p.m.', title: 'Lunch', food: 'Rice, dal, two eggs, and a little ghee. Roti with sabzi and tofu or paneer is another option.' },
  { time: '5:30–6:30 p.m.', title: 'Evening snack', food: 'Boiled potato, banana, an egg, peanut butter toast, or a small shake.' },
  { time: '8:30–9:30 p.m.', title: 'Dinner', food: 'Rice or roti with the curry or sabzi made at home. Add an egg or a portion of dal.' },
];

export function DailyRoutine() {
  return <>
    <SectionIntro title="Daily routine">An example day built around meals at home, a little downtime, and a regular bedtime.</SectionIntro>

    <div className="guide-grid">
      <section className="panel guide-card guide-meals" aria-labelledby="sample-meals">
        <header className="aside-heading"><span className="icon-tile icon-sage"><Utensils size={20} /></span><h2 id="sample-meals">Sample meal schedule</h2></header>
        <ol className="guide-times">
          {sampleMeals.map(({ time, title, food }) => <li key={title}>
            <span className="guide-time">{time}</span>
            <div><h3>{title}</h3><p>{food}</p></div>
          </li>)}
        </ol>
        <p className="setting-note">Use the times as a starting point. For gradual weight gain, try adding 100–200 kcal a day from foods you already tolerate. A small shake or some extra rice with a little ghee can be an easy addition.</p>
      </section>

      <div className="guide-stack">
        <section className="panel guide-card" aria-labelledby="ibs-meals">
          <header className="aside-heading"><span className="icon-tile icon-sage"><Droplets size={20} /></span><h2 id="ibs-meals">Eating with IBS</h2></header>
          <ul className="guide-list">
            <li>Leave a few hours between meals when that feels comfortable. Use a smaller snack or half a thickshake if big portions leave you too full.</li>
            <li>For constipation, try one source of soluble fibre at a time, such as a small portion of oats. Drink water regularly at a temperature you prefer.</li>
            <li>If regular milk bothers you, try lactose-free milk or a plant milk you tolerate. Test one food or portion at a time and note what happens.</li>
          </ul>
          <p className="setting-note"><a href="https://www.nice.org.uk/guidance/cg61/chapter/Recommendations" target="_blank" rel="noreferrer">NICE guidance on IBS</a></p>
        </section>

        <section className="panel guide-card" aria-labelledby="weekend-meals">
          <header className="aside-heading"><span className="icon-tile icon-amber"><CalendarDays size={20} /></span><h2 id="weekend-meals">Weekend meals</h2></header>
          <p>Keep Friday or Sunday chicken, other non-veg meals, or Sunday biryani if you enjoy them. Choose a portion and spice level that sit well with you. If symptoms follow, note the portion and ingredients so you can look for a pattern.</p>
        </section>
      </div>

      <section className="panel guide-card" aria-labelledby="daily-downtime">
        <header className="aside-heading"><span className="icon-tile icon-amber"><Sun size={20} /></span><h2 id="daily-downtime">Stress and downtime</h2></header>
        <ul className="guide-list">
          <li>Get a little daylight in a way you can comfortably manage, such as sitting outdoors in the shade.</li>
          <li>Pick one small task to start, or take a few minutes to meditate and notice how you feel.</li>
          <li>Set aside time for a hobby you enjoy and pick a time to put social media away in the evening.</li>
        </ul>
      </section>

      <section className="panel guide-card" aria-labelledby="daily-bedtime">
        <header className="aside-heading"><span className="icon-tile icon-sage"><Moon size={20} /></span><h2 id="daily-bedtime">Evening wind-down</h2></header>
        <p>If it fits your schedule, finish dinner by about 9:30 p.m. and aim to be in bed before midnight. Use the bathroom if you feel the urge. If large drinks close to bed wake you, have more of your fluids earlier.</p>
      </section>
    </div>
    <p className="source-note"><a href="#original-notes">Read the original meal and routine notes</a></p>
  </>;
}

const groceries = [
  { title: 'Protein', icon: ShoppingBasket, items: ['Eggs, chicken, firm tofu, or paneer if tolerated', 'Moong dal, masoor dal, or besan in a portion you tolerate', 'Plain curd, lactose-free yogurt, or unsweetened plant yogurt'] },
  { title: 'Grains, fruit & starches', icon: ShoppingBasket, items: ['Rice, poha, rolled oats, and the bread or roti flour you use at home', 'Potatoes or sweet potatoes', 'Bananas, papaya, or kiwi'] },
  { title: 'Calorie-dense add-ons', icon: ShoppingBasket, items: ['Peanuts or peanut butter', 'Olive oil or ghee', 'Almonds, walnuts, ground flaxseed, or chia in small amounts'] },
  { title: 'Vegetables', icon: Salad, items: ['Lauki, carrots, zucchini, pumpkin, or spinach', 'Choose cooked versions if raw vegetables are harder for you to tolerate'] },
  { title: 'Shake bases', icon: Coffee, items: ['Lactose-free milk, unsweetened almond milk, or another plant milk you tolerate', 'Rolled oats, unsweetened cocoa, and peanut butter for thickening or flavour'] },
  { title: 'Pantry seasonings', icon: ShoppingBasket, items: ['Jeera, turmeric, or hing if you use it in cooking', 'Adjust onion, garlic, and chilli based on your own symptoms'] },
];

export function GroceryList() {
  return <div className="guide-grid">
    {groceries.map(({ title, icon: Icon, items }) => (
      <section key={title} className="panel guide-card">
        <header className="aside-heading"><span className="icon-tile icon-sage"><Icon size={20} /></span><h2>{title}</h2></header>
        <ul className="guide-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
    ))}
  </div>;
}
