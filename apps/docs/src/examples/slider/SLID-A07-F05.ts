import type { WarSlider, WarSliderTextAlternative } from '@warlockcode/warui';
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
    featureId: 'SLID-A07-F05',
    title: 'Data as text alternative',
    description:
      'Exposes the full slider value, bounds, marks, and tooltip as readable text via describe() and textAlternative (visible, sr-only, or hidden).',
    expectedBehavior:
      'Switching visibility toggles the rendered text alternative while keeping describe() matched to the visual slider state.',
    controls: [
      choice('visibility', 'Text alternative visibility', 'visible', [
        'visible',
        'sr-only',
        'hidden',
      ]),
    ],
    render(target, { visibility }) {
      const doc = target.ownerDocument;
      const mode = String(visibility) as WarSliderTextAlternative;
      const el = slider(doc, '', [
        ['label', 'Target temperature'],
        ['min', '15'],
        ['max', '30'],
        ['value', '21'],
        ['unit', '°C'],
        ['text-alternative', mode],
        ['tooltip', 'always'],
        ['show-value', true],
      ]) as WarSlider;
      el.marks = [
        { value: 18, label: 'Eco' },
        { value: 21, label: 'Comfort' },
        { value: 26, label: 'Warm' },
      ];

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `describe(): ${el.describe()}`;
      };
      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Target temperature'],
      ['min', '15'],
      ['max', '30'],
      ['value', '21'],
      ['text-alternative', 'visible'],
      ['show-value', true],
    ]),
);
