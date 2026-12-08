import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A08-F07',
'Brand palette scoping',
'Each brand accent recolours the bar.',
{ attributes: [['surface', 'brand'], ['primary-action', 'Buy']],
setup: ({ bar, button }) => {
for (const tone of ['primary', 'success', 'danger']) button(tone, () => bar.style.setProperty('--war-appbar-accent', `var(--war-color-${tone})`));
},
code: 'for (const tone of [\'primary\', \'success\', \'danger\']) button(tone, () => bar.style.setProperty(\'--war-appbar-accent\', `var(--war-color-${tone})`));' },
);
