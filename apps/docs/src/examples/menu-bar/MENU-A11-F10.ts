import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F10',
'Test hooks and stable selectors',
'Snapshot the state and the event log.',
{ attributes: [['test-id', 'main-menu']],
setup: ({ bar, log, button }) => {
button('Snapshot', () => log(`${JSON.stringify(bar.getState())}\n${bar.eventLog.map((e) => e.type).join(', ')}`));
},
code: 'button(\'Snapshot\', () => log(`${JSON.stringify(bar.getState())}\\n${bar.eventLog.map((e) => e.type).join(\', \')}`));' },
);
