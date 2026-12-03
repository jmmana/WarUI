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
    '\u2212',
    [
      ['repeat', true],
      ['label', 'Decrease'],
    ],
  ],
  [
    '+',
    [
      ['repeat', true],
      ['label', 'Increase'],
    ],
  ],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F08',
    title: 'Long press and repeat',
    description:
      'Hold a repeat button to repeat its action after a delay, like a stepper. Release stops it.',
    expectedBehavior:
      'Holding + or - changes the counter repeatedly; a short press changes it once.',
    controls: [
      choice('interval', 'Interval (ms)', '100', ['50', '100', '300']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Stepper'],
        ['repeat-delay', '400'],
        ['repeat-interval', String(values.interval ?? '100')],
      ]);
      const out = doc.createElement('output');
      let count = 0;
      out.textContent = 'Count: 0';
      group.addEventListener('war-action', (event) => {
        const index = (event as CustomEvent<{ index: number }>).detail.index;
        count += index === 1 ? 1 : -1;
        out.textContent = `Count: ${count}`;
      });
      target.append(group, out);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Stepper'],
      ['repeat-delay', '400'],
      ['repeat-interval', '100'],
    ]),
);
