import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A03-F03',
'Search results and recent searches',
'Focus shows recent searches; typing filters results.',
{ attributes: [['show-search', true], ['menu-button', 'never']],
setup: ({ bar }) => {
bar.items = [];
bar.recentSearches = ['invoices', 'budget'];
bar.addEventListener('war-search-input', () => { bar.searchResults = [{ id: '1', label: 'Invoice 2043' }, { id: '2', label: 'Budget 2027' }]; });
},
code: 'bar.items = [];\nbar.recentSearches = [\'invoices\', \'budget\'];\nbar.addEventListener(\'war-search-input\', () => { bar.searchResults = [{ id: \'1\', label: \'Invoice 2043\' }, { id: \'2\', label: \'Budget 2027\' }]; });' },
);
