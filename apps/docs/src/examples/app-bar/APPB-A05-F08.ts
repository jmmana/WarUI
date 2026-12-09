import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A05-F08',
'Bidirectional isolation',
'Mixed names keep their order.',
{ attributes: [['active-workspace', 'a'], ['menu-button', 'never']],
setup: ({ bar }) => {
bar.items = [];
bar.brandTitle = 'שלום (3)';
bar.pageTitle = 'مرحبا - report.pdf';
bar.workspaces = [{ id: 'a', label: 'צוות 7' }];
},
code: 'bar.items = [];\nbar.brandTitle = \'שלום (3)\';\nbar.pageTitle = \'مرحبا - report.pdf\';\nbar.workspaces = [{ id: \'a\', label: \'צוות 7\' }];' },
);
