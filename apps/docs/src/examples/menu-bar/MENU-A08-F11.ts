import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A08-F11',
'Scoped theming and inheritance',
'The bar follows its region.',
{ setup: ({ bar, stage, el }) => {
const region = el('div', '', { 'data-war-theme': 'dark', style: 'padding:1rem' });
region.append(bar);
stage.prepend(region);
},
code: 'const region = el(\'div\', \'\', { \'data-war-theme\': \'dark\', style: \'padding:1rem\' });\nregion.append(bar);\nstage.prepend(region);' },
);
