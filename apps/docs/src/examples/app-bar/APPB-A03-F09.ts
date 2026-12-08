import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A03-F09',
'App launcher',
'A grid of products.',
{ setup: ({ bar }) => {
bar.apps = ['Mail', 'Drive', 'Docs', 'Chat', 'Maps', 'Meet'].map((label) => ({ id: label, label, icon: '▣' }));
},
code: 'bar.apps = [\'Mail\', \'Drive\', \'Docs\', \'Chat\', \'Maps\', \'Meet\'].map((label) => ({ id: label, label, icon: \'▣\' }));' },
);
