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
    featureId: 'SLID-A09-F06',
    title: 'Numbering systems and digits',
    description:
      'Displays native digits (Arabic-Indic, Devanagari, Latin) via numberingSystem while keeping underlying model values and events as plain numbers.',
    expectedBehavior:
      'Displayed digits switch to the chosen numbering system while rawValue remains a plain JavaScript number.',
    controls: [
      choice('system', 'Numbering system', 'arab', ['latn', 'arab', 'deva']),
    ],
    render(target, { system }) {
      const doc = target.ownerDocument;
      const sys = String(system);
      const loc =
        sys === 'arab' ? 'ar-EG' : sys === 'deva' ? 'hi-IN' : 'en-US';
      const el = slider(doc, '', [
        ['label', 'Quantity'],
        ['min', '0'],
        ['max', '100'],
        ['value', '42'],
        ['locale', loc],
        ['numbering-system', sys],
        ['show-value', true],
        ['end-labels', true],
      ]) as WarSlider;

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `Display: ${el.getFormattedValue()} · Plain rawValue: ${el.getRawValue()}`;
      };
      el.addEventListener('war-slider-input', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Quantity'],
      ['min', '0'],
      ['max', '100'],
      ['value', '42'],
      ['locale', 'ar-EG'],
      ['numbering-system', 'arab'],
      ['show-value', true],
    ]),
);
