import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A08-F01',
'Design tokens',
'Background, highlight and radius.',
{ setup: ({ bar }) => {
bar.style.setProperty('--war-menu-bar-background', 'var(--war-color-surface-subtle)');
bar.style.setProperty('--war-menu-bar-highlight', 'var(--war-color-border)');
bar.style.setProperty('--war-menu-bar-radius', '1rem');
},
code: 'bar.style.setProperty(\'--war-menu-bar-background\', \'var(--war-color-surface-subtle)\');\nbar.style.setProperty(\'--war-menu-bar-highlight\', \'var(--war-color-border)\');\nbar.style.setProperty(\'--war-menu-bar-radius\', \'1rem\');' },
);
