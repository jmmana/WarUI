import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A02-F12',
  'Placeholder and fallback content',
  'A fallback replaces a broken image, otherwise a message.',
  {
    setup: ({ s, button }) => {
      const good = s.afterSrc;
      button('Break with fallback', () => {
        s.fallback = good;
        s.beforeSrc = 'missing-a.png';
      });
      button('Break without', () => {
        s.fallback = '';
        s.beforeSrc = 'missing-b.png';
      });
      button('Empty', () => {
        s.beforeSrc = s.afterSrc = '';
      });
    },
    code: "const good = s.afterSrc;\nbutton('Break with fallback', () => { s.fallback = good; s.beforeSrc = 'missing-a.png'; });\nbutton('Break without', () => { s.fallback = ''; s.beforeSrc = 'missing-b.png'; });\nbutton('Empty', () => { s.beforeSrc = s.afterSrc = ''; });",
  },
);
