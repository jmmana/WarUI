import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F09',
  'Locale-sensitive case folding (Turkish I)',
  'In Turkish, I folds to a dotless i and İ to i, so the same query matches different options.',
  {
    attributes: [
      ['label', 'Kelime'],
      ['searchable', true],
      ['locale', 'tr'],
    ],
    options: ['IŞIK', 'İZMİR', 'ılık', 'izin', 'ırmak', 'iş'],
    state: (el) =>
      `locale: ${String(el.locale)} | "I" folds to "${'I'.toLocaleLowerCase(el.locale as string)}", "İ" folds to "${'İ'.toLocaleLowerCase(el.locale as string)}"`,
    actions: {
      'Locale tr': (el) => (el.locale = 'tr'),
      'Locale en': (el) => (el.locale = 'en'),
      'Search "ı"': (el) => el.search('ı'),
      'Search "i"': (el) => el.search('i'),
      'Search "I"': (el) => el.search('I'),
    },
  },
);
