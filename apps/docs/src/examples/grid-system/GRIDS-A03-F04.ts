import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F04',
  'Nested grids',
  'Nests grids with independent columns and gaps. Subgrid alignment is an option.',
  {
    setup: async (demo) => {
      const { s, log, button, el, make } = demo;
      await s.updateComplete;
      const inner = make({ columns: '6' });
      inner.replaceChildren(
        ...[1, 2, 3].map((n) => el('div', `Inner ${n}`, { 'data-span': '2' })),
      );
      const host = el('div', '', { 'data-span': '12' });
      host.append(inner);
      s.append(host);
      log('a grid inside a cell keeps its own 6 columns');
      button('Inner: 3 columns', () => {
        inner.columns = 3;
      });
    },
    code: "await s.updateComplete;\nconst inner = make({ columns: '6' });\ninner.replaceChildren(...[1, 2, 3].map((n) => el('div', `Inner ${n}`, { 'data-span': '2' })));\nconst host = el('div', '', { 'data-span': '12' });\nhost.append(inner);\ns.append(host);\nlog('a grid inside a cell keeps its own 6 columns');\nbutton('Inner: 3 columns', () => { inner.columns = 3; });",
  },
);
