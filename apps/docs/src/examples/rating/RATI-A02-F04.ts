import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F04',
  'Form reset workflow',
  'Reset returns the rating to 0 and war-change reports it.',
  [],
  [
    ['name', 'score'],
    ['default-value', '0'],
  ],
  {
    configure: (values) => [['name', 'score']],
    wire: (element, out) => {
      const form = element.ownerDocument.createElement('form');
      const reset = element.ownerDocument.createElement('button');
      reset.type = 'button';
      reset.textContent = 'Reset Rating';
      reset.addEventListener('click', () =>
        (element as unknown as { clear(): void }).clear(),
      );
      element.parentElement?.append(form, reset);
      out('Select a rating');
    },
  },
);
