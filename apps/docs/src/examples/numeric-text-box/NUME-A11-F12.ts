import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A11-F12',
  'Visual regression and diagnostics',
  'Reference states and configuration diagnostics.',
  [
    ['label', 'Diagnostics'],
    ['min', '5'],
    ['max', '1'],
  ],
  (field) => {
    const out = field.ownerDocument.createElement('pre');
    out.textContent =
      (field as unknown as { diagnostics(): string[] })
        .diagnostics()
        .join('\n') || 'No problems.';
    queueMicrotask(() => field.after(out));
  },
);
