import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F17',
  'Close when the trigger is scrolled out of view',
  'Open the list, then scroll the trigger out of sight: the list closes.',
  {
    options: cities,
    attributes: [['hide-when-clipped', true]],
    events: ['war-close'],
  },
);
