import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F05',
  'Bidirectional text',
  'Isolates mixed-direction labels, numbers and punctuation so they do not jump or reorder, and truncates in the middle safely. Text is never altered.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Isolate', () => {
        s.bidi = 'isolate';
        log('mixed text is isolated');
      });
      button('Off', () => {
        s.bidi = 'off';
      });
      button('Mixed label', async () => {
        s.label = 'Layout مرحبا 2026';
        await s.updateComplete;
      });
    },
    code: "button('Isolate', () => { s.bidi = 'isolate'; log('mixed text is isolated'); });\nbutton('Off', () => { s.bidi = 'off'; });\nbutton('Mixed label', async () => { s.label = 'Layout \u0645\u0631\u062d\u0628\u0627 2026'; await s.updateComplete; });",
  },
);
