import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A09-F08',
'Multi-script typography',
'Tall scripts truncate without clipping.',
{ setup: ({ bar, button }) => {
bar.style.setProperty('--war-appbar-line-height', '1.9');
for (const title of ['ผู้ใช้ที่นี่ในระบบรายงาน', '四半期レポートの概要', 'تقرير الأداء الفصلي']) button(title.slice(0, 4), () => { bar.pageTitle = title; });
},
code: 'bar.style.setProperty(\'--war-appbar-line-height\', \'1.9\');\nfor (const title of [\'ผู้ใช้ที่นี่ในระบบรายงาน\', \'四半期レポートの概要\', \'تقرير الأداء الفصلي\']) button(title.slice(0, 4), () => { bar.pageTitle = title; });' },
);
