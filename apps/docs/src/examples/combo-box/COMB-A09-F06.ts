import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A09-F06',
  'Locale-aware option sorting (collation)',
  'Options are sorted with the collation rules of the locale: in Swedish, Ö comes last.',
  [
    ['sort', 'asc'],
    ['locale', 'sv'],
  ],
  {
    options: ['Örebro', 'Oslo', 'Zagreb', 'Ankara'],
    actions: ['sv', 'de'].map(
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
