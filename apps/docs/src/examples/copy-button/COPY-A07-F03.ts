import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F03',
    title: 'Locale number formatting',
    description:
      'Formats numeric values and copy counts according to the active locale with grouping, decimal marks and compact notation, independent of page language.',
    expectedBehavior:
      'Switch locale or toggle compact notation, then click to copy the formatted number.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR', 'ar-EG']),
      toggle('compact', 'Compact notation', false),
    ],
    render(target, { locale, compact }) {
      const el = copyButton(target, '', [
        ['locale', String(locale)],
        ['numeric-value', compact ? '1250000' : '12345.67'],
        ['show-count', true],
      ]) as HTMLElement & {
        numberFormat?: Intl.NumberFormatOptions;
        formattedValue?: string;
      };
      el.numberFormat = compact
        ? { notation: 'compact', maximumFractionDigits: 1 }
        : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
      const preview = target.ownerDocument.createElement('p');
      void Promise.resolve().then(() => {
        preview.textContent = `Formatted number: ${el.formattedValue ?? ''}`;
      });
      target.append(preview);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['locale', 'de-DE'],
      ['numeric-value', '12345.67'],
      ['show-count', true],
    ]),
);
