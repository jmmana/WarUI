import { ratingExample } from '../../lib/rating-example.js';
export default ratingExample(
  'RATI-A01-F01',
  'Controlled and uncontrolled value',
  'Clicking or calling setValue updates the value and logs war-change with value and previousValue.',
  [],
  [['default-value', '3']],
  {
    configure: () => [['default-value', '3']],
    wire(element) {
      const button = element.ownerDocument.createElement('button');
      button.textContent = 'Set Value 4';
      button.addEventListener('click', () =>
        (element as unknown as { setValue(v: number): void }).setValue(4),
      );
      element.after(button);
    },
  },
);
