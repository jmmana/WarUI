import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F10',
'Reduced motion',
'Reduce removes animations.',
{ setup: ({ bar, button }) => {
for (const motion of ['auto', 'reduce', 'full'] as const) button(motion, () => { bar.motion = motion; bar.menuOptions = { motion, duration: 500, transition: 'slide' }; });
},
code: 'for (const motion of [\'auto\', \'reduce\', \'full\'] as const) button(motion, () => { bar.motion = motion; bar.menuOptions = { motion, duration: 500, transition: \'slide\' }; });' },
);
