import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F08',
  'Flex and CSS Grid container compatibility',
  'Works cleanly inside CSS Flexbox (`display: flex`) and CSS Grid (`display: grid`) containers without collapsing to `0px` width or breaking parent grid tracks during resize.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      const row = el('div', '', {
        style: 'display:flex;gap:1rem;align-items:flex-start',
      });
      s.before(row);
      row.append(
        s,
        el('div', 'A neighbour in a flex row', {
          style: 'flex:1;border:1px dashed gray;padding:.5rem',
        }),
      );
      button('Drag the box wider', async () => {
        await drag(s, 'se', 80, 0);
        log('flex row: ' + size(s));
      });
      button('Use CSS grid', () => {
        row.style.display = 'grid';
        row.style.gridTemplateColumns = 'auto 1fr';
        log('grid: ' + size(s));
      });
    },
    code: "const row = el('div', '', { style: 'display:flex;gap:1rem;align-items:flex-start' });\ns.before(row); row.append(s, el('div', 'A neighbour in a flex row', { style: 'flex:1;border:1px dashed gray;padding:.5rem' }));\nbutton('Drag the box wider', async () => { await drag(s, 'se', 80, 0); log('flex row: ' + size(s)); });\nbutton('Use CSS grid', () => { row.style.display = 'grid'; row.style.gridTemplateColumns = 'auto 1fr'; log('grid: ' + size(s)); });",
  },
);
