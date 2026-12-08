import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F10',
'Input items inside menus',
'A control sits inside the menu panel.',
{ setup: ({ bar, log, el }) => {

bar.items = [{ id: 'v', label: 'View', children: [{ id: 'z', label: 'Zoom' }] }];
void bar.updateComplete.then(() => {
  const input = el('input', '', { type: 'range', 'aria-label': 'Zoom level' }) as HTMLInputElement;
  input.addEventListener('keydown', (e) => e.stopPropagation());
  input.addEventListener('change', (e) => { e.stopPropagation(); log(`zoom ${input.value}`); });
  bar.shadowRoot?.querySelector('war-context-menu')?.append(input);
});
},
code: 'bar.items = [{ id: \'v\', label: \'View\', children: [{ id: \'z\', label: \'Zoom\' }] }];\nvoid bar.updateComplete.then(() => {\n  const input = el(\'input\', \'\', { type: \'range\', \'aria-label\': \'Zoom level\' }) as HTMLInputElement;\n  input.addEventListener(\'keydown\', (e) => e.stopPropagation());\n  input.addEventListener(\'change\', (e) => { e.stopPropagation(); log(`zoom ${input.value}`); });\n  bar.shadowRoot?.querySelector(\'war-context-menu\')?.append(input);\n});' },
);
