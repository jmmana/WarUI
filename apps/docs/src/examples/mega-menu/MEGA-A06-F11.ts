import { warMegaMenuExample, sample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F11',
  'Multiple menus on one page',
  'Supports several menus, such as a header, a footer and a side menu, each with its own state and region, and keeps unique identifiers and focus rules. Open panels do not clash.',
  {
    setup: async (demo) => {
      const { s, log, button, make } = demo;
      const second = make();
      second.items = sample().slice(0, 3);
      button('Open the first', () => {
        s.open('products');
        log(`first: ${s.value || '-'}, second: ${second.value || '-'}`);
      });
      button('Open the second', () => {
        second.open('products');
        log(`first: ${s.value || '-'}, second: ${second.value || '-'}`);
      });
    },
    code: "const second = make();\nsecond.items = sample().slice(0, 3);\nbutton('Open the first', () => { s.open('products'); log(`first: ${s.value || '-'}, second: ${second.value || '-'}`); });\nbutton('Open the second', () => { second.open('products'); log(`first: ${s.value || '-'}, second: ${second.value || '-'}`); });",
  },
);
