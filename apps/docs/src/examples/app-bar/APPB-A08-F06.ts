import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A08-F06',
'Navigation link styles',
'Underline, pill, segment or subtle.',
{ attributes: [['current-href', '#home']],
setup: ({ bar, button }) => {
for (const value of ['underline', 'pill', 'segment', 'subtle'] as const) button(value, () => { bar.navVariant = value; });
},
code: 'for (const value of [\'underline\', \'pill\', \'segment\', \'subtle\'] as const) button(value, () => { bar.navVariant = value; });' },
);
