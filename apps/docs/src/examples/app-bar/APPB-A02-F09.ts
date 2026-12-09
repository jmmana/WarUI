import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F09',
'Announcement banner',
'A dismissible status banner.',
{ attributes: [['announcement', 'Maintenance on Sunday'], ['dismissible-announcement', true]],
setup: ({ bar, button }) => {
for (const value of ['info', 'success', 'warning', 'danger'] as const) button(value, () => { bar.announcementVariant = value; });
},
code: 'for (const value of [\'info\', \'success\', \'warning\', \'danger\'] as const) button(value, () => { bar.announcementVariant = value; });' },
);
