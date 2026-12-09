import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F08',
  'Clean re-initialization across repeated mount / unmount cycles',
  'Supports unmounting and re-mounting `WarResizableBox` cleanly (such as across route or tab switches) while preserving configured props/attributes and re-attaching resize handles and listeners without',
  {
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      button('Remove and add five times', async () => {
        for (let i = 0; i < 5; i++) {
          s.remove();
          stage.append(s);
          await s.updateComplete;
        }
        log(`handles: ${s.getHandles().join(',')}, size ${size(s)}`);
      });
    },
    code: "button('Remove and add five times', async () => { for (let i = 0; i < 5; i++) { s.remove(); stage.append(s); await s.updateComplete; } log(`handles: ${s.getHandles().join(',')}, size ${size(s)}`); });",
  },
);
