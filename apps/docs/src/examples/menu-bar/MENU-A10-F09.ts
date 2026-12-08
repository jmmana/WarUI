import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A10-F09',
'Data adapters',
'Convert your own tree into menu items.',
{ setup: ({ bar, button }) => {

const sitemap = { Products: ['Cloud', 'Desktop'], Company: ['About', 'Careers'] };
button('toModel()', () => {
  bar.items = Object.entries(sitemap).map(([label, pages]) => ({ id: label, label, children: pages.map((p) => ({ id: p, label: p })) }));
});
},
code: 'const sitemap = { Products: [\'Cloud\', \'Desktop\'], Company: [\'About\', \'Careers\'] };\nbutton(\'toModel()\', () => {\n  bar.items = Object.entries(sitemap).map(([label, pages]) => ({ id: label, label, children: pages.map((p) => ({ id: p, label: p })) }));\n});' },
);
