import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F05',
  'Icons, badges and descriptions',
  'Shows icons, short descriptions and badges such as new or beta on links, with consistent alignment and optional hiding on small screens. Badges follow tokens.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Read icons, badges, descriptions', async () => {
        await s.updateComplete;
        const links = [...s.shadowRoot!.querySelectorAll('.link')];
        log(
          `${links.filter((l) => l.querySelector('.badge')).length} badge, ${links.filter((l) => l.querySelector('small')).length} descriptions, ${links.filter((l) => l.firstElementChild?.getAttribute('aria-hidden')).length} icons`,
        );
      });
    },
    code: "s.open('products');\nbutton('Read icons, badges, descriptions', async () => { await s.updateComplete; const links = [...s.shadowRoot!.querySelectorAll('.link')]; log(`${links.filter((l) => l.querySelector('.badge')).length} badge, ${links.filter((l) => l.querySelector('small')).length} descriptions, ${links.filter((l) => l.firstElementChild?.getAttribute('aria-hidden')).length} icons`); });",
  },
);
