import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F07',
  'Error boundaries and recovery',
  'A failing service shows an error state with retry.',
  {
    setup: ({ s, button, picture }) => {
      let fail = true;
      s.items = [];
      s.loadMore = async () => {
        if (fail) {
          fail = false;
          throw new Error('service unavailable');
        }
        return {
          items: [{ src: picture('Recovered', 80), title: 'Recovered' }],
          hasMore: false,
        };
      };
      button('retry()', () => s.retry());
    },
    code: "let fail = true;\ns.items = [];\ns.loadMore = async () => { if (fail) { fail = false; throw new Error('service unavailable'); } return { items: [{ src: picture('Recovered', 80), title: 'Recovered' }], hasMore: false }; };\nbutton('retry()', () => s.retry());",
  },
);
