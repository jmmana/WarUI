import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F18',
  'Locale number formatting in option templates',
  'Populations are formatted for the locale in the option template.',
  [['locale', 'de']],
  {
    options: [
      { name: 'Tokyo', population: 13960000 },
      { name: 'Lima', population: 9752000 },
    ],
    setup: (box) => {
      box.textField = 'name';
      box.itemTemplate = (item) => {
        const c = item as { name: string; population: number };
        return `${c.name} · ${new Intl.NumberFormat(box.locale).format(c.population)}`;
      };
    },
    actions: ['de', 'en-IN', 'fr'].map(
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
