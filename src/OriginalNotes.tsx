import { originalNotes } from './originalNotes.ts';
import { SectionIntro } from './Tabs.tsx';

export function OriginalNotes() {
  return <>
    <SectionIntro title="Original notes">The complete text you provided, with its quantities, workout plans, product names, and original claims.</SectionIntro>
    <div className="original-notes">
      <aside className="panel guide-card guide-callout">
        <p>The claims and routines below are reproduced from your notes. If back or leg pain limits your walking, get assessed before starting either workout plan. <a href="#movement">Open the movement guide</a></p>
      </aside>
      {originalNotes.map((section, index) => <details key={section.title} className="panel original-note" open={index === 0}>
        <summary>{section.title}</summary>
        <pre className="original-note-text">{section.text}</pre>
      </details>)}
    </div>
  </>;
}
