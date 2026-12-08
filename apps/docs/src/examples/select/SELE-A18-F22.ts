import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F22',
  'Localized group labels and group ordering',
  'Group names are sorted by the locale together with their options.',
  {
    attributes: [
      ['sort', 'asc'],
      ['locale', 'es'],
    ],
    options: food,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
