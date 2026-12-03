import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F05',
    title: 'Toast and live notification',
    description:
      'A stacked toast appears in a corner of the page in addition to the button state; position is data.',
    expectedBehavior:
      'Click several times and buttons: toasts stack at the chosen position (max five).',
    controls: [
      choice('position', 'Position', 'bottom-end', [
        'top-start',
        'top',
        'top-end',
        'bottom-start',
        'bottom',
        'bottom-end',
      ]),
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['toast', String(state.position)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['toast', 'bottom-end'],
    ]),
);
