import { warMegaMenuExample, sample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A08-F10',
  'Custom templates and slots',
  'Lets teams replace labels, tooltips, headers and empty states with their own markup through named slots while keeping behaviour. Defaults remain when slots are empty.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      button('Empty with a custom slot', async () => {
        s.items = [];
        s.append(
          el('p', 'Nothing here yet. Add something.', { slot: 'empty' }),
        );
        await s.updateComplete;
        log('slot=empty content shown');
      });
      button('Restore', () => {
        s.items = sample();
      });
    },
    code: "button('Empty with a custom slot', async () => { s.items = []; s.append(el('p', 'Nothing here yet. Add something.', { slot: 'empty' })); await s.updateComplete; log('slot=empty content shown'); });\nbutton('Restore', () => { s.items = sample(); });",
  },
);
