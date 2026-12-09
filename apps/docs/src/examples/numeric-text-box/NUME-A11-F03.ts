import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A11-F03',
  'Incremental updates and animation',
  'Streamed values apply smoothly and can pause.',
  [
    ['label', 'Live value'],
    ['animate', true],
    ['motion', 'full'],
    ['value', '0'],
  ],
  (field) => {
    queueMicrotask(() => {
      const button = field.ownerDocument.createElement('button');
      button.textContent = 'pushUpdate(random)';
      button.addEventListener('click', () => {
        (field as unknown as { pushUpdate(v: number): void }).pushUpdate(
          Math.round(Math.random() * 1000),
        );
      });
      field.after(button);
    });
  },
);
