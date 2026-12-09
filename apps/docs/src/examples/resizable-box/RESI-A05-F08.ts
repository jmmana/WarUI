import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F08',
  'Minimum touch target hit-area sizing on coarse pointers',
  'Expands interactive hit areas on resize handles on touch/coarse-pointer devices while keeping visual borders sleek so users on tablets or touchscreens can grab and resize panels reliably.',
  {
    attributes: [['touch-targets', 'large']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Handle size', async () => {
        await s.updateComplete;
        const r = s
          .shadowRoot!.querySelector('.handle.se')!
          .getBoundingClientRect();
        log(`${Math.round(r.width)} x ${Math.round(r.height)}`);
      });
      button('Normal', () => {
        s.touchTargets = 'auto';
      });
    },
    code: "button('Handle size', async () => { await s.updateComplete; const r = s.shadowRoot!.querySelector('.handle.se')!.getBoundingClientRect(); log(`${Math.round(r.width)} x ${Math.round(r.height)}`); });\nbutton('Normal', () => { s.touchTargets = 'auto'; });",
  },
);
