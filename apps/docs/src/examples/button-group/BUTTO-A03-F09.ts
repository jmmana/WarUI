import {
  buttonGroupExample,
  check,
  choice,
  logEvents,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  [
    'Bold',
    [
      ['pressed', 'false'],
      ['value', 'bold'],
    ],
  ],
  [
    'Italic',
    [
      ['pressed', 'true'],
      ['value', 'italic'],
    ],
  ],
  [
    'Underline',
    [
      ['pressed', 'false'],
      ['value', 'underline'],
    ],
  ],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F09',
    title: 'Toggle buttons with pressed state',
    description:
      'Buttons with a pressed attribute toggle on their own, like Bold and Italic in an editor toolbar.',
    expectedBehavior:
      'Each click flips aria-pressed on that button only; the read-out lists the pressed ones.',
    controls: [check('attached', 'Attached', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Text formatting'],
        ['attached', values.attached === true ? 'true' : 'false'],
      ]);
      logEvents(doc, target, group, ['war-toggle']);
    },
  },
  (frame) => richSource(frame, buttons, [['label', 'Text formatting']]),
);
