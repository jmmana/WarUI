import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F11',
  'Flip when there is no room',
  'Near the bottom of the screen the list opens upward.',
  {
    options: numbered,
    actions: {
      'Move to screen bottom and open': (e) => {
        e.scrollIntoView({ block: 'end' });
        e.show();
      },
      'Move to screen top and open': (e) => {
        e.scrollIntoView({ block: 'start' });
        e.show();
      },
    },
  },
);
