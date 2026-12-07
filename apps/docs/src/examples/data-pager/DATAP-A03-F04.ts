import {
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A03-F04',
    title: 'Loading and busy indicators',
    description:
      'A spinner shows while a page loads and controls can be disabled; the width does not jump.',
    expectedBehavior:
      'Clicking Next shows the spinner for a moment and disables the buttons when the rule is on.',
    controls: [
      {
        name: 'disable',
        label: 'Disable controls while loading',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', '95'],
        ['server', true],
        ['busy-indicator', true],
        ...(values.disable ? ([['loading-disables', true]] as const) : []),
      ]);
      pager.addEventListener('war-page-changed', (event: Event) => {
        const { requestId } = (event as CustomEvent).detail;
        setTimeout(() => pager.complete(requestId), 1200);
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '95'],
      ['server', true],
      ['busy-indicator', true],
      ['loading-disables', true],
    ]),
);
