import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F21',
  title: 'Draggable target line',
  description: 'Draggable target line.',
  expectedBehavior: 'Drag the line; it snaps to fives between 20 and 90.',
  code: "  referenceLines: [{ id: 'goal', value: 70, draggable: true, snap: 5, min: 20, max: 90, label: { text: 'Drag me' } }], onEvent: 'war-reference-line-drag',",
  props: {
    referenceLines: [
      {
        id: 'goal',
        value: 70,
        draggable: true,
        snap: 5,
        min: 20,
        max: 90,
        label: { text: 'Drag me' },
      },
    ],
    onEvent: 'war-reference-line-drag',
  },
});
