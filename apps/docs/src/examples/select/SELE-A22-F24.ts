import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F24',
  'Localized action labels and pluralized counts',
  'Action labels and plural counts in English, Polish and Arabic (right to left).',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: {
      selectAll: true,
      showClearAll: true,
      showSelectedCount: true,
      value: ['Metric 1', 'Metric 2'],
    },
    actions: {
      en: (el) => {
        el.dir = 'ltr';
        el.locale = 'en';
        el.messages = {};
      },
      pl: (el) => {
        el.dir = 'ltr';
        el.locale = 'pl';
        el.messages = {
          selectAll: 'Zaznacz wszystko',
          clearAll: 'Wyczyść',
          summary: {
            one: 'wybrano {count} element',
            few: 'wybrano {count} elementy',
            other: 'wybrano {count} elementów',
          },
        };
      },
      ar: (el) => {
        el.dir = 'rtl';
        el.locale = 'ar-EG';
        el.messages = {
          selectAll: 'تحديد الكل',
          clearAll: 'مسح الكل',
          summary: { other: '{count} محدد' },
        };
      },
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
