import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F10',
  'Dynamic and infinite sets',
  'New slides arrive as you near the end.',
  {
    setup: ({ s, log, button, picture }) => {
      let batch = 0;
      s.hasMore = true;
      s.loadMore = async (offset) => {
        batch += 1;
        log(`loading from ${offset}`);
        return {
          items: [1, 2].map((n) => ({
            src: picture(`Loaded ${batch}.${n}`, batch * 90 + n * 30),
            title: `Loaded ${batch}.${n}`,
          })),
          hasMore: batch < 3,
        };
      };
      button('Jump to last', () => {
        s.open();
        s.goTo(s.items.length - 1);
      });
      button('appendItems()', () =>
        s.appendItems([{ src: picture('Appended', 5), title: 'Appended' }]),
      );
    },
    code: "let batch = 0;\ns.hasMore = true;\ns.loadMore = async (offset) => { batch += 1; log(`loading from ${offset}`); return { items: [1, 2].map((n) => ({ src: picture(`Loaded ${batch}.${n}`, batch * 90 + n * 30), title: `Loaded ${batch}.${n}` })), hasMore: batch < 3 }; };\nbutton('Jump to last', () => { s.open(); s.goTo(s.items.length - 1); });\nbutton('appendItems()', () => s.appendItems([{ src: picture('Appended', 5), title: 'Appended' }]));",
  },
);
