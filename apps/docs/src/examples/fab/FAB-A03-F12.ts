import {
  check,
  choice,
  fabExample,
  mountStage,
  placedSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A03-F12',
    title: 'Print and hidden states',
    description:
      'A positioned FAB is hidden when printing and when the page runs inside a frame. print-hidden=print limits it to printing and print-hidden=false turns the rule off.',
    expectedBehavior:
      'Use the browser print preview: the FAB disappears unless print-hidden is false.',
    controls: [
      choice('print-hidden', 'Print rule', 'all', ['all', 'print', 'false']),
    ],
    render(target, values) {
      mountStage(target, [
        ['position', 'bottom-end'],
        ['print-hidden', String(values['print-hidden'])],
      ]);
    },
  },
  (frame) =>
    placedSource(frame, [
      ['position', 'bottom-end'],
      ['print-hidden', 'print'],
    ]),
);
