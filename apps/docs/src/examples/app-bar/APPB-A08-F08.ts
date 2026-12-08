import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A08-F08',
'Custom icon slots',
'Replace the back, menu and search icons.',
{ attributes: [['show-back-button', true], ['menu-button', 'always'], ['show-search', true], ['expandable-search', true]],
setup: ({ bar, el }) => {
bar.append(el('span', '«', { slot: 'back-icon' }), el('span', '≣', { slot: 'menu-icon' }), el('span', '🔍', { slot: 'search-icon' }));
bar.addEventListener('war-back', (e) => e.preventDefault());
},
code: 'bar.append(el(\'span\', \'«\', { slot: \'back-icon\' }), el(\'span\', \'≣\', { slot: \'menu-icon\' }), el(\'span\', \'🔍\', { slot: \'search-icon\' }));\nbar.addEventListener(\'war-back\', (e) => e.preventDefault());' },
);
