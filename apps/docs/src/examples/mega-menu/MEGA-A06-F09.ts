import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F09',
  'Events and API',
  'Emits events for opening, closing, navigation, search and focus with item and cause, and exposes methods for common tasks, with a documented order. Payloads are typed.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const t of [
        'war-menu-open',
        'war-menu-close',
        'war-link-click',
        'war-menu-update',
      ])
        s.addEventListener(t, (e) =>
          log(t + ' ' + JSON.stringify((e as CustomEvent<object>).detail)),
        );
      button('open(products)', () => {
        s.open('products');
      });
      button('getState()', () => log(JSON.stringify(s.getState())));
      button('close', () => {
        s.closePanel();
      });
    },
    code: "for (const t of ['war-menu-open', 'war-menu-close', 'war-link-click', 'war-menu-update']) s.addEventListener(t, (e) => log(t + ' ' + JSON.stringify((e as CustomEvent<object>).detail)));\nbutton('open(products)', () => { s.open('products'); });\nbutton('getState()', () => log(JSON.stringify(s.getState())));\nbutton('close', () => { s.closePanel(); });",
  },
);
