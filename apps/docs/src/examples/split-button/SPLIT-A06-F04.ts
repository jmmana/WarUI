import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F04',
  'Brand theming via primary/accent token overrides',
  'Brand the control with accent tokens.',
  {
    setup: ({ d, button }) => {
      button('Brand accent', () => {
        d.style.setProperty('--war-split-accent', 'var(--war-color-success)');
        d.style.setProperty(
          '--war-split-accent-foreground',
          'var(--war-color-on-success)',
        );
      });
      button('Reset', () => {
        d.removeAttribute('style');
      });
    },
    code: "button('Brand accent', () => { d.style.setProperty('--war-split-accent', 'var(--war-color-success)'); d.style.setProperty('--war-split-accent-foreground', 'var(--war-color-on-success)'); });\nbutton('Reset', () => { d.removeAttribute('style'); });",
  },
);
