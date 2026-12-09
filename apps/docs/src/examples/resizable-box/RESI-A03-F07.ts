import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A03-F07',
  'Collapsible / toggleable resize handles (`handles` toggled dynamically)',
  "Allows dynamically enabling, narrowing, or hiding resize handles (`handles`) at runtime\u2014such as locking a panel's resize handles when editing completes or switching from corner to edge handles.",
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Handles on', async () => {
        s.handles = 'e s se';
        await s.updateComplete;
        log(s.getHandles().join(', '));
      });
      button('Handles off', async () => {
        s.handles = 'none';
        await s.updateComplete;
        log('no handles: ' + s.getHandles().length);
      });
    },
    code: "button('Handles on', async () => { s.handles = 'e s se'; await s.updateComplete; log(s.getHandles().join(', ')); });\nbutton('Handles off', async () => { s.handles = 'none'; await s.updateComplete; log('no handles: ' + s.getHandles().length); });",
  },
);
