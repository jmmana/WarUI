import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A03-F01',
'Inline and expandable search',
'Press the search button to expand, Escape to collapse.',
{ attributes: [['show-search', true], ['expandable-search', true], ['menu-button', 'never']],
setup: ({ bar }) => {
bar.items = [];
},
code: 'bar.items = [];' },
);
