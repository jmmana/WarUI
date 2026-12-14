import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F12',
  'Current page and trail marking',
  'Marks the active item and its parents from the current address, with options for exact or partial matches, so users see where they are. The mark follows route changes.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.showTrail = true;
      for (const href of ['/', '/servers', '/guides', '/nowhere'])
        button(href, async () => {
          s.currentHref = href;
          await s.updateComplete;
          log(`${href}: trail ${JSON.stringify(s.getTrail())}`);
        });
    },
    code: "s.showTrail = true;\nfor (const href of ['/', '/servers', '/guides', '/nowhere']) button(href, async () => { s.currentHref = href; await s.updateComplete; log(`${href}: trail ${JSON.stringify(s.getTrail())}`); });",
  },
);
