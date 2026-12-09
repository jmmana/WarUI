import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A03-F03',
  'Before and after labels',
  'Labels name each side.',
  {
    attributes: [
      ['before-label', 'Day'],
      ['after-label', 'Night'],
    ],
    setup: ({ s, button }) => {
      button('Rename', () => {
        s.beforeLabel = 'Raw';
        s.afterLabel = 'Retouched';
      });
    },
    code: "button('Rename', () => { s.beforeLabel = 'Raw'; s.afterLabel = 'Retouched'; });",
  },
);
