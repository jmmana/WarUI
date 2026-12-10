import {
  warMegaMenuExample,
  key,
  focused,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F06',
  'Nested submenus',
  'Supports a second level inside the panel, such as a flyout beside a column or an inline expansion, with consistent pointer and keyboard behaviour. Depth can be limited.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Open the Storage submenu', async () => {
        (
          s.shadowRoot!.querySelector('[data-sub=Storage]') as HTMLElement
        ).click();
        await s.updateComplete;
        log(
          'sub items: ' +
            [...s.shadowRoot!.querySelectorAll('.sub .link')]
              .map((l) => l.textContent)
              .join(', '),
        );
      });
      button('Open it with ArrowRight', async () => {
        await key(s, '[data-sub=Storage]', 'ArrowRight');
        log('focus: ' + focused(s));
      });
      button('Back with ArrowLeft', async () => {
        await key(s, '.sub .link', 'ArrowLeft');
        log('focus: ' + focused(s));
      });
    },
    code: "s.open('products');\nbutton('Open the Storage submenu', async () => { (s.shadowRoot!.querySelector('[data-sub=Storage]') as HTMLElement).click(); await s.updateComplete; log('sub items: ' + [...s.shadowRoot!.querySelectorAll('.sub .link')].map((l) => l.textContent).join(', ')); });\nbutton('Open it with ArrowRight', async () => { await key(s, '[data-sub=Storage]', 'ArrowRight'); log('focus: ' + focused(s)); });\nbutton('Back with ArrowLeft', async () => { await key(s, '.sub .link', 'ArrowLeft'); log('focus: ' + focused(s)); });",
  },
);
