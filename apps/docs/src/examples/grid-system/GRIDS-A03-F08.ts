import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F08',
  'Sticky and pinned cells',
  'Pins cells such as headers or sidebars while the rest scrolls. Offsets are tokens.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const cells = [...s.children] as HTMLElement[];
      await s.updateComplete;
      s.style.display = 'block';
      s.style.maxBlockSize = '12rem';
      s.style.overflowY = 'auto';
      cells[0]!.dataset.sticky = '';
      cells[0]!.dataset.span = '12';
      cells[0]!.textContent = 'Sticky header cell';
      for (const c of cells.slice(1)) c.style.minBlockSize = '5rem';
      button('Scroll down', () => {
        s.scrollTop = 200;
        log(
          `header top: ${Math.round(cells[0]!.getBoundingClientRect().top - s.getBoundingClientRect().top)}px`,
        );
      });
    },
    code: "const cells = [...s.children] as HTMLElement[];\nawait s.updateComplete;\ns.style.display = 'block'; s.style.maxBlockSize = '12rem'; s.style.overflowY = 'auto';\ncells[0]!.dataset.sticky = ''; cells[0]!.dataset.span = '12'; cells[0]!.textContent = 'Sticky header cell';\nfor (const c of cells.slice(1)) c.style.minBlockSize = '5rem';\nbutton('Scroll down', () => { s.scrollTop = 200; log(`header top: ${Math.round(cells[0]!.getBoundingClientRect().top - s.getBoundingClientRect().top)}px`); });",
  },
);
