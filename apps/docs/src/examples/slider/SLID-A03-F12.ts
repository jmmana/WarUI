import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F12',
    title: 'Current value readout',
    description:
      'Displays a live templated value readout beside or above/below the track, linked to assistive technology so visual and spoken values match.',
    expectedBehavior:
      'Dragging updates the readout immediately in the chosen placement with the same text announced by screen readers.',
    controls: [
      choice('readout', 'Readout placement', 'end', [
        'start',
        'end',
        'top',
        'bottom',
      ]),
    ],
    render(target, { readout }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Opacity'],
        ['min', '0'],
        ['max', '100'],
        ['value', '75'],
        ['readout', String(readout)],
        ['readout-template', '{value} ({percent})'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Opacity'],
      ['min', '0'],
      ['max', '100'],
      ['value', '75'],
      ['readout', 'end'],
      ['readout-template', '{value} ({percent})'],
    ]),
);
