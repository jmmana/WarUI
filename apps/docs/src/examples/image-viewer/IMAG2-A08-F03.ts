import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A08-F03',
  'High-contrast theme',
  'The high-contrast theme strengthens borders.',
  {
    setup: async ({ s, log, button }) => {
      button('High contrast', async () => {
        s.theme = 'high-contrast';
        await s.updateComplete;
        log(`resolved ${s.resolvedTheme}`);
      });
      button('Auto', () => {
        s.theme = 'auto';
      });
    },
    code: "button('High contrast', async () => { s.theme = 'high-contrast'; await s.updateComplete; log(`resolved ${s.resolvedTheme}`); });\nbutton('Auto', () => { s.theme = 'auto'; });",
  },
);
