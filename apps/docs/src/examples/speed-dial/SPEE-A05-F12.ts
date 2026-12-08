import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F12',
  'Dev-mode accessibility warning when trigger or icon-only actions lack labels',
  'diagnostics() warns when the dial has no accessible name.',
  {
    setup: ({ log, button, make }) => {
      const nameless = make({ icon: '?' });
      nameless.label = '';
      button('diagnostics()', () => log(nameless.diagnostics().warnings));
    },
    code: "const nameless = make({ icon: '?' });\nnameless.label = '';\nbutton('diagnostics()', () => log(nameless.diagnostics().warnings));",
  },
);
