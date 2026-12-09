import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F11',
  'Touch and magnification',
  'Large touch targets and a bigger font scale for fingers and zoom.',
  {
    attributes: [['touch-targets', 'large']],
    setup: ({ s, button }) => {
      button('Large', () => {
        s.touchTargets = 'large';
        s.fontScale = 1.4;
      });
      button('Normal', () => {
        s.touchTargets = 'auto';
        s.fontScale = null;
      });
    },
    code: "button('Large', () => { s.touchTargets = 'large'; s.fontScale = 1.4; });\nbutton('Normal', () => { s.touchTargets = 'auto'; s.fontScale = null; });",
  },
);
