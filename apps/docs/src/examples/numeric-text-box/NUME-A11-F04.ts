import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A11-F04',
  'Memory and cleanup',
  'destroy() releases timers and observers.',
  [
    ['label', 'Cleanup'],
    ['live-update', true],
    ['debounce', '300'],
    ['value', '1'],
  ],
  (field) => {
    queueMicrotask(() => {
      const button = field.ownerDocument.createElement('button');
      button.textContent = 'destroy()';
      button.addEventListener('click', () => {
        (field as unknown as { destroy(): void }).destroy();
      });
      field.after(button);
    });
  },
);
