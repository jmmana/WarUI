import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F22',
  'Cut titles at their own end',
  'Each title is cut at the end of its direction, with a tooltip only when cut.',
  {
    code: "{ titleOverflow: 'ellipsis' }",
    setup({ s, language, select, range }) {
      const titles = [
        'Quarterly revenue by region and sales channel',
        'الإيرادات الفصلية حسب المنطقة وقناة البيع',
        'Ventas Q3 – מכירות לפי אזור וערוץ',
      ];
      s.items = titles.map((title, i) => ({
        id: `t${i}`,
        title,
        x: i * 4,
        y: 0,
        w: 4,
        h: 2,
      }));
      select('Overflow', ['ellipsis', 'wrap', 'fade'], 'ellipsis', (value) =>
        language.setOptions({ titleOverflow: value as 'wrap' }),
      );
      select('Max lines', ['1', '2', '3'], '2', (value) =>
        language.setOptions({ titleMaxLines: Number(value) }),
      );
      range('Width', 480, 1200, 720, (value) => (s.containerWidth = value));
      select('Dashboard dir', ['ltr', 'rtl'], 'ltr', (value) =>
        language.setDir(value as 'rtl'),
      );
      s.containerWidth = 720;
    },
  },
);
