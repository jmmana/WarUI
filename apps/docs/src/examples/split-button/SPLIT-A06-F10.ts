import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F10',
  'Destructive & selected menu item color tokens',
  'Destructive and selected entries have their own colours.',
  {
    setup: ({ d, button }) => {
      d.items = [
        { id: 'a', label: 'Selected', selected: true },
        { id: 'b', label: 'Delete', destructive: true },
      ];
      d.style.setProperty(
        '--war-split-selected-bg',
        'var(--war-color-success-container)',
      );
      d.style.setProperty(
        '--war-split-selected-color',
        'var(--war-color-on-success-container)',
      );
      button('Open', () => d.show());
    },
    code: "d.items = [{ id: 'a', label: 'Selected', selected: true }, { id: 'b', label: 'Delete', destructive: true }];\nd.style.setProperty('--war-split-selected-bg', 'var(--war-color-success-container)');\nd.style.setProperty('--war-split-selected-color', 'var(--war-color-on-success-container)');\nbutton('Open', () => d.show());",
  },
);
