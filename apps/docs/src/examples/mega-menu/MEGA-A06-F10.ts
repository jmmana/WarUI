import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F10',
  'Breadcrumb and page context',
  'Shares the current location with a breadcrumb or page title component, and highlights the same path in the menu, from one definition. The two stay in sync.',
  {
    attributes: [['show-trail', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Current page: /servers', async () => {
        s.currentHref = '/servers';
        await s.updateComplete;
        log('trail: ' + s.getTrail().join(' > '));
      });
      button('Current page: /guides', async () => {
        s.currentHref = '/guides';
        await s.updateComplete;
        log('trail: ' + s.getTrail().join(' > '));
      });
    },
    code: "button('Current page: /servers', async () => { s.currentHref = '/servers'; await s.updateComplete; log('trail: ' + s.getTrail().join(' > ')); });\nbutton('Current page: /guides', async () => { s.currentHref = '/guides'; await s.updateComplete; log('trail: ' + s.getTrail().join(' > ')); });",
  },
);
