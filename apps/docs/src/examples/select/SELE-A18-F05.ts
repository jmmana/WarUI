import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F05',
  'Locale-aware number formatting in counts',
  'Counts use the digits and separators of the locale.',
  {
    attributes: [
      ['multiple', true],
      ['tag-display', 'summary'],
      ['virtual', true],
      ['locale', 'de'],
    ],
    options: many,
    props: { value: many.slice(0, 1500) },
    actions: {
      German: (el) => (el.locale = 'de'),
      English: (el) => (el.locale = 'en'),
    },
  },
);
