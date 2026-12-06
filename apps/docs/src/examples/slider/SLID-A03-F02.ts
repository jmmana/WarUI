import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A03-F02',
    title: 'Value tooltip and bubble',
    description:
      'Shows a floating value tooltip above the thumb while dragging or focusing, or always on, with custom templates and edge avoidance near track ends.',
    expectedBehavior:
      'Dragging or focusing the thumb shows the formatted tooltip and keeps it inside the track bounds near 0 and 100.',
    controls: [
      choice('tooltip', 'Tooltip mode', 'always', ['auto', 'always', 'never']),
    ],
    render(target, { tooltip }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Gain'],
        ['min', '0'],
        ['max', '100'],
        ['value', '65'],
        ['tooltip', String(tooltip)],
        ['tooltip-format', 'Level: {value} ({percent})'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Gain'],
      ['min', '0'],
      ['max', '100'],
      ['value', '65'],
      ['tooltip', 'always'],
      ['tooltip-format', 'Level: {value} ({percent})'],
    ]),
);
