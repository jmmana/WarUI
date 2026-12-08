import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F07',
'Breadcrumbs with mobile collapse',
'Narrow the bar: only the parent crumb stays.',
{ setup: ({ bar, stage, button }) => {

bar.breadcrumbs = [{ label: 'Home', href: '#home' }, { label: 'Projects', href: '#projects' }, { label: 'Apollo' }];
button('Narrow', () => { stage.style.maxInlineSize = '360px'; });
button('Wide', () => { stage.style.maxInlineSize = ''; });
},
code: 'bar.breadcrumbs = [{ label: \'Home\', href: \'#home\' }, { label: \'Projects\', href: \'#projects\' }, { label: \'Apollo\' }];\nbutton(\'Narrow\', () => { stage.style.maxInlineSize = \'360px\'; });\nbutton(\'Wide\', () => { stage.style.maxInlineSize = \'\'; });' },
);
