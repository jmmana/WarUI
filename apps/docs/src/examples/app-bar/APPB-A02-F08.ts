import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F08',
'Workspace switcher',
'A searchable list of organisations.',
{ attributes: [['active-workspace', 'eu'], ['menu-button', 'never']],
setup: ({ bar }) => {
bar.items = [];
bar.workspaces = [{ id: 'eu', label: 'Europe' }, { id: 'us', label: 'Americas' }, { id: 'ap', label: 'Asia Pacific' }];
},
code: 'bar.items = [];\nbar.workspaces = [{ id: \'eu\', label: \'Europe\' }, { id: \'us\', label: \'Americas\' }, { id: \'ap\', label: \'Asia Pacific\' }];' },
);
