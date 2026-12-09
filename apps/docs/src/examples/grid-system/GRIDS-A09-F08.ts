import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F08',
  'Empty, loading and invalid data states',
  'Shows designed states for no data, loading, partial data and invalid values such as negative or missing numbers, with custom content, and never throws on bad input. Each state says what to do next.',
  {
    setup: async (demo) => {
      const { s, button, el } = demo;
      button('Loading', () => {
        s.loading = true;
        s.error = '';
      });
      button('Done', () => {
        s.loading = false;
      });
      button('Empty', () => {
        s.replaceChildren();
        s.emptyContent = 'No content yet';
      });
      button('Restore', () => {
        s.replaceChildren(
          ...Array.from({ length: 6 }, (_, i) =>
            el('div', `Cell ${i + 1}`, { 'data-span': '4' }),
          ),
        );
      });
    },
    code: "button('Loading', () => { s.loading = true; s.error = ''; });\nbutton('Done', () => { s.loading = false; });\nbutton('Empty', () => { s.replaceChildren(); s.emptyContent = 'No content yet'; });\nbutton('Restore', () => { s.replaceChildren(...Array.from({ length: 6 }, (_, i) => el('div', `Cell ${i + 1}`, { 'data-span': '4' }))); });",
  },
);
