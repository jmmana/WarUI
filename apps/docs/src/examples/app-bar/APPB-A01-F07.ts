import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F07',
'Three-zone layout',
'The centre stays centred whatever the sides hold.',
{ attributes: [['menu-button', 'never']],
setup: ({ bar, el }) => {
bar.items = [];
bar.append(el('strong', 'Centred', { slot: 'center' }), el('span', 'A long end area', { slot: 'end' }));
},
code: 'bar.items = [];\nbar.append(el(\'strong\', \'Centred\', { slot: \'center\' }), el(\'span\', \'A long end area\', { slot: \'end\' }));' },
);
