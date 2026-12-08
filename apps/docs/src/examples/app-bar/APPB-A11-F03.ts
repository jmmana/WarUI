import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A11-F03',
'Large search and workspace lists',
'500 entries: results are capped and typing is debounced.',
{ attributes: [['show-search', true], ['search-debounce', '200'], ['max-results', '20'], ['menu-button', 'never']],
setup: ({ bar }) => {
bar.items = [];
bar.searchResults = Array.from({ length: 500 }, (_, i) => ({ id: String(i), label: `Record ${i + 1}` }));
bar.workspaces = Array.from({ length: 500 }, (_, i) => ({ id: String(i), label: `Team ${i + 1}` }));
},
code: 'bar.items = [];\nbar.searchResults = Array.from({ length: 500 }, (_, i) => ({ id: String(i), label: `Record ${i + 1}` }));\nbar.workspaces = Array.from({ length: 500 }, (_, i) => ({ id: String(i), label: `Team ${i + 1}` }));' },
);
