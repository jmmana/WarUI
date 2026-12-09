import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F06',
  'Menu surface elevation, shadow & border tokens',
  'Menu surface, border and shadow have tokens.',
  {
    setup: ({ d, button }) => {
      d.style.setProperty(
        '--war-split-menu-bg',
        'var(--war-color-primary-container)',
      );
      d.style.setProperty(
        '--war-split-menu-border',
        'var(--war-color-primary)',
      );
      d.style.setProperty('--war-split-menu-shadow', 'none');
      button('Open', () => d.show());
    },
    code: "d.style.setProperty('--war-split-menu-bg', 'var(--war-color-primary-container)');\nd.style.setProperty('--war-split-menu-border', 'var(--war-color-primary)');\nd.style.setProperty('--war-split-menu-shadow', 'none');\nbutton('Open', () => d.show());",
  },
);
