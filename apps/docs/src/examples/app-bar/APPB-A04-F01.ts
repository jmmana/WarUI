import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A04-F01',
'Landmark scoping',
'A banner by default; none inside an article; or choose.',
{ setup: ({ bar, log, button }) => {

const read = () => log(`role=${bar.shadowRoot?.querySelector('[part="base"]')?.getAttribute('role')}`);
for (const landmark of ['auto', 'toolbar', 'navigation', 'none'] as const)
  button(landmark, () => { bar.landmark = landmark; void bar.updateComplete.then(read); });
},
code: 'const read = () => log(`role=${bar.shadowRoot?.querySelector(\'[part="base"]\')?.getAttribute(\'role\')}`);\nfor (const landmark of [\'auto\', \'toolbar\', \'navigation\', \'none\'] as const)\n  button(landmark, () => { bar.landmark = landmark; void bar.updateComplete.then(read); });' },
);
