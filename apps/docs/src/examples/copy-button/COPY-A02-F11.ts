import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F11',
    title: 'Reset and re-arm',
    description:
      'reset() clears the feedback state; changing the value re-arms the button; the state attribute is exposed.',
    expectedBehavior:
      'Click to copy, then press Reset or change the text: the button returns to idle.',
    controls: [],
    render(target) {
      const el = copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['success-duration', '0'],
      ]);
      const reset = target.ownerDocument.createElement('button');
      reset.textContent = 'Reset';
      reset.addEventListener('click', () =>
        (el as unknown as { reset(o?: object): void }).reset(),
      );
      target.append(reset);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['success-duration', '0'],
    ]),
);
