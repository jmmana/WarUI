import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F09',
    title: 'Circular and arc sliders',
    description:
      'Draws a circular or arc dial where the thumb travels around the ring with a centre readout, matching keyboard controls, and configurable start angle.',
    expectedBehavior:
      'Dragging around the ring or pressing arrow keys moves the thumb along the arc and updates the centre readout.',
    controls: [
      choice('shape', 'Shape', 'arc', ['arc', 'circle']),
      choice('startAngle', 'Start angle', '-135', ['-135', '-90', '0']),
    ],
    render(target, { shape, startAngle }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Thermostat'],
        ['min', '16'],
        ['max', '30'],
        ['step', '1'],
        ['value', '22'],
        ['unit', '°C'],
        ['shape', String(shape)],
        ['start-angle', String(startAngle)],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Thermostat'],
      ['min', '16'],
      ['max', '30'],
      ['value', '22'],
      ['unit', '°C'],
      ['shape', 'arc'],
      ['start-angle', '-135'],
    ]),
);
