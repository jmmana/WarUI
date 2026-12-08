import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A04-F07',
'Command palette link',
'The same commands fill a searchable palette.',
{ setup: ({ bar, stage, el }) => {

const palette = el('input', '', { 'aria-label': 'Command palette', placeholder: 'Search commands', list: 'menu-commands' }) as HTMLInputElement;
const list = el('datalist', '', { id: 'menu-commands' });
stage.append(palette, list);
void bar.updateComplete.then(() => {
  for (const command of bar.toCommands()) list.append(el('option', '', { value: command.path }));
});
palette.addEventListener('change', () => {
  const command = bar.toCommands().find((c) => c.path === palette.value);
  if (command) bar.execute(command.id);
});
},
code: 'const palette = el(\'input\', \'\', { \'aria-label\': \'Command palette\', placeholder: \'Search commands\', list: \'menu-commands\' }) as HTMLInputElement;\nconst list = el(\'datalist\', \'\', { id: \'menu-commands\' });\nstage.append(palette, list);\nvoid bar.updateComplete.then(() => {\n  for (const command of bar.toCommands()) list.append(el(\'option\', \'\', { value: command.path }));\n});\npalette.addEventListener(\'change\', () => {\n  const command = bar.toCommands().find((c) => c.path === palette.value);\n  if (command) bar.execute(command.id);\n});' },
);
