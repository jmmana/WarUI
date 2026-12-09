import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F07',
  'Personalised ordering',
  'Orders items or sections by usage or by a host rule, such as frequent first, with a stable fallback order and a reset, so menus fit each user. Changes can be explained.',
  {
    attributes: [
      ['track-usage', ''],
      ['order-by', 'frequent'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.persistKey = 'demo-mega-order';
      const order = () => s.model.map((i) => i.label).join(' > ');
      log(order());
      button('Use Docs links 3 times', async () => {
        for (let i = 0; i < 3; i++) {
          s.open('docs');
          await s.updateComplete;
          (
            s.shadowRoot!.querySelector('[data-link=Guides]') as HTMLElement
          ).click();
          await s.updateComplete;
        }
        log(order());
      });
      button('Source order', () => {
        s.orderBy = 'source';
        log(order());
      });
    },
    code: "s.persistKey = 'demo-mega-order';\nconst order = () => s.model.map((i) => i.label).join(' > ');\nlog(order());\nbutton('Use Docs links 3 times', async () => { for (let i = 0; i < 3; i++) { s.open('docs'); await s.updateComplete; (s.shadowRoot!.querySelector('[data-link=Guides]') as HTMLElement).click(); await s.updateComplete; } log(order()); });\nbutton('Source order', () => { s.orderBy = 'source'; log(order()); });",
  },
);
