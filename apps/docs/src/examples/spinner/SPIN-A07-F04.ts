import {
  card,
  choice,
  liveSpinner,
  num,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const LOCALE_FOR_SCRIPT: Readonly<Record<string, string>> = {
  latn: 'en-US',
  arab: 'ar-SA',
  arabext: 'fa-IR',
  deva: 'hi-IN',
  thai: 'th-TH',
};

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F04',
    title: 'Non-Latin numeral scripts',
    description:
      'Formats numeric spinner percentages in script-specific numerals (`latn`, `arab`, `arabext`, `deva`, `thai`) via `numberingSystem` or BCP 47 `-u-nu-*` locale extensions while keeping `aria-valuenow` numeric.',
    expectedBehavior:
      'Visible numeric readouts and `aria-valuetext` render in the selected numeral script while `aria-valuenow` stays a standard Latin number.',
    controls: [
      choice('numberingSystem', 'Numbering system', 'arab', [
        'latn',
        'arab',
        'arabext',
        'deva',
        'thai',
      ]),
      num('value', 'Value (%)', 75, 0, 100),
    ],
    render(target, { numberingSystem, value }) {
      const doc = target.ownerDocument;
      const script = String(numberingSystem);
      const locale = LOCALE_FOR_SCRIPT[script] ?? 'en-US';
      const el = liveSpinner(doc, [
        ['size', 'xl'],
        ['determinate', true],
        ['show-value', true],
        ['locale', locale],
        ['numbering-system', script],
        ['value', String(value)],
      ]);
      const info = paragraph(doc, '');
      info.style.fontFamily = 'monospace';
      info.style.fontSize = 'var(--war-font-size-xs)';
      void el.updateComplete.then(() => {
        info.textContent =
          `aria-valuenow="${el.getAttribute('aria-valuenow') ?? ''}" · ` +
          `aria-valuetext="${el.getAttribute('aria-valuetext') ?? ''}"`;
      });
      target.append(card(doc, el, info));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '75'],
      ['show-value', true],
      ['locale', 'ar-SA'],
      ['numbering-system', 'arab'],
    ]),
);
