import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A05-F03',
'Container-based responsiveness',
'Narrow the container to collapse the bar.',
{ attributes: [['container-breakpoint', '420']],
setup: ({ stage, button }) => {
button('Narrow', () => { stage.style.maxInlineSize = '300px'; });
button('Wide', () => { stage.style.maxInlineSize = ''; });
},
code: 'button(\'Narrow\', () => { stage.style.maxInlineSize = \'300px\'; });\nbutton(\'Wide\', () => { stage.style.maxInlineSize = \'\'; });' },
);
