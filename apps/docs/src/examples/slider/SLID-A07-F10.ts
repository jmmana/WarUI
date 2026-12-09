import type { WarSlider, WarSliderMotion } from '@warlockcode/warui';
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
    featureId: 'SLID-A07-F10',
    title: 'Reduced motion',
    description:
      'Honours prefers-reduced-motion automatically and provides a manual motion="auto|reduce|full" override so transitions and animations stay comfortable.',
    expectedBehavior:
      'Switching to reduce disables track-click transitions and animation previews while keeping all values and states clear.',
    controls: [
      choice('preference', 'Motion preference', 'reduce', [
        'auto',
        'reduce',
        'full',
      ]),
    ],
    render(target, { preference }) {
      const doc = target.ownerDocument;
      const mode = String(preference) as WarSliderMotion;
      const el = slider(doc, '', [
        ['label', 'Motion controlled slider'],
        ['min', '0'],
        ['max', '2'],
        ['step', '0.25'],
        ['value', '1'],
        ['motion', mode],
        ['speed', true],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc, `motion="${mode}"`);
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Motion controlled slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['motion', 'reduce'],
      ['show-value', true],
    ]),
);
