import {
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A01-F02',
    title: 'Minimum and maximum',
    description:
      'Defines the allowed range with min and max, clamping out-of-range attempts and safely handling live bound updates.',
    expectedBehavior:
      'Changing min or max updates the range and clamps the current value inside the new limits.',
    controls: [
      { name: 'min', label: 'Min', type: 'number', default: -50 },
      { name: 'max', label: 'Max', type: 'number', default: 50 },
    ],
    render(target, { min, max }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Balance'],
        ['min', String(min)],
        ['max', String(max)],
        ['value', '10'],
        ['show-value', true],
      ]);
      const box = stack(doc, el);
      logEvents(box, el, ['war-slider-change', 'war-slider-clamp']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Balance'],
      ['min', '-50'],
      ['max', '50'],
      ['value', '10'],
      ['show-value', true],
    ]),
);
