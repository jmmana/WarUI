import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F19',
  'Locale date and relative-time formatting in templates',
  'Dates and relative times are formatted for the locale.',
  [['locale', 'es']],
  {
    options: [
      { name: 'Release', days: -3 },
      { name: 'Review', days: 12 },
    ],
    setup: (box) => {
      box.textField = 'name';
      box.itemTemplate = (item) => {
        const e = item as { name: string; days: number };
        const date = new Date(Date.UTC(2026, 0, 15 + e.days));
        return `${e.name} · ${new Intl.DateTimeFormat(box.locale, { timeZone: 'UTC' }).format(date)} · ${new Intl.RelativeTimeFormat(box.locale).format(e.days, 'day')}`;
      };
    },
    actions: ['es', 'ja', 'en-GB'].map(
      (v) =>
        [
          v,
          (box) => {
            box.locale = v as never;
            return { locale: v };
          },
        ] as const,
    ),
  },
);
