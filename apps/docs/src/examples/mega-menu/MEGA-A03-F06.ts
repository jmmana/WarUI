import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F06',
  'Disclosure and menu patterns choice',
  'Lets the host choose between the disclosure pattern, where panels are regions of links, and the menu pattern for application menus, with matching roles and keys. The default suits website navigation.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const p of ['disclosure', 'menu'] as const)
        button(p, async () => {
          s.pattern = p;
          s.open('products');
          await s.updateComplete;
          const t = s.shadowRoot!.querySelector('[data-id=products]')!;
          log(
            `${p}: bar role ${s.shadowRoot!.querySelector('.items')?.getAttribute('role')}, trigger role ${t.getAttribute('role')}, haspopup ${t.getAttribute('aria-haspopup')}, panel role ${s.shadowRoot!.querySelector('.panel')?.getAttribute('role')}`,
          );
        });
    },
    code: "for (const p of ['disclosure', 'menu'] as const) button(p, async () => { s.pattern = p; s.open('products'); await s.updateComplete; const t = s.shadowRoot!.querySelector('[data-id=products]')!; log(`${p}: bar role ${s.shadowRoot!.querySelector('.items')?.getAttribute('role')}, trigger role ${t.getAttribute('role')}, haspopup ${t.getAttribute('aria-haspopup')}, panel role ${s.shadowRoot!.querySelector('.panel')?.getAttribute('role')}`); });",
  },
);
