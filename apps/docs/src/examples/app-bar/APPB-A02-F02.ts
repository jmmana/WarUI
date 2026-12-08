import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F02',
'Back navigation button',
'The event can be handled by your router.',
{ attributes: [['show-back-button', true], ['back-label', 'Back to projects']],
setup: ({ bar }) => {
bar.addEventListener('war-back', (e) => e.preventDefault());
},
code: 'bar.addEventListener(\'war-back\', (e) => e.preventDefault());' },
);
