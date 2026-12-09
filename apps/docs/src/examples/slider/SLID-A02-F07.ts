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
    featureId: 'SLID-A02-F07',
    title: 'Touch gestures and scrolling',
    description:
      'Preserves vertical page scrolling on horizontal sliders via touch-action and enlarges touch targets on coarse pointers.',
    expectedBehavior:
      'Horizontal touch gestures drag the thumb while vertical touch gestures scroll the page without blocking.',
    controls: [
      choice('touchAction', 'touch-action', 'auto', [
        'auto',
        'pan-y',
        'pan-x',
        'none',
      ]),
    ],
    render(target, { touchAction }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Touch friendly level'],
        ['value', '40'],
        ['touch-action', String(touchAction)],
        ['show-value', true],
      ]);
      const info = readout(
        doc,
        `Effective touch-action: ${touchAction === 'auto' ? 'pan-y (horizontal)' : String(touchAction)}`,
      );
      target.append(stack(doc, el, info));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Touch friendly level'],
      ['value', '40'],
      ['touch-action', 'auto'],
      ['show-value', true],
    ]),
);
