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
    featureId: 'SLID-A08-F04',
    title: 'Density and size scales',
    description:
      'Independent compact, comfortable, and spacious density scales paired with small, medium, and large sizes while preserving >=24px hit targets and page density inheritance.',
    expectedBehavior:
      'Changing density or size updates spacing and track/thumb scales immediately.',
    controls: [
      choice('density', 'Density', 'compact', [
        'default',
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, { density, size }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Viewport zoom'],
        ['min', '50'],
        ['max', '200'],
        ['step', '10'],
        ['value', '100'],
        ['density', String(density)],
        ['size', String(size)],
        ['show-value', true],
        ['unit', '%'],
      ]) as WarSlider;
      const out = readout(doc, `density=${density}, size=${size}`);
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Viewport zoom'],
      ['min', '50'],
      ['max', '200'],
      ['value', '100'],
      ['density', 'spacious'],
      ['size', 'lg'],
      ['show-value', true],
    ]),
);
