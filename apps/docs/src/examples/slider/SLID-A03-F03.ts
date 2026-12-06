import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F03',
    title: 'Value formatting and units',
    description:
      'Formats slider values with currency, percent, units, compact abbreviation, and locale-aware rounding in labels, tooltips, ticks, and assistive text.',
    expectedBehavior:
      'Switching the locale or format updates the displayed value, ticks, and spoken text consistently.',
    controls: [
      choice('locale', 'Locale', 'en-US', ['en-US', 'de-DE', 'es-ES', 'ja-JP']),
      choice('format', 'Format', 'currency', ['currency', 'compact', 'percent']),
    ],
    render(target, { locale, format }) {
      const doc = target.ownerDocument;
      const fmt = String(format);
      const el = slider(doc, '', [
        ['label', 'Budget'],
        ['min', '0'],
        ['max', fmt === 'percent' ? '100' : '50000'],
        ['step', fmt === 'percent' ? '5' : '500'],
        ['value', fmt === 'percent' ? '45' : '12500'],
        ['format', fmt],
        ['currency', String(locale) === 'de-DE' || String(locale) === 'es-ES' ? 'EUR' : String(locale) === 'ja-JP' ? 'JPY' : 'USD'],
        ['locale', String(locale)],
        ['show-value', true],
        ['ticks', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Budget'],
      ['min', '0'],
      ['max', '50000'],
      ['step', '500'],
      ['value', '12500'],
      ['format', 'currency'],
      ['currency', 'USD'],
      ['locale', 'en-US'],
      ['show-value', true],
      ['ticks', true],
    ]),
);
