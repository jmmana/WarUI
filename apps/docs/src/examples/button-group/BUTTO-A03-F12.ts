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
  ['Red', [['value', 'red']]],
  ['Green', [['value', 'green']]],
  ['Blue', [['value', 'blue']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F12',
    title: 'Group events',
    description:
      'The group emits select, change and action events with value and index, in a documented order.',
    expectedBehavior:
      'Clicking a button logs war-select first, then war-change-request/war-change or war-action.',
    controls: [
      choice('mode', 'Mode', 'multiple', ['action', 'single', 'multiple']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Colours'],
        ['mode', String(values.mode ?? 'multiple')],
      ]);
      logEvents(doc, target, group, ['war-select', 'war-action', 'war-change']);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Colours'],
      ['mode', 'multiple'],
    ]),
);
