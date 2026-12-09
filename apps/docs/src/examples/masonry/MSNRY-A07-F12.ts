import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F12',
  'Pluralisation and count messages',
  'Live-region messages that include counts use proper plural rules for the active locale (one, few, many, other, etc.).',
  {
    attributes: [['announce-changes', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [];
      button('1 item', () => {
        s.items = [{ id: 1, title: 'One', height: 60 }];
        log(s.text('kitItems', { count: 1 }));
      });
      button('5 items', () => {
        s.items = Array.from({ length: 5 }, (_, i) => ({
          id: i,
          title: `Item ${i}`,
          height: 60,
        }));
        log(s.text('kitItems', { count: 5 }));
      });
      button('In Spanish', () => {
        s.locale = 'es';
        log(s.text('kitItems', { count: 5 }));
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [];\nbutton('1 item', () => { s.items = [{ id: 1, title: 'One', height: 60 }]; log(s.text('kitItems', { count: 1 })); });\nbutton('5 items', () => { s.items = Array.from({ length: 5 }, (_, i) => ({ id: i, title: `Item ${i}`, height: 60 })); log(s.text('kitItems', { count: 5 })); });\nbutton('In Spanish', () => { s.locale = 'es'; log(s.text('kitItems', { count: 5 })); });",
  },
);
