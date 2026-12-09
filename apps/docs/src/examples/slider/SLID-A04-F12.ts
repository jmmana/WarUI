import {
  choice,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F12',
    title: 'Floating and popover slider',
    description:
      'Reveals the slider inside a floating dialog popover from a trigger button with Apply and Close actions, preserving the value and returning focus on close.',
    expectedBehavior:
      'Clicking the button opens the slider dialog; Apply or Close preserves the value and restores focus to the trigger button.',
    controls: [
      choice('placement', 'Placement', 'bottom', [
        'bottom',
        'top',
        'start',
        'end',
      ]),
    ],
    render(target, { placement }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Volume'],
        ['min', '0'],
        ['max', '100'],
        ['step', '5'],
        ['value', '60'],
        ['unit', '%'],
        ['floating', true],
        ['popover-placement', String(placement)],
        ['show-value', true],
      ]);
      target.append(stack(doc, el));
      logEvents(target, el, [
        'war-slider-popover-open',
        'war-slider-popover-apply',
        'war-slider-popover-close',
      ]);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Volume'],
      ['min', '0'],
      ['max', '100'],
      ['value', '60'],
      ['floating', true],
      ['popover-placement', 'bottom'],
      ['show-value', true],
    ]),
);
