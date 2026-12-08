import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F11',
'Deterministic output and fake time',
'A fixed clock gives the same log.',
{ attributes: [['lang', 'en-US']],
setup: ({ bar, log }) => {
bar.clock = () => 0;
bar.addEventListener('war-command', () => log(`stamp ${bar.eventLog.at(-1)?.at}`));
},
code: 'bar.clock = () => 0;\nbar.addEventListener(\'war-command\', () => log(`stamp ${bar.eventLog.at(-1)?.at}`));' },
);
