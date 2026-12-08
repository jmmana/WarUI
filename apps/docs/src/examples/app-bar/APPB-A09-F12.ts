import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A09-F12',
'Mixed-direction breadcrumbs',
'Each crumb is isolated.',
{ setup: ({ bar, button }) => {
bar.breadcrumbs = [{ label: 'Home', href: '#home' }, { label: 'מסמכים', href: '#d' }, { label: 'report (2).pdf' }];
for (const dir of ['ltr', 'rtl']) button(dir, () => { bar.setAttribute('dir', dir); });
},
code: 'bar.breadcrumbs = [{ label: \'Home\', href: \'#home\' }, { label: \'מסמכים\', href: \'#d\' }, { label: \'report (2).pdf\' }];\nfor (const dir of [\'ltr\', \'rtl\']) button(dir, () => { bar.setAttribute(\'dir\', dir); });' },
);
