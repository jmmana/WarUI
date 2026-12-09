import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F04',
  'Live region updates for dynamic changes',
  'A polite or assertive live region announces when the number of visible items changes due to filtering, sorting or loading, so screen-reader users stay informed.',
  {
    attributes: [['announce-changes', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [{ id: 1, title: 'One', height: 70 }];
      let n = 2;
      s.addEventListener('war-announce', (e) =>
        log('announced: ' + (e as CustomEvent).detail.message),
      );
      button('Add an item', () => {
        s.items = [...s.items, { id: n, title: `Item ${n}`, height: 70 }];
        n++;
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, title: 'One', height: 70 }];\nlet n = 2;\ns.addEventListener('war-announce', (e) => log('announced: ' + (e as CustomEvent).detail.message));\nbutton('Add an item', () => { s.items = [...s.items, { id: n, title: `Item ${n}`, height: 70 }]; n++; });",
  },
);
