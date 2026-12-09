import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F04',
  'Bidirectional text inside items',
  'Items may contain mixed LTR and RTL text; the masonry does not impose a direction on the content and isolates each item\u2019s directionality correctly.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        {
          id: 1,
          title: 'Order #1042 — مرحبا بالعالم',
          body: 'Mixed text: price 25 USD and نص عربي.',
          height: 100,
        },
        {
          id: 2,
          title: 'עברית with English',
          body: 'Neutral characters stay in place.',
          height: 100,
        },
      ];
      button('Isolate each item', () => {
        s.bidi = 'isolate';
      });
      button('Bidi off', () => {
        s.bidi = 'off';
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, title: 'Order #1042 \u2014 \u0645\u0631\u062d\u0628\u0627 \u0628\u0627\u0644\u0639\u0627\u0644\u0645', body: 'Mixed text: price 25 USD and \u0646\u0635 \u0639\u0631\u0628\u064a.', height: 100 }, { id: 2, title: '\u05e2\u05d1\u05e8\u05d9\u05ea with English', body: 'Neutral characters stay in place.', height: 100 }];\nbutton('Isolate each item', () => { s.bidi = 'isolate'; });\nbutton('Bidi off', () => { s.bidi = 'off'; });",
  },
);
