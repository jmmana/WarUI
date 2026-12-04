import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F07',
  'Native form participation and reset',
  'Submits the selected rating in FormData and resets cleanly on form reset.',
  [],
  [
    ['name', 'rating'],
    ['default-value', '0'],
  ],
  {
    configure: () => [
      ['name', 'rating'],
      ['default-value', '0'],
    ],
    wire: (element, out) => {
      const doc = element.ownerDocument;
      const form = doc.createElement('form');
      const reset = doc.createElement('button');
      reset.type = 'reset';
      reset.textContent = 'Reset Form';
      element.replaceWith(form);
      form.append(element, reset);
      const show = () =>
        out(`rating = ${String(new FormData(form).get('rating'))}`);
      element.addEventListener('war-change', show);
      form.addEventListener('reset', () => queueMicrotask(show));
      show();
    },
  },
);
