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
    featureId: 'SLID-A09-F09',
    title: 'Currency and unit localisation',
    description:
      'Formats currencies and measurement units with locale-appropriate symbol placement, zero-decimal handling, spoken unit names, and unitSystem conversion.',
    expectedBehavior:
      'Values, marks, and tooltips show localized currency or converted measurement units.',
    controls: [
      choice('currency', 'Currency', 'EUR', ['none', 'USD', 'EUR', 'JPY']),
      choice('unit', 'Unit', 'kilometer', [
        'none',
        'kilometer',
        'kilogram',
        'celsius',
      ]),
      choice('unitSystem', 'Unit system', 'auto', ['auto', 'metric', 'imperial']),
    ],
    render(target, { currency, unit, unitSystem }) {
      const doc = target.ownerDocument;
      const curr = String(currency);
      const chosenUnit = String(unit);
      const locale =
        curr === 'JPY' ? 'ja-JP' : curr === 'EUR' ? 'de-DE' : 'en-US';

      const attrs: Array<[string, string | boolean]> = [
        ['label', curr !== 'none' ? 'Budget' : 'Measurement'],
        ['min', '0'],
        ['max', '500'],
        ['value', '120'],
        ['locale', locale],
        ['show-value', true],
        ['tooltip', 'always'],
      ];
      if (curr !== 'none') {
        attrs.push(['currency', curr]);
      } else if (chosenUnit !== 'none') {
        attrs.push(['unit', chosenUnit]);
        attrs.push(['unit-system', String(unitSystem)]);
      }

      const el = slider(doc, '', attrs) as WarSlider;
      el.marks = [0, 250, 500];

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `Visual: ${el.getFormattedValue()} · Spoken: ${el.getFormattedValue(true)}`;
      };
      el.addEventListener('war-slider-input', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Budget'],
      ['min', '0'],
      ['max', '500'],
      ['value', '120'],
      ['currency', 'EUR'],
      ['locale', 'de-DE'],
      ['show-value', true],
    ]),
);
