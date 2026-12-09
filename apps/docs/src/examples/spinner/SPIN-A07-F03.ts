import {
  attrs,
  card,
  choice,
  liveSpinner,
  num,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F03',
    title: 'Locale-aware numeric percentage formatting',
    description:
      'Formats numeric progress percentages and displayed readouts using `Intl.NumberFormat(locale)` with `tabular-nums` alignment so decimal separators and percentage spacing match the user’s locale.',
    expectedBehavior:
      'Numeric readouts and `aria-valuetext` format cleanly per the selected locale without horizontal digit jitter.',
    controls: [
      choice('locale', 'Locale', 'fr-FR', ['en-US', 'fr-FR', 'de-DE', 'ar-SA']),
      num('value', 'Value (%)', 65, 0, 100),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['size', 'xl'],
        ['determinate', true],
        ['show-value', true],
        ...attrs(values, { locale: 'locale', value: 'value' }),
      ]);
      const info = paragraph(doc, '');
      info.style.fontFamily = 'monospace';
      info.style.fontSize = 'var(--war-font-size-xs)';
      void el.updateComplete.then(() => {
        info.textContent = `aria-valuetext: ${el.getAttribute('aria-valuetext') ?? ''}`;
      });
      target.append(card(doc, el, info));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '65'],
      ['show-value', true],
      ['locale', 'fr-FR'],
    ]),
);
