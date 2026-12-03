import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F06',
    title: 'Counter of copies',
    description:
      'Shows how many times the value was copied in this page view. Nothing is stored.',
    expectedBehavior: 'Click: the counter increases. The reset link zeroes it.',
    controls: [],
    render(target) {
      const el = copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['show-count', true],
      ]);
      const reset = target.ownerDocument.createElement('button');
      reset.textContent = 'Reset counter';
      reset.addEventListener('click', () =>
        (el as unknown as { reset(o?: object): void }).reset({ count: true }),
      );
      target.append(reset);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['show-count', true],
    ]),
);
