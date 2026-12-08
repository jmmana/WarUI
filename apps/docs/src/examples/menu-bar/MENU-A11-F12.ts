import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F12',
'Visual regression and diagnostics',
'Reference states and counters.',
{ setup: ({ bar, stage, doc, log, button }) => {

for (const theme of ['high-contrast'] as const) {
  const state = doc.createElement('war-menu-bar') as typeof bar;
  state.theme = theme;
  state.items = [{ id: 'a', label: 'Reference' }, { id: 'b', label: 'Disabled', disabled: true }];
  stage.append(state);
}
button('diagnostics()', () => log(JSON.stringify(bar.diagnostics())));
},
code: 'for (const theme of [\'high-contrast\'] as const) {\n  const state = doc.createElement(\'war-menu-bar\') as typeof bar;\n  state.theme = theme;\n  state.items = [{ id: \'a\', label: \'Reference\' }, { id: \'b\', label: \'Disabled\', disabled: true }];\n  stage.append(state);\n}\nbutton(\'diagnostics()\', () => log(JSON.stringify(bar.diagnostics())));' },
);
