import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F02',
  'React 18 & React 19 wrapper',
  'Size goes in as props and war-resize comes back as onResize.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.addEventListener('war-resize', (e) => {
        const d = (e as CustomEvent<{ width: number; height: number }>).detail;
        log('onResize: ' + Math.round(d.width) + ' x ' + Math.round(d.height));
      });
      button('Set width and height from state', () => {
        s.width = 400;
        s.height = 240;
        log('bound size ' + size(s));
      });
      button('Drag the east handle', () => drag(s, 'e', 40, 0));
    },
    code: "await s.updateComplete;\ns.addEventListener('war-resize', (e) => {\n  const d = (e as CustomEvent<{ width: number; height: number }>).detail;\n  log('onResize: ' + Math.round(d.width) + ' x ' + Math.round(d.height));\n});\nbutton('Set width and height from state', () => { s.width = 400; s.height = 240; log('bound size ' + size(s)); });\nbutton('Drag the east handle', () => drag(s, 'e', 40, 0));",
  },
);
