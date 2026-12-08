import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A11-F07',
  'Error boundaries and recovery',
  'A throwing parser shows an error, and retry() recovers.',
  [['label', 'Broken parser']],
  (field) => {
    Object.assign(field, {
      parser: () => {
        throw new Error('The parser failed');
      },
    });
    queueMicrotask(() => {
      const button = field.ownerDocument.createElement('button');
      button.textContent = 'fix and retry()';
      button.addEventListener('click', () => {
        Object.assign(field, { parser: undefined });
        (field as unknown as { retry(): void }).retry();
      });
      field.after(button);
    });
  },
);
