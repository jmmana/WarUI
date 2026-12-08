import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A02-F04',
    title: 'Jump to page input',
    description:
      'A field to type a page number. Enter or Go confirms; invalid numbers show an error.',
    expectedBehavior:
      'Typing 7 and pressing Enter goes to page 7; 99 is rejected with a message.',
    controls: [
      { name: 'jumper', label: 'Show jumper', type: 'checkbox', default: true },
    ],
    render(target, values) {
      dataPager(target, [
        ['total', '95'],
        ...(values.jumper ? ([['jumper', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['jumper', true],
    ]),
);
