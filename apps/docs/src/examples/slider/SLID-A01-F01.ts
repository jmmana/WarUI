import {
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A01-F01',
    title: 'Value and change events',
    description:
      'Holds one numeric value, reporting continuous war-slider-input events while moving and war-slider-change on commit.',
    expectedBehavior:
      'Dragging or using arrow keys updates the value and logs input vs change events with programmatic flags.',
    controls: [
      {
        name: 'value',
        label: 'Initial value',
        type: 'number',
        default: 50,
      },
    ],
    render(target, { value }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Volume'],
        ['value', String(value)],
        ['show-value', true],
      ]);
      const box = stack(doc, el);
      logEvents(box, el, ['war-slider-input', 'war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Volume'],
      ['value', '50'],
      ['show-value', true],
    ]),
);
