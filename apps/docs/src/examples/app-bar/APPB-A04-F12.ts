import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A04-F12',
'Accessibility diagnostics',
'validate() lists the problems.',
{ setup: ({ bar, log, button }) => {
bar.actions = [{ id: 'x', label: '', icon: '★' }];
bar.brandTitle = '';
bar.brandLogoSrc = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
button('validate()', () => log(bar.validate().join('\n')));
},
code: 'bar.actions = [{ id: \'x\', label: \'\', icon: \'★\' }];\nbar.brandTitle = \'\';\nbar.brandLogoSrc = \'data:image/gif;base64,R0lGODlhAQABAAAAACw=\';\nbutton(\'validate()\', () => log(bar.validate().join(\'\\n\')));' },
);
