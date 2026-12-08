import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F06',
  'Server-driven galleries',
  'Items load from a service and reload when the filter changes.',
  {
    setup: ({ s, log, button, picture }) => {
      s.items = [];
      s.loadMore = async (offset, filter) => {
        log(`service: offset ${offset}, filter "${filter}"`);
        return {
          items: [1, 2, 3].map((n) => ({
            src: picture(`${filter || 'all'} ${offset + n}`, n * 70),
            title: `${filter || 'all'} ${offset + n}`,
          })),
          hasMore: offset < 6,
        };
      };
      button('Filter: coast', () => {
        s.filter = 'coast';
      });
      button('Filter: land', () => {
        s.filter = 'land';
      });
    },
    code: "s.items = [];\ns.loadMore = async (offset, filter) => { log(`service: offset ${offset}, filter \"${filter}\"`); return { items: [1, 2, 3].map((n) => ({ src: picture(`${filter || 'all'} ${offset + n}`, n * 70), title: `${filter || 'all'} ${offset + n}` })), hasMore: offset < 6 }; };\nbutton('Filter: coast', () => { s.filter = 'coast'; });\nbutton('Filter: land', () => { s.filter = 'land'; });",
  },
);
