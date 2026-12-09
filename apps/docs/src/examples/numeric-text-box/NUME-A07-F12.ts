import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A07-F12',
  'Descriptions of change over time',
  'The recent changes are summarized in words.',
  [
    ['label', 'Change me'],
    ['show-spinners', true],
    ['value', '3'],
  ],
  (field) => {
    const out = field.ownerDocument.createElement('p');
    field.addEventListener('war-change', () => {
      out.textContent = (
        field as unknown as { changeSummary: string }
      ).changeSummary;
    });
    queueMicrotask(() => field.after(out));
  },
);
