import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F06',
  'Divider separator styling between primary action & menu trigger',
  'The divider can be hidden or recolored.',
  {
    setup: ({ another }) => {
      const custom = another({
        label: 'Custom divider',
        style: '--war-split-divider-color: var(--war-color-warning)',
      });
      custom.showDivider = true;
      const none = another({ label: 'No divider' });
      none.showDivider = false;
    },
    code: "const custom = another({ label: 'Custom divider', style: '--war-split-divider-color: var(--war-color-warning)' });\ncustom.showDivider = true;\nconst none = another({ label: 'No divider' });\nnone.showDivider = false;",
  },
);
