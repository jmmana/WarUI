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
  ['Bold', [['value', 'bold']]],
  ['Italic', [['value', 'italic']]],
  ['Underline', [['value', 'underline']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F01',
    title: 'Disabled and read-only states',
    description:
      'Disable the whole group, or make it read-only so it shows its state but ignores clicks.',
    expectedBehavior:
      'Disabled shows the reason and blocks every button; read-only keeps focus and reports war-blocked.',
    controls: [
      check('disabled', 'Disabled', false),
      check('readonly', 'Read only', false),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Text style'],
        ['mode', 'single'],
        ['value', 'bold'],
        ['disabled-reason', 'Editing is locked'],
        ...when('disabled', values.disabled === true),
        ...when('readonly', values.readonly === true),
      ]);
      logEvents(doc, target, group, ['war-change', 'war-blocked']);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Text style'],
      ['mode', 'single'],
      ['value', 'bold'],
      ['disabled-reason', 'Editing is locked'],
      ['disabled', true],
    ]),
);
