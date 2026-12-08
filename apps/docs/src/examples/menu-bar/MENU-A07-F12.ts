import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F12',
'Descriptions of change over time',
'The outline is compared before and after a change.',
{ setup: ({ bar, log, button }) => {

let before = '';
button('Change menu', () => {
  before = bar.describe();
  bar.items = [...(bar.items ?? []), { id: 'tools', label: 'Tools' }];
  void bar.updateComplete.then(() => log(`was ${before.split(';').length} entries, now ${bar.describe().split(';').length}`));
});
},
code: 'let before = \'\';\nbutton(\'Change menu\', () => {\n  before = bar.describe();\n  bar.items = [...(bar.items ?? []), { id: \'tools\', label: \'Tools\' }];\n  void bar.updateComplete.then(() => log(`was ${before.split(\';\').length} entries, now ${bar.describe().split(\';\').length}`));\n});' },
);
