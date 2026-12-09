import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F11',
'Save status pill',
'Saved, saving, unsaved or offline.',
{ attributes: [['page-title', 'Notes'], ['save-status', 'saved']],
setup: ({ bar, button }) => {
for (const value of ['saved', 'saving', 'unsaved', 'offline'] as const) button(value, () => { bar.saveStatus = value; });
},
code: 'for (const value of [\'saved\', \'saving\', \'unsaved\', \'offline\'] as const) button(value, () => { bar.saveStatus = value; });' },
);
