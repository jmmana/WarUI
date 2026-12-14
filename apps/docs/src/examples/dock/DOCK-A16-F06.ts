import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F06',
  'Override design tokens',
  'Custom properties such as --war-dock-border-color and --war-dock-divider-size restyle the manager.',
  {
    setup: ({ s, button }) => {
      button('Wide dividers', () =>
        s.style.setProperty('--war-dock-divider-size', '12px'),
      );
      button('Reset', () => s.style.removeProperty('--war-dock-divider-size'));
    },
    code: "button('Wide dividers', () => s.style.setProperty('--war-dock-divider-size', '12px'));\nbutton('Reset', () => s.style.removeProperty('--war-dock-divider-size'));",
  },
);
