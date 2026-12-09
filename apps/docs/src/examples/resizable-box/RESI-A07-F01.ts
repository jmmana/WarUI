import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A07-F01',
  'RTL directional awareness (`dir="auto" | "ltr" | "rtl"`)',
  'Supports `dir="auto" | "ltr" | "rtl"` (default `"auto"`) so horizontal resize direction and handle labels align naturally with reading direction in right-to-left interfaces.',
  {
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      stage.setAttribute('dir', 'rtl');
      button('Handles in RTL', async () => {
        await s.updateComplete;
        log('handles: ' + s.getHandles().join(', '));
      });
      button('Drag the corner', async () => {
        const h = s.getHandles().includes('sw') ? 'sw' : 'se';
        await drag(s, h, h === 'sw' ? -50 : 50, 30);
        log(`${h}: ${size(s)}`);
      });
      button('Back to LTR', () => stage.setAttribute('dir', 'ltr'));
    },
    code: "stage.setAttribute('dir', 'rtl');\nbutton('Handles in RTL', async () => { await s.updateComplete; log('handles: ' + s.getHandles().join(', ')); });\nbutton('Drag the corner', async () => { const h = s.getHandles().includes('sw') ? 'sw' : 'se'; await drag(s, h, h === 'sw' ? -50 : 50, 30); log(`${h}: ${size(s)}`); });\nbutton('Back to LTR', () => stage.setAttribute('dir', 'ltr'));",
  },
);
