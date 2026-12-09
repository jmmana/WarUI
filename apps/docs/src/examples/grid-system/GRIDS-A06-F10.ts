import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F10',
  'Custom templates and slots',
  'Lets teams replace labels, tooltips, headers and empty states with their own markup through named slots while keeping behaviour. Defaults remain when slots are empty.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      button('Empty with a custom slot', async () => {
        s.replaceChildren();
        s.append(
          el('p', 'Nothing here yet. Add something.', { slot: 'empty' }),
        );
        await s.updateComplete;
        log('slot=empty content shown');
      });
      button('Restore', () => {
        s.replaceChildren(
          ...Array.from({ length: 6 }, (_, i) =>
            el('div', `Cell ${i + 1}`, { 'data-span': '4' }),
          ),
        );
      });
    },
    code: "button('Empty with a custom slot', async () => { s.replaceChildren(); s.append(el('p', 'Nothing here yet. Add something.', { slot: 'empty' })); await s.updateComplete; log('slot=empty content shown'); });\nbutton('Restore', () => { s.replaceChildren(...Array.from({ length: 6 }, (_, i) => el('div', `Cell ${i + 1}`, { 'data-span': '4' }))); });",
  },
);
