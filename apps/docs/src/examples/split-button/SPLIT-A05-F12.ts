import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F12',
  'Dev-mode accessibility diagnostics (missing label on icon-only primary/trigger)',
  'diagnostics() warns about a button without a name.',
  {
    setup: ({ log, button, make }) => {
      const nameless = make({ label: '' });
      nameless.primaryIcon = '✎';
      button('diagnostics()', () => log(nameless.diagnostics().warnings));
    },
    code: "const nameless = make({ label: '' });\nnameless.primaryIcon = '✎';\nbutton('diagnostics()', () => log(nameless.diagnostics().warnings));",
  },
);
