import { WarUIConfig } from '@warlockcode/warui';
import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F09',
  'Global WarUIConfig defaults',
  'Global density and strings reach every menu at once; an instance value always wins.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const second = el('war-context-menu') as typeof menu;
      second.items = menu.items;
      second.append(
        el('div', 'Second menu area', { slot: 'trigger', tabindex: '0' }),
      );
      stage.append(second);
      const density = el('select', '', {
        'aria-label': 'Provider density',
      }) as HTMLSelectElement;
      for (const value of ['comfortable', 'compact', 'spacious'])
        density.append(el('option', value, { value }));
      density.addEventListener('change', () => {
        WarUIConfig.set({ density: density.value as 'compact' });
        void Promise.all([menu.updateComplete, second.updateComplete]).then(
          () =>
            log(
              `first: ${menu.shadowRoot!.querySelector('[part="panel"]')!.getAttribute('data-density')}, second: ${second.shadowRoot!.querySelector('[part="panel"]')!.getAttribute('data-density')}`,
            ),
        );
      });
      button('first menu overrides: spacious', () => {
        menu.density = 'spacious';
      });
      stage.append(density);
    },
    code: "WarUIConfig.set({ density: 'compact' });\\nmenu.density = 'spacious'; // instance value wins",
  },
);
