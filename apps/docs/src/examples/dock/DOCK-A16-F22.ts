import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F22',
  'Coarse-pointer sizing',
  'The touch-targets option enlarges the interactive parts for touch.',
  {
    setup: ({ s, button }) => {
      button('Large targets', () => {
        s.touchTargets = 'large';
      });
      button('Default targets', () => {
        s.touchTargets = 'auto';
      });
    },
    code: "button('Large targets', () => { s.touchTargets = 'large'; });\nbutton('Default targets', () => { s.touchTargets = 'auto'; });",
  },
);
