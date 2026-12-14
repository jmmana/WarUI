import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F05',
  'Recent and frequent links',
  'Shows links the user visited recently or often, remembered locally, with a clear option and a limit, in a dedicated area or panel. Nothing leaves the device.',
  {
    attributes: [
      ['track-usage', ''],
      ['show-recent', ''],
      ['persist-key', 'demo-mega-recent'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Use Servers', async () => {
        s.open('products');
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement
        ).click();
        await s.updateComplete;
        log(
          'recent: ' +
            s
              .recentLinks()
              .map((r) => r.label)
              .join(', '),
        );
      });
      button('Use Guides', async () => {
        s.open('docs');
        await s.updateComplete;
        (
          s.shadowRoot!.querySelector('[data-link=Guides]') as HTMLElement
        ).click();
        await s.updateComplete;
        log(
          'recent: ' +
            s
              .recentLinks()
              .map((r) => r.label)
              .join(', '),
        );
      });
    },
    code: "button('Use Servers', async () => { s.open('products'); await s.updateComplete; (s.shadowRoot!.querySelector('[data-link=Servers]') as HTMLElement).click(); await s.updateComplete; log('recent: ' + s.recentLinks().map((r) => r.label).join(', ')); });\nbutton('Use Guides', async () => { s.open('docs'); await s.updateComplete; (s.shadowRoot!.querySelector('[data-link=Guides]') as HTMLElement).click(); await s.updateComplete; log('recent: ' + s.recentLinks().map((r) => r.label).join(', ')); });",
  },
);
