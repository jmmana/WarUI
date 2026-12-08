import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F08',
  'Custom trigger width & divider inset customization',
  'Trigger width and divider inset are tokens.',
  {
    setup: ({ d, button }) => {
      button('Wide trigger', () =>
        d.style.setProperty('--war-split-trigger-width', '4rem'),
      );
      button('Inset divider', () =>
        d.style.setProperty('--war-split-divider-inset', '8px'),
      );
    },
    code: "button('Wide trigger', () => d.style.setProperty('--war-split-trigger-width', '4rem'));\nbutton('Inset divider', () => d.style.setProperty('--war-split-divider-inset', '8px'));",
  },
);
