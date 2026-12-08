import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F03',
'Focus management',
'The tracker shows where focus lands.',
{ setup: ({ bar, log }) => {
bar.addEventListener('focusin', () => setTimeout(() => log(`focus: ${bar.getState().focused}`)));
},
code: 'bar.addEventListener(\'focusin\', () => setTimeout(() => log(`focus: ${bar.getState().focused}`)));' },
);
