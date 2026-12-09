import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F02',
  'Resizable sidebar / drawer layout pattern',
  'Demonstrates `WarResizableBox` as a collapsible/resizable sidebar (`axis="horizontal"`, `handles="e"`, `minWidth="180px"`, `maxWidth="420px"`) beside a flexible main content area.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      const layout = el('div', '', {
        style: 'display:flex;gap:0;block-size:12rem',
      });
      s.before(layout);
      layout.append(
        s,
        el('main', 'Main content', { style: 'flex:1;padding:1rem' }),
      );
      s.handles = 'e';
      s.axis = 'horizontal';
      s.setAttribute('height', '100%');
      s.minWidth = 120;
      s.maxWidth = 360;
      s.width = 200;
      button('Drag the sidebar', async () => {
        await drag(s, 'e', 80, 0);
        log('sidebar ' + size(s));
      });
    },
    code: "const layout = el('div', '', { style: 'display:flex;gap:0;block-size:12rem' });\ns.before(layout); layout.append(s, el('main', 'Main content', { style: 'flex:1;padding:1rem' }));\ns.handles = 'e'; s.axis = 'horizontal'; s.setAttribute('height', '100%'); s.minWidth = 120; s.maxWidth = 360; s.width = 200;\nbutton('Drag the sidebar', async () => { await drag(s, 'e', 80, 0); log('sidebar ' + size(s)); });",
  },
);
