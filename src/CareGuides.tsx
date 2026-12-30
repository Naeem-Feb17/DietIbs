import { Activity, ClipboardList, Dumbbell, Leaf, Scissors, Shield, Sparkles } from 'lucide-react';
import { SectionIntro } from './Tabs.tsx';

export function MovementGuide() {
  return <>
    <SectionIntro title="Movement">Track how your back and legs respond to activity before building strength.</SectionIntro>
    <section className="panel guide-card guide-callout" aria-labelledby="movement-assessment">
      <header className="aside-heading"><span className="icon-tile icon-amber"><Activity size={20} /></span><h2 id="movement-assessment">When walking brings on leg pain</h2></header>
      <p>Get an in-person assessment if back or leg pain is limiting your walking. Until then, stick to everyday movement you tolerate and stop if leg pain starts.</p>
      <p>Bring up any ongoing shaking or weakness that affects activities such as cycling at the appointment.</p>
      <p>Seek emergency care for new loss of bladder or bowel control, trouble emptying your bladder, numbness around the groin or anus, or rapidly worsening leg weakness. <a href="https://www.nhs.uk/conditions/back-pain/" target="_blank" rel="noreferrer">NHS back pain guidance</a></p>
    </section>

    <div className="guide-grid">
      <section className="panel guide-card" aria-labelledby="movement-baseline">
        <header className="aside-heading"><span className="icon-tile icon-sage"><ClipboardList size={20} /></span><h2 id="movement-baseline">Two-week baseline</h2></header>
        <ul className="guide-list">
          <li>Record back pain from 0–10 on waking, before activity, and at its peak. Note which leg hurts and how far the pain travels.</li>
          <li>Write down the time or distance walked before symptoms started and what eased them. Check how you feel the next morning.</li>
          <li>Track sleep hours, IBS symptoms, and whether toileting felt urgent or incomplete. Bring what you’ve recorded to your assessment.</li>
        </ul>
      </section>

      <section className="panel guide-card" aria-labelledby="movement-strength">
        <header className="aside-heading"><span className="icon-tile icon-sage"><Dumbbell size={20} /></span><h2 id="movement-strength">Strength after assessment</h2></header>
        <p>Once a clinician or physiotherapist has cleared you to start, ask about a short plan with rest days between sessions. At home, they may start you with wall push-ups, seated water-bottle curls, easy towel squeezes, or a supported leg exercise that suits you.</p>
        <p>Ask which movements are appropriate before trying squats, bridges, or heavier gym lifts. Start with easy effort and check your symptoms during the session and the next morning before adding reps or load.</p>
        <p>On a training day, a tolerated snack such as peanut butter toast can help if you’re hungry beforehand. Have your next regular meal or a small shake afterward when you’re ready to eat.</p>
      </section>
    </div>
    <p className="source-note"><a href="#original-notes">Read the original home and gym workout plans</a></p>
  </>;
}

export function GroomingGuide() {
  return <>
    <SectionIntro title="Grooming">Simple routines for body care, hair, and skin.</SectionIntro>
    <div className="guide-grid">
      <section className="panel guide-card" aria-labelledby="grooming-body">
        <header className="aside-heading"><span className="icon-tile icon-sage"><Sparkles size={20} /></span><h2 id="grooming-body">Body care</h2></header>
        <ul className="guide-list">
          <li>Use a body wash that feels comfortable on your skin and a deodorant or antiperspirant that suits you.</li>
          <li>Keep a separate face towel and wash towels regularly. Trim or file your nails as needed.</li>
          <li>If you wear fragrance, try a sample on your skin in store before buying a bottle.</li>
        </ul>
      </section>
      <section className="panel guide-card" aria-labelledby="grooming-hair">
        <header className="aside-heading"><span className="icon-tile icon-amber"><Scissors size={20} /></span><h2 id="grooming-hair">Hair and scalp</h2></header>
        <ul className="guide-list">
          <li>Choose a shampoo that works for your scalp and use conditioner on the lengths if your hair tends to frizz.</li>
          <li>For volume, try a little texture powder. Use less heat if your hair feels dry or damaged.</li>
          <li>A smooth pillowcase is an option if you find it reduces tangling.</li>
        </ul>
      </section>
      <section className="panel guide-card" aria-labelledby="grooming-skincare">
        <header className="aside-heading"><span className="icon-tile icon-sage"><Leaf size={20} /></span><h2 id="grooming-skincare">Skin products</h2></header>
        <p>Start with the <a href="#skin-care">cleanser, moisturizer, and sunscreen routine</a>. If you add an active ingredient, try one at a time. Vitamin C is an option for uneven tone, hyaluronic acid for hydration, and niacinamide for oily skin. Ask a dermatologist if prescription tretinoin would suit you.</p>
      </section>
      <section className="panel guide-card" aria-labelledby="grooming-jaw">
        <header className="aside-heading"><span className="icon-tile icon-amber"><Shield size={20} /></span><h2 id="grooming-jaw">Jaw comfort and breathing</h2></header>
        <p>Keep your jaw relaxed. If chewing hard gum causes discomfort, stop. Ask a dentist about ongoing jaw pain or locking, or a clinician if you regularly struggle to breathe through your nose.</p>
      </section>
    </div>
    <p className="source-note"><a href="#original-notes">Read the original grooming and product notes</a></p>
  </>;
}
