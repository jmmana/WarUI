import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F08',
  'Search inside the mobile menu',
  'Adds a search field at the top of the mobile menu that filters links across levels and jumps to results, with a clear and a recent list. It uses the same data.',
  {
    attributes: [
      ['searchable', ''],
      ['collapse-below', '99999'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Open the menu and search "data"', async () => {
        await wait(60);
        s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click();
        await s.updateComplete;
        const input =
          s.shadowRoot!.querySelector<HTMLInputElement>('.drawer .search')!;
        input.value = 'data';
        input.dispatchEvent(new Event('input'));
        await s.updateComplete;
        log(
          'search box in the mobile menu: ' +
            Boolean(input) +
            '; matches ' +
            s
              .setSearch('data')
              .map((l) => l.label)
              .join(', '),
        );
      });
    },
    code: "button('Open the menu and search \"data\"', async () => { await wait(60); s.shadowRoot!.querySelector<HTMLElement>('.burger')!.click(); await s.updateComplete; const input = s.shadowRoot!.querySelector<HTMLInputElement>('.drawer .search')!; input.value = 'data'; input.dispatchEvent(new Event('input')); await s.updateComplete; log('search box in the mobile menu: ' + Boolean(input) + '; matches ' + s.setSearch('data').map((l) => l.label).join(', ')); });",
  },
);
