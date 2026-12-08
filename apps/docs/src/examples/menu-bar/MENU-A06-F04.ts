import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F04',
'Application state binding',
'The menu and a checkbox stay in sync.',
{ setup: ({ bar, stage, el }) => {

const box = el('input', '', { type: 'checkbox', 'aria-label': 'Grid' }) as HTMLInputElement;
const build = () => { bar.items = [{ id: 'view', label: 'View', children: [{ id: 'grid', label: 'Grid', type: 'checkbox', checked: box.checked }] }]; };
build();
box.addEventListener('change', build);
bar.addEventListener('war-command', () => { box.checked = !!bar.items?.[0]?.children?.[0]?.checked; });
stage.append(box);
},
code: 'const box = el(\'input\', \'\', { type: \'checkbox\', \'aria-label\': \'Grid\' }) as HTMLInputElement;\nconst build = () => { bar.items = [{ id: \'view\', label: \'View\', children: [{ id: \'grid\', label: \'Grid\', type: \'checkbox\', checked: box.checked }] }]; };\nbuild();\nbox.addEventListener(\'change\', build);\nbar.addEventListener(\'war-command\', () => { box.checked = !!bar.items?.[0]?.children?.[0]?.checked; });\nstage.append(box);' },
);
