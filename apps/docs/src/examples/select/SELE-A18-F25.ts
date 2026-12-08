import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F25',
  'Runtime locale switching with state preservation',
  'Switching language keeps the choice, the query and the open list.',
  {
    attributes: [
      ['label', 'City'],
      ['multiple', true],
      ['searchable', true],
    ],
    options: cities,
    props: { value: ['Boston'], showSelectedCount: true, showClearAll: true },
    actions: {
      en: (el) => {
        el.locale = 'en';
        el.dir = 'ltr';
        el.messages = {};
      },
      de: (el) => {
        el.locale = 'de';
        el.dir = 'ltr';
        el.messages = {
          clearAll: 'Alle entfernen',
          summary: '{count} gewählt',
        };
      },
      ar: (el) => {
        el.locale = 'ar-EG';
        el.dir = 'rtl';
        el.messages = { clearAll: 'مسح', summary: '{count} محدد' };
      },
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
