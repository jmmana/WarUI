import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F11',
  'Touch and magnification',
  'Larger targets and text keep the list usable.',
  {
    setup: ({ s, button }) => {
      button('Large targets', () => {
        s.touchTargets = 'large';
      });
      button('Font x1.6', () => {
        s.fontScale = 1.6;
      });
      button('Large size', () => {
        s.size = 'lg';
      });
    },
    code: "button('Large targets', () => { s.touchTargets = 'large'; });\nbutton('Font x1.6', () => { s.fontScale = 1.6; });\nbutton('Large size', () => { s.size = 'lg'; });",
  },
);
