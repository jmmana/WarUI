import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A05-F12',
'Print fallback',
'Printing shows every top item wrapped as a plain list.',
{ attributes: [['overflow', 'false']],
setup: ({ bar, doc, button }) => {
bar.items = Array.from({ length: 14 }, (_, i) => ({ id: `m${i}`, label: `Menu ${i + 1}`, priority: i === 0 ? 1 : 0, children: [{ id: `m${i}a`, label: `Action ${i + 1}` }] }));
button('Print preview', () => doc.defaultView?.print());
},
code: 'bar.items = Array.from({ length: 14 }, (_, i) => ({ id: `m${i}`, label: `Menu ${i + 1}`, priority: i === 0 ? 1 : 0, children: [{ id: `m${i}a`, label: `Action ${i + 1}` }] }));\nbutton(\'Print preview\', () => doc.defaultView?.print());' },
);
