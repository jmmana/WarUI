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
  ['Rename'],
  [
    'Delete',
    [
      ['confirm', 'Delete the file?'],
      ['confirm-label', 'Delete'],
    ],
  ],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F06',
    title: 'Confirm actions',
    description:
      'A risky button asks first, inline below the group or in a popover. Cancel is the default focus.',
    expectedBehavior:
      'Delete asks "Delete the file?"; Confirm acts, Cancel or Escape dismisses without acting.',
    controls: [choice('mode', 'Prompt', 'inline', ['inline', 'popover'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'File'],
        ['confirm-mode', String(values.mode ?? 'inline')],
      ]);
      logEvents(doc, target, group, ['war-confirm', 'war-action']);
      target.style.minBlockSize = '8rem';
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'File'],
      ['confirm-mode', 'inline'],
    ]),
);
