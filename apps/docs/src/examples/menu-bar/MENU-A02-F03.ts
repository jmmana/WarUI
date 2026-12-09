import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F03',
'Hover intent and delays',
'Opening waits 500 ms and closing 700 ms.',
{ attributes: [['open-on', 'hover'], ['open-delay', '500'], ['close-delay', '700']] },
);
