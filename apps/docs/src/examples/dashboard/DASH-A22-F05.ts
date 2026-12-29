import { liveLanguage } from '../../lib/dashboard-language-example.js';

const plurals = {
  pl: {
    dashHiddenCount: {
      one: '# ukryty panel',
      few: '# ukryte panele',
      many: '# ukrytych paneli',
      other: '# panelu',
    },
  },
  ar: {
    dashHiddenCount: {
      zero: 'لا ألواح مخفية',
      one: 'لوح مخفي واحد',
      two: 'لوحان مخفيان',
      few: '# ألواح مخفية',
      many: '# لوحا مخفيا',
      other: '# لوح مخفي',
    },
  },
  ja: { dashHiddenCount: { other: '非表示のパネル # 件' } },
};

export default liveLanguage(
  'DASH-A22-F05',
  'Plurals by locale',
  'The hidden panel count takes the plural form of the locale.',
  {
    code: '{ catalogs: { pl: { dashHiddenCount: { few: "# ukryte panele" } } } }',
    options: () => ({ catalogs: plurals }),
    setup({ s, language, select, range, panel }) {
      const label = panel();
      let count = 2;
      const draw = () => {
        s.items = Array.from({ length: count + 1 }, (_, i) => ({
          id: `p${i}`,
          title: `Panel ${i + 1}`,
          x: 0,
          y: i,
          w: 4,
          h: 1,
          ...(i ? { visibleAt: ['none'] } : {}),
        }));
        label.textContent = `Category: ${language.getPluralCategory(count)}`;
      };
      s.hiddenPanelAccess = true;
      select('Locale', ['en', 'pl', 'ar', 'ja'], 'pl', (value) => {
        language.setLocale(value);
        void s.updateComplete.then(draw);
      });
      range('Hide N panels', 0, 25, count, (value) => {
        count = value;
        draw();
      });
      language.setLocale('pl');
      draw();
    },
  },
);
