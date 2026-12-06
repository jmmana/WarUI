import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A09-F03',
    title: 'Locale number formatting',
    description:
      'Formats values, ticks, end labels, and spoken values using locale grouping, decimal marks, and compact notation via locale and numberFormat.',
    expectedBehavior:
      'Changing the locale reformats decimals, grouping separators, and compact notation everywhere.',
    controls: [
      choice('locale', 'Locale', 'de-DE', [
        'en-US',
        'de-DE',
        'fr-FR',
        'ja-JP',
      ]),
      choice('notation', 'Number format', 'standard', ['standard', 'compact']),
    ],
    render(target, { locale, notation }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Annual traffic'],
        ['min', '0'],
        ['max', '1000000'],
        ['step', '0.5'],
        ['value', '125400.5'],
        ['locale', String(locale)],
        ['number-format', String(notation)],
        ['show-value', true],
        ['end-labels', true],
        ['ticks', '4'],
      ]) as WarSlider;

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `Display: ${el.getFormattedValue()} · Raw: ${el.getRawValue()}`;
      };
      el.addEventListener('war-slider-input', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Annual traffic'],
      ['min', '0'],
      ['max', '1000000'],
      ['step', '0.5'],
      ['value', '125400.5'],
      ['locale', 'de-DE'],
      ['show-value', true],
      ['end-labels', true],
    ]),
);
