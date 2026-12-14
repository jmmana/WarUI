import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F17',
  'Localised and right-to-left announcements',
  'Switch locale and direction: strings and arrow semantics follow.',
  {
    options: cities,
    attributes: [
      ['searchable', true],
      ['clearable', true],
    ],
    actions: {
      Deutsch: (el) => {
        el.locale = 'de';
        el.messages = {
          clear: 'Leeren',
          search: 'Suchen',
          empty: 'Keine Treffer',
        };
      },
      Arabic: (el) => {
        el.locale = 'ar';
        el.setAttribute('dir', 'rtl');
        el.messages = { clear: 'مسح', search: 'بحث', empty: 'لا نتائج' };
      },
      English: (el) => {
        el.locale = 'en';
        el.setAttribute('dir', 'ltr');
        el.messages = {};
      },
    },
    state: (el) =>
      `locale: ${String(el.locale)} dir: ${el.getAttribute('dir') ?? 'ltr'}`,
  },
);
