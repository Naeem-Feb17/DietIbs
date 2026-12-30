import { Clock3, Droplets, Leaf, Moon, Shield, Sun, Wallet } from 'lucide-react';
import { SectionIntro } from './Tabs.tsx';

const budgetOptions = [
  {
    step: 'Cleanser',
    options: 'Dove Cream Beauty Bathing Bar (75g–100g)',
    price: '₹50 – ₹65',
    note: 'pH-balanced, gentle, and non-drying. Works like a mild face wash and lasts about 1.5–2 months.',
  },
  {
    step: 'Sunscreen',
    options: 'Conscious Chemist Niacinamide Sunscreen SPF 50 (20g–30g) or Dermatouch SPF 50 Gel (30g)',
    price: '₹140 – ₹175',
    note: 'SPF 50 broad-spectrum protection was the reason for choosing these options over products priced at ₹400 or more.',
  },
  {
    step: 'Moisturizer',
    options: 'Vaseline Deep Moisture Lotion (100 ml) or Nivea Soft Cream (25 ml–50 ml)',
    price: '₹60 – ₹100',
    note: 'Lightweight options available at many local kirana and medical stores. Check the label for use on your face and hands.',
  },
] as const;

export function SkinCare() {
  return <>
    <SectionIntro title="Skin care">A daily routine for sun protection and uneven skin tone.</SectionIntro>

    <div className="skin-grid">
      <section className="panel skin-card" aria-labelledby="skin-morning">
        <header className="aside-heading">
          <span className="icon-tile icon-amber"><Sun size={20} /></span>
          <h2 id="skin-morning">Morning routine</h2>
          <span className="skin-duration"><Clock3 size={14} /> 5 min</span>
        </header>
        <ol className="skin-steps">
          <li>
            <h3>Cleanse your face</h3>
            <p>Use a gentle face wash such as Simple Refreshing Face Wash or Cetaphil Gentle Cleanser.</p>
          </li>
          <li>
            <h3>Apply sunscreen</h3>
            <p>Choose broad-spectrum, water-resistant SPF 30 or higher. Apply it to your face, neck, ears, hands, and other exposed skin. Two finger-lengths is a rough guide for your face and neck.</p>
            <p>Reapply every two hours outdoors and immediately after swimming or sweating. <a href="https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-apply-sunscreen" target="_blank" rel="noreferrer">AAD sunscreen guidance</a></p>
          </li>
        </ol>
      </section>

      <section className="panel skin-card" aria-labelledby="skin-night">
        <header className="aside-heading">
          <span className="icon-tile icon-sage"><Moon size={20} /></span>
          <h2 id="skin-night">Night routine</h2>
          <span className="skin-duration"><Clock3 size={14} /> 3 min</span>
        </header>
        <ol className="skin-steps">
          <li>
            <h3>Wash your face</h3>
            <p>Use the same gentle cleanser to wash off sunscreen and anything that built up during the day.</p>
          </li>
          <li>
            <h3>Moisturize</h3>
            <p>Apply moisturizer to your face and hands before bed. Options include Cetaphil Moisturising Cream and Simple Hydrating Light Moisturiser.</p>
          </li>
        </ol>
      </section>

      <section className="panel skin-card skin-budget" aria-labelledby="skin-budget-heading">
        <header className="aside-heading">
          <span className="icon-tile icon-sage"><Wallet size={20} /></span>
          <h2 id="skin-budget-heading">Budget alternatives</h2>
        </header>
        <p className="skin-budget-intro">Prices are approximate and may vary by store and pack size.</p>
        <div className="skin-budget-grid">
          {budgetOptions.map(({ step, options, price, note }) => <article className="skin-budget-option" key={step}>
            <div className="skin-budget-label"><h3>{step}</h3><span className="skin-budget-price">{price}</span></div>
            <p className="skin-budget-product">{options}</p>
            <p>{note}</p>
          </article>)}
        </div>
        <p className="skin-budget-intro">Check the sunscreen pack for broad-spectrum protection and follow the product label for face use.</p>
      </section>

      <section className="panel skin-card" aria-labelledby="skin-body">
        <header className="aside-heading">
          <span className="icon-tile icon-sage"><Droplets size={20} /></span>
          <h2 id="skin-body">Hands &amp; legs</h2>
        </header>
        <ul className="skin-notes">
          <li>Apply sunscreen to your hands in the morning and to exposed legs before going outdoors.</li>
          <li>Use a body lotion at night, such as Vaseline Advanced Repair or Nivea Cocoa or Shea lotion.</li>
        </ul>
      </section>

      <section className="panel skin-card" aria-labelledby="skin-support">
        <header className="aside-heading">
          <span className="icon-tile icon-sage"><Leaf size={20} /></span>
          <h2 id="skin-support">Daily support</h2>
        </header>
        <ul className="skin-notes">
          <li>Drink water regularly and adjust your intake for your activity and the weather.</li>
          <li>Include fruit and a source of protein, such as eggs or dal, based on what you tolerate.</li>
        </ul>
      </section>

      <section className="panel skin-card" aria-labelledby="skin-avoid">
        <header className="aside-heading">
          <span className="icon-tile icon-amber"><Shield size={20} /></span>
          <h2 id="skin-avoid">What to avoid</h2>
        </header>
        <ul className="skin-notes">
          <li>Keep lemon, baking soda, and toothpaste off your skin.</li>
          <li>Skip daily scrubs and at-home bleaching treatments.</li>
          <li>Ask a clinician before using skin-lightening or steroid creams.</li>
        </ul>
      </section>

      <section className="panel skin-card skin-expectations" aria-labelledby="skin-expectations">
        <header className="aside-heading">
          <span className="icon-tile icon-sage"><Clock3 size={20} /></span>
          <h2 id="skin-expectations">What to expect</h2>
        </header>
        <p>Tanning and uneven tone can fade gradually. The time it takes depends on the cause and your sun exposure. A dermatologist can help identify the cause of new, changing, or persistent discoloration.</p>
      </section>
    </div>
  </>;
}
