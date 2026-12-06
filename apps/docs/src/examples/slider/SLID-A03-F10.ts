import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';
import type { WarSliderElement } from '@warlockcode/warui';

export default sliderExample(
  {
    featureId: 'SLID-A03-F10',
    title: 'Histogram or preview behind the track',
    description:
      'Displays a responsive data distribution histogram or chapter preview strip above the track with an accessible summary.',
    expectedBehavior:
      'Switching between histogram and preview updates the visual backdrop and highlights the active portion as the value changes.',
    controls: [
      choice('mode', 'Visual mode', 'histogram', ['histogram', 'preview']),
    ],
    render(target, { mode }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', mode === 'preview' ? 'Video timeline' : 'Price distribution'],
        ['min', '0'],
        ['max', '100'],
        ['value', '55'],
        ['show-value', true],
      ]) as WarSliderElement;
      if (mode === 'preview') {
        el.preview = [
          { label: '00:00 Intro' },
          { label: '01:20 Demo' },
          { label: '03:45 Recap' },
          { label: '05:00 Credits' },
        ];
      } else {
        el.histogram = [4, 12, 26, 48, 62, 54, 38, 22, 14, 6];
      }
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Price distribution'],
      ['min', '0'],
      ['max', '100'],
      ['value', '55'],
      ['show-value', true],
    ]),
);
