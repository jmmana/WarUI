import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F09',
  'Analytics-free click hooks',
  'Reports clicks, opens and searches to the host through events so it can build its own measurement, while the library sends nothing anywhere. The payload names the item and path.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-link-click', (e) =>
        log(
          'war-link-click ' + JSON.stringify((e as CustomEvent<object>).detail),
        ),
      );
      button('Click a link', async () => {
        s.open('products');
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement
        ).click();
      });
      log('The element only dispatches events; nothing is sent anywhere.');
    },
    code: "s.addEventListener('war-link-click', (e) => log('war-link-click ' + JSON.stringify((e as CustomEvent<object>).detail)));\nbutton('Click a link', async () => { s.open('products'); await s.updateComplete; (s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement).click(); });\nlog('The element only dispatches events; nothing is sent anywhere.');",
  },
);
