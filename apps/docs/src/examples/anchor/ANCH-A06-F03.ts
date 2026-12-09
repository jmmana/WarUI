import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F03',
  'High-contrast theme',
  'theme="high-contrast" uses system colours.',
  {
    setup: ({ d, button }) => {
      d.theme = 'high-contrast';
      button('Toggle', () => {
        d.theme = d.theme === 'auto' ? 'high-contrast' : 'auto';
      });
    },
    code: "d.theme = 'high-contrast';\nbutton('Toggle', () => { d.theme = d.theme === 'auto' ? 'high-contrast' : 'auto'; });",
  },
);
