import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F11',
  'Touch and magnification',
  'Larger targets and large text keep the layout usable.',
  {
    setup: ({ s, button, show }) => {
      show();
      button('Large targets', () => (s.touchTargets = 'large'));
      button('Text 200%', () => (s.fontScale = 2));
      button('Spacious', () => (s.density = 'spacious'));
    },
    code: "show();\nbutton('Large targets', () => (s.touchTargets = 'large'));\nbutton('Text 200%', () => (s.fontScale = 2));\nbutton('Spacious', () => (s.density = 'spacious'));",
  },
);
