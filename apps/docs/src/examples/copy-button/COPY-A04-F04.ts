import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F04',
    title: 'Auto-clear clipboard timer',
    description:
      'Clears the clipboard after a configurable delay for secrets where permitted and displays a live countdown.',
    expectedBehavior:
      'Click Copy: a countdown appears next to the button and clears the clipboard when it reaches zero, unless the clipboard content changed.',
    controls: [
      choice('clearAfter', 'Clear after (ms)', '5000', [
        '3000',
        '5000',
        '10000',
      ]),
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy one-time code', [
        ['value', 'OTP-842-919'],
        ['clear-after', String(state.clearAfter)],
        ['sensitive', true],
      ]);
      const clearLog = target.ownerDocument.createElement('p');
      clearLog.textContent = 'Waiting for copy...';
      el.addEventListener('war-copy-clear', (event) => {
        const detail = (
          event as CustomEvent<{ cleared: boolean; reason?: string }>
        ).detail;
        clearLog.textContent = detail.cleared
          ? 'Clipboard cleared automatically.'
          : `Auto-clear not executed (${detail.reason ?? 'unknown'}).`;
      });
      target.append(clearLog);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy one-time code', [
      ['value', 'OTP-842-919'],
      ['clear-after', '5000'],
      ['sensitive', true],
    ]),
);
