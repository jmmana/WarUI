import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A05-F01',
'Design tokens',
'Height, colours and spacing.',
{ setup: ({ bar }) => {
bar.style.setProperty('--war-appbar-bg', 'var(--war-color-surface-subtle)');
bar.style.setProperty('--war-appbar-height', '5rem');
bar.style.setProperty('--war-appbar-padding-inline', '2rem');
},
code: 'bar.style.setProperty(\'--war-appbar-bg\', \'var(--war-color-surface-subtle)\');\nbar.style.setProperty(\'--war-appbar-height\', \'5rem\');\nbar.style.setProperty(\'--war-appbar-padding-inline\', \'2rem\');' },
);
