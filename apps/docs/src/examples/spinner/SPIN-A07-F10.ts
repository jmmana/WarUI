import {
  card,
  check,
  choice,
  liveSpinner,
  num,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F10',
    title: 'Locale-aware grouping and compact formatting',
    description:
      'Formats numeric counters inside custom progress templates via `Intl.NumberFormat(locale, formatOptions)` with `tabular-nums`, supporting grouping separators and compact notation.',
    expectedBehavior:
      'Group separators, decimals, and numerals format accurately for each locale while keeping widths stable.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR', 'ar-EG']),
      num('value', 'Item count', 12500, 0, 50000),
      check('compact', 'Compact notation', false),
    ],
    render(target, { locale, value, compact }) {
      const doc = target.ownerDocument;
      const loc = String(locale);
      const el = liveSpinner(doc, [
        ['size', 'lg'],
        ['determinate', true],
        ['value', String(value)],
        ['max', '50000'],
        ['value-format', '{value} items'],
        ['show-value', true],
        ['label-position', 'outside'],
        ['locale', loc],
        ['dir', loc.startsWith('ar') ? 'rtl' : 'ltr'],
      ]);
      el.formatOptions = compact
        ? { notation: 'compact', maximumFractionDigits: 1 }
        : { useGrouping: true };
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
      ['value', '12500'],
      ['max', '50000'],
      ['value-format', '{value} items'],
      ['show-value', true],
      ['label-position', 'outside'],
      ['locale', 'de-DE'],
    ]),
);
