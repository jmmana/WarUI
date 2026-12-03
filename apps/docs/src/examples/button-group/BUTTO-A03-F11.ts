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
  ['Archive', [['undo', 'Archived']]],
  ['Delete', [['undo', 'Deleted']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F11',
    title: 'Confirmation with undo',
    description:
      'The action applies at once and the group offers Undo for a time; the host reverts it.',
    expectedBehavior:
      'Archive shows "Archived" with an Undo button for four seconds; Undo emits war-undo.',
    controls: [
      choice('duration', 'Duration (ms)', '4000', ['2000', '4000', '8000']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Message'],
        ['undo-duration', String(values.duration ?? '4000')],
      ]);
      logEvents(doc, target, group, [
        'war-action',
        'war-undo',
        'war-undo-expire',
      ]);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Message'],
      ['undo-duration', '4000'],
    ]),
);
