import {
  check,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A09-F03',
    title: 'Locale number formatting',
    description:
      'Formats counts and limits by `locale` and `numberFormat` with grouping separators, decimal marks, and compact notation.',
    expectedBehavior:
      'Changing locale or compact mode updates displayed and spoken counter numbers immediately.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'es-ES', 'fr-FR']),
      check('compact', 'Compact notation', false),
    ],
    render(target, { locale, compact }) {
      const doc = target.ownerDocument;
      const sample = 'WarUI '.repeat(250).trim();
      const el = textArea(doc, '', [
        ['label', 'Long note'],
        ['locale', String(locale)],
        ['value', sample],
        ['show-count', true],
        ['max-length', '2000'],
      ]) as HTMLElement & {
        numberFormat?: Intl.NumberFormatOptions;
        formatNumber?: (value: number) => string;
      };
      el.numberFormat = compact ? { notation: 'compact' } : undefined;
      const status = readout(doc);
      queueMicrotask(() => {
        status.textContent = `Formatted sample (1499.5): ${el.formatNumber?.(1499.5) ?? ''}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Long note'],
      ['locale', 'de-DE'],
      ['show-count', true],
      ['max-length', '2000'],
    ]),
);
