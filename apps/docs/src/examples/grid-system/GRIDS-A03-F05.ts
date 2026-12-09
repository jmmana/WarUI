import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F05',
  'Subgrid alignment',
  'Aligns nested items to the parent tracks so cards line up. Fallback exists.',
  {
    setup: async (demo) => {
      const { s, log, button, el, make } = demo;
      await s.updateComplete;
      const cells = [...s.children] as HTMLElement[];
      for (const c of cells) c.dataset.span = '3';
      const inner = make({ subgrid: '' });
      inner.subgrid = true;
      inner.replaceChildren(
        ...[1, 2, 3, 4].map((n) => el('div', `Sub ${n}`, { 'data-span': '3' })),
      );
      inner.setAttribute('data-span', '12');
      s.append(inner);
      button('Compare columns', () => {
        const m = s.getMeasurements();
        log(
          `parent cell 1 x=${m[0]!.x}, subgrid cell x=${Math.round(inner.getBoundingClientRect().x - s.getBoundingClientRect().x)}`,
        );
      });
    },
    code: "await s.updateComplete;\nconst cells = [...s.children] as HTMLElement[];\nfor (const c of cells) c.dataset.span = '3';\nconst inner = make({ subgrid: '' });\ninner.subgrid = true;\ninner.replaceChildren(...[1, 2, 3, 4].map((n) => el('div', `Sub ${n}`, { 'data-span': '3' })));\ninner.setAttribute('data-span', '12');\ns.append(inner);\nbutton('Compare columns', () => { const m = s.getMeasurements(); log(`parent cell 1 x=${m[0]!.x}, subgrid cell x=${Math.round(inner.getBoundingClientRect().x - s.getBoundingClientRect().x)}`); });",
  },
);
