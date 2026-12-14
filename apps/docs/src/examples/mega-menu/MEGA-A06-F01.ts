import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F01',
  'Logo, brand and utility areas',
  'Places a logo, search, account, cart and language controls beside the bar with start and end slots, with spacing that adapts to the width. Slots are optional.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      s.append(
        el('span', 'Sign in', { slot: 'end' }),
        el('input', '', {
          slot: 'end',
          type: 'search',
          'aria-label': 'Search',
          placeholder: 'Search',
        }),
      );
      button('Read the areas', () =>
        log(
          `start: ${[...s.querySelectorAll('[slot=start]')].map((n) => n.textContent).join()}, end: ${s.querySelectorAll('[slot=end]').length} elements`,
        ),
      );
    },
    code: "s.append(el('span', 'Sign in', { slot: 'end' }), el('input', '', { slot: 'end', type: 'search', 'aria-label': 'Search', placeholder: 'Search' }));\nbutton('Read the areas', () => log(`start: ${[...s.querySelectorAll('[slot=start]')].map((n) => n.textContent).join()}, end: ${s.querySelectorAll('[slot=end]').length} elements`));",
  },
);
