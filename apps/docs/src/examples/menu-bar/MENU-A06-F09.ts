import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F09',
'Analytics-free usage hooks',
'Counts stay in the page.',
{ setup: ({ bar, log }) => {
bar.addEventListener('war-command', () => log(JSON.stringify(bar.getStats())));
},
code: 'bar.addEventListener(\'war-command\', () => log(JSON.stringify(bar.getStats())));' },
);
