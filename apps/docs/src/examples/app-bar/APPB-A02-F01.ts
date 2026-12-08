import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F01',
'Brand identity block',
'Logo, title, badge and link.',
{ attributes: [['brand-href', '#home'], ['brand-badge', 'Beta']],
setup: ({ bar }) => {
bar.brandLogoSrc = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="teal"/></svg>';
},
code: 'bar.brandLogoSrc = \'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="teal"/></svg>\';' },
);
