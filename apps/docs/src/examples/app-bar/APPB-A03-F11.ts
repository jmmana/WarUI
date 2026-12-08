import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A03-F11',
'Route loading bar',
'Indeterminate or with a value.',
{ setup: ({ bar, button }) => {
button('Indeterminate', () => { bar.loadingProgress = undefined as unknown as number; bar.loading = true; });
button('60 percent', () => { bar.loading = true; bar.loadingProgress = 60; });
button('Done', () => { bar.loading = false; });
},
code: 'button(\'Indeterminate\', () => { bar.loadingProgress = undefined as unknown as number; bar.loading = true; });\nbutton(\'60 percent\', () => { bar.loading = true; bar.loadingProgress = 60; });\nbutton(\'Done\', () => { bar.loading = false; });' },
);
