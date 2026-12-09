import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F09',
'Resize and container responsiveness',
'Narrow the container: menus move into More.',
{ setup: ({ bar, stage, button }) => {
bar.items = Array.from({ length: 8 }, (_, i) => ({ id: `m${i}`, label: `Menu ${i + 1}`, priority: i === 0 ? 1 : 0, children: [{ id: `m${i}a`, label: `Action ${i + 1}` }] }));
button('Narrow', () => { stage.style.maxInlineSize = '320px'; });
button('Wide', () => { stage.style.maxInlineSize = ''; });
},
code: 'bar.items = Array.from({ length: 8 }, (_, i) => ({ id: `m${i}`, label: `Menu ${i + 1}`, priority: i === 0 ? 1 : 0, children: [{ id: `m${i}a`, label: `Action ${i + 1}` }] }));\nbutton(\'Narrow\', () => { stage.style.maxInlineSize = \'320px\'; });\nbutton(\'Wide\', () => { stage.style.maxInlineSize = \'\'; });' },
);
