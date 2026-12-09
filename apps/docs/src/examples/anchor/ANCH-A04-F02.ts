import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F02',
  'Titles, header and footer slots',
  'A heading and header and footer slots surround the list.',
  {
    setup: ({ d, el }) => {
      d.heading = 'Guide';
      d.append(
        el('small', 'Version 2', { slot: 'header' }),
        el('a', 'Edit this page', { slot: 'footer', href: '#edit' }),
      );
    },
    code: "d.heading = 'Guide';\nd.append(el('small', 'Version 2', { slot: 'header' }), el('a', 'Edit this page', { slot: 'footer', href: '#edit' }));",
  },
);
