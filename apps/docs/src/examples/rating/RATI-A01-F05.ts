import { ratingExample } from '../../lib/rating-example.js';
export default ratingExample(
  'RATI-A01-F05',
  'setValue and getValue',
  'setValue clamps into 0..max and getValue reads the current value.',
  [],
  [['default-value', '2']],
  {
    configure: () => [['default-value', '2']],
    wire(element, out) {
      const rating = element as unknown as {
        setValue(v: number): void;
        getValue(): number;
      };
      for (const value of [2, 3.5, 5, 10]) {
        const button = element.ownerDocument.createElement('button');
        button.textContent = `Set ${value}`;
        button.addEventListener('click', () => {
          rating.setValue(value);
          out(`getValue() = ${rating.getValue()}`);
        });
        element.after(button);
      }
    },
  },
);
