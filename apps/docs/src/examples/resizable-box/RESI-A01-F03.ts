import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F03',
  'Multi-edge & corner resizing (`n`, `s`, `e`, `w`, `ne`, `nw`, `se`, `sw`)',
  'Supports resizing from any edge (`n`, `s`, `e`, `w`) or corner (`ne`, `nw`, `se`, `sw`) when enabled in `handles`, adjusting width and/or height intuitively according to drag direction.',
  {
    attributes: [['handles', 'all']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag the corner se', async () => {
        await drag(s, 'se', 50, 40);
        log('se: ' + size(s));
      });
      button('Drag the corner nw', async () => {
        await drag(s, 'nw', -40, -30);
        log('nw: ' + size(s) + ' (the box grows up and left)');
      });
      button('Drag the edge n', async () => {
        await drag(s, 'n', 0, -20);
        log('n: ' + size(s));
      });
      button('Drag the edge w', async () => {
        await drag(s, 'w', -20, 0);
        log('w: ' + size(s));
      });
    },
    code: "button('Drag the corner se', async () => { await drag(s, 'se', 50, 40); log('se: ' + size(s)); });\nbutton('Drag the corner nw', async () => { await drag(s, 'nw', -40, -30); log('nw: ' + size(s) + ' (the box grows up and left)'); });\nbutton('Drag the edge n', async () => { await drag(s, 'n', 0, -20); log('n: ' + size(s)); });\nbutton('Drag the edge w', async () => { await drag(s, 'w', -20, 0); log('w: ' + size(s)); });",
  },
);
