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
  ['Copy', [['tooltip', 'Copy to the clipboard']]],
  ['Paste', [['tooltip', 'Paste from the clipboard']]],
  [
    'Delete',
    [
      ['tooltip', 'Not available: nothing selected'],
      ['disabled', true],
    ],
  ],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F03',
    title: 'Tooltips and hints',
    description:
      'Each button can carry a tooltip, also when it is disabled. The delay is configurable.',
    expectedBehavior:
      'Hovering or focusing a button shows its tooltip after the delay; Escape dismisses it; touch shows none.',
    controls: [choice('delay', 'Delay (ms)', '300', ['0', '300', '1000'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Clipboard'],
        ['tooltip-delay', String(values.delay ?? '300')],
      ]);
      target.append(group);
      target.style.paddingBlockStart = '2.5rem';
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Clipboard'],
      ['tooltip-delay', '300'],
    ]),
);
