import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F09',
  'High contrast and forced colours',
  'forced-colors keeps borders and focus visible.',
  {
    attributes: [['forced-colors', 'active']],
    setup: ({ s, button }) => {
      button('Force colours', () => {
        s.forcedColors = 'active';
      });
      button('Auto', () => {
        s.forcedColors = 'auto';
      });
    },
    code: "button('Force colours', () => { s.forcedColors = 'active'; });\nbutton('Auto', () => { s.forcedColors = 'auto'; });",
  },
);
