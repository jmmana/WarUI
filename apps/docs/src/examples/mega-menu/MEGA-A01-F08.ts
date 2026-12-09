import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F08',
  'Full-width and contained panels',
  'Opens panels at full width or aligned to the item, a container or the viewport, with maximum widths and edge handling. The anchor point is configurable.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Contained', () => {
        s.width = 'contained';
      });
      button('Full width', async () => {
        s.width = 'full';
        await s.updateComplete;
        log(
          'panel width ' +
            Math.round(
              s.shadowRoot!.querySelector('.panel')!.getBoundingClientRect()
                .width,
            ) +
            ' of ' +
            Math.round(s.getBoundingClientRect().width),
        );
      });
    },
    code: "s.open('products');\nbutton('Contained', () => { s.width = 'contained'; });\nbutton('Full width', async () => { s.width = 'full'; await s.updateComplete; log('panel width ' + Math.round(s.shadowRoot!.querySelector('.panel')!.getBoundingClientRect().width) + ' of ' + Math.round(s.getBoundingClientRect().width)); });",
  },
);
