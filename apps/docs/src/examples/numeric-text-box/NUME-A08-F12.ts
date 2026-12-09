import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A08-F12',
  'Token export and strict style policies',
  'Tokens export as CSS and apply without inline styles.',
  [
    ['label', 'Export'],
    ['value', '4'],
  ],
  (field) => {
    const out = field.ownerDocument.createElement('pre');
    out.textContent = (
      field as unknown as { exportTokens(): string }
    ).exportTokens();
    queueMicrotask(() => field.after(out));
  },
);
