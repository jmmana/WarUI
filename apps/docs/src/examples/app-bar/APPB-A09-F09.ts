import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A09-F09',
'Accent-insensitive search',
'Typing "ec" finds Éclair.',
{ attributes: [['show-search', true], ['menu-button', 'never']],
setup: ({ bar }) => {
bar.items = [];
bar.searchResults = ['Éclair', 'Crème', 'Tea'].map((label) => ({ id: label, label }));
},
code: 'bar.items = [];\nbar.searchResults = [\'Éclair\', \'Crème\', \'Tea\'].map((label) => ({ id: label, label }));' },
);
