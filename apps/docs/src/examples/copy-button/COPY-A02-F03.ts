import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F03',
    title: 'Failure and fallback handling',
    description:
      'When the clipboard is blocked the button shows an error and offers a pre-selected text field so the user can press Ctrl+C.',
    expectedBehavior:
      'Click: with the clipboard blocked the error state shows and a selected field appears; Escape closes it.',
    controls: [],
    render(target) {
      const el = copyButton(target, 'Copy (clipboard blocked)', [
        ['value', 'WARUI-2026-LAUNCH'],
      ]);
      el.clipboard = {
        writeText: () =>
          Promise.reject(
            Object.assign(new Error('blocked'), { name: 'NotAllowedError' }),
          ),
      };
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy (clipboard blocked)', [
      ['value', 'WARUI-2026-LAUNCH'],
    ]),
);
