import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F07',
  'Crisp :focus-visible focus rings across primary button, trigger & menu items',
  'Focus rings use their own colour and offset tokens.',
  {
    setup: ({ d, button }) => {
      d.style.setProperty(
        '--war-split-focus-ring-color',
        'var(--war-color-danger)',
      );
      d.style.setProperty('--war-split-focus-ring-offset', '4px');
      button('Focus the primary button', () => d.focusPrimary());
    },
    code: "d.style.setProperty('--war-split-focus-ring-color', 'var(--war-color-danger)');\nd.style.setProperty('--war-split-focus-ring-offset', '4px');\nbutton('Focus the primary button', () => d.focusPrimary());",
  },
);
