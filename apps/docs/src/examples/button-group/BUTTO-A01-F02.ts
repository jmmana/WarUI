import {
  buttonGroup,
  buttonGroupExample,
  check,
  choice,
  groupButton,
  groupOf,
  groupSource,
  when,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A01-F02',
    title: 'Horizontal and vertical orientation',
    description:
      'A group lays its buttons in a row or in a column with matching corner rules.',
    expectedBehavior:
      'Switching the orientation re-arranges the buttons at once and rounds only the outer corners.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', ['horizontal', 'vertical']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        groupOf(doc, ['Top', 'Middle', 'Bottom'], [
          ['label', 'Alignment'],
          ['orientation', String(values.orientation)],
        ]),
      );
    },
  },
  (frame) => groupSource(frame, ['Top', 'Middle', 'Bottom'], [['label', 'Alignment'], ['orientation', 'horizontal']]),
);
