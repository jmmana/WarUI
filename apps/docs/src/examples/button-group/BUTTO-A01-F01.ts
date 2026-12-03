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
    featureId: 'BUTTO-A01-F01',
    title: 'Joined buttons',
    description:
      'Buttons in a group share borders and only the outer corners are rounded.',
    expectedBehavior:
      'Toggling attached joins the buttons or separates them; hover and focus stay visible on the shared border.',
    controls: [
      check('attached', 'Attached', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        groupOf(doc, ['Day', 'Week', 'Month'], [
          ['label', 'Calendar view'],
          ['attached', String(values.attached)],
        ]),
      );
    },
  },
  (frame) => groupSource(frame, ['Day', 'Week', 'Month'], [['label', 'Calendar view'], ['attached', 'true']]),
);
