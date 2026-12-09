import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A08-F01',
  'Design tokens',
  'CSS custom properties set colour and radius.',
  {
    setup: ({ s, button }) => {
      button('Apply tokens', () => {
        s.style.setProperty('--war-color-border', '#7c3aed');
        s.style.setProperty('--war-color-primary', '#7c3aed');
        s.style.setProperty('--war-radius-md', '1rem');
      });
      button('Reset', () => {
        s.removeAttribute('style');
      });
    },
    code: "button('Apply tokens', () => { s.style.setProperty('--war-color-border', '#7c3aed'); s.style.setProperty('--war-color-primary', '#7c3aed'); s.style.setProperty('--war-radius-md', '1rem'); });\nbutton('Reset', () => { s.removeAttribute('style'); });",
  },
);
