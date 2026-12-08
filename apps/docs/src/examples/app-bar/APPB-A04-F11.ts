import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A04-F11',
'Search landmark and submission',
'Enter submits the search.',
{ attributes: [['show-search', true], ['menu-button', 'never']],
setup: ({ bar }) => {
bar.items = [];
},
code: 'bar.items = [];' },
);
