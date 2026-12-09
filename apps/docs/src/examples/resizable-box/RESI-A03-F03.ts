import {
  warResizableBoxExample,
  drag,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F03',
  'Split-pane preview & inspector workflow pattern',
  'Demonstrates two adjacent panes where a `WarResizableBox` controls the primary preview or inspector pane and emits `war-resize` so neighboring panels adapt smoothly.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      const row = el('div', '', {
        style: 'display:flex;gap:.5rem;align-items:stretch',
      });
      s.before(row);
      const preview = el('div', 'Preview', {
        style: 'flex:1;border:1px dashed gray;padding:.5rem',
      });
      row.append(s, preview);
      s.handles = 'e';
      s.axis = 'horizontal';
      s.addEventListener('war-resize', (e) => {
        preview.textContent = `Preview (${Math.round((e as CustomEvent<{ width: number }>).detail.width)}px editor)`;
      });
      button('Drag the editor', async () => {
        await drag(s, 'e', 70, 0);
        log(preview.textContent);
      });
    },
    code: "const row = el('div', '', { style: 'display:flex;gap:.5rem;align-items:stretch' });\ns.before(row);\nconst preview = el('div', 'Preview', { style: 'flex:1;border:1px dashed gray;padding:.5rem' });\nrow.append(s, preview);\ns.handles = 'e'; s.axis = 'horizontal';\ns.addEventListener('war-resize', (e) => { preview.textContent = `Preview (${Math.round((e as CustomEvent<{ width: number }>).detail.width)}px editor)`; });\nbutton('Drag the editor', async () => { await drag(s, 'e', 70, 0); log(preview.textContent); });",
  },
);
