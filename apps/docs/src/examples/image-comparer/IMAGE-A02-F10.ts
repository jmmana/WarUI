import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A02-F10',
  'Video and animated sources',
  'Videos and animated images can be compared; videos play muted in a loop.',
  {
    setup: ({ s, button }) => {
      s.beforeSrc = s.afterSrc =
        'data:image/svg+xml,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 50"><circle cx="10" cy="25" r="8" fill="tomato"><animate attributeName="cx" values="10;70;10" dur="2s" repeatCount="indefinite"/></circle></svg>',
        );
      s.adjust = '';
      button('Grey one side', () => {
        s.mode = 'side';
      });
    },
    code: 's.beforeSrc = s.afterSrc = \'data:image/svg+xml,\' + encodeURIComponent(\'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 50"><circle cx="10" cy="25" r="8" fill="tomato"><animate attributeName="cx" values="10;70;10" dur="2s" repeatCount="indefinite"/></circle></svg>\');\ns.adjust = \'\';\nbutton(\'Grey one side\', () => { s.mode = \'side\'; });',
  },
);
