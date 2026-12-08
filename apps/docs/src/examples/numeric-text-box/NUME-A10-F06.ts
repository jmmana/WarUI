import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A10-F06',
  'Forms and state integration',
  'Native validity API for form libraries.',
  [
    ['label', 'Required'],
    ['required', true],
    ['name', 'qty'],
  ],
  (field) => {
    queueMicrotask(() => {
      const button = field.ownerDocument.createElement('button');
      button.textContent = 'reportValidity()';
      button.addEventListener('click', () => {
        (field as unknown as { reportValidity(): boolean }).reportValidity();
      });
      field.after(button);
    });
  },
);
