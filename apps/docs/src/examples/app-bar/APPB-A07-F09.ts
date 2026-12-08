import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A07-F09',
'Reduced motion suppression',
'Reduce stops headroom, title shrink animation and spinner.',
{ attributes: [['position', 'sticky'], ['variant', 'prominent'], ['page-title', 'Report'], ['loading', true]],
setup: ({ bar, button, frame }) => {
frame();
for (const value of ['auto', 'reduce'] as const) button(value, () => { bar.motion = value; });
},
code: 'frame();\nfor (const value of [\'auto\', \'reduce\'] as const) button(value, () => { bar.motion = value; });' },
);
