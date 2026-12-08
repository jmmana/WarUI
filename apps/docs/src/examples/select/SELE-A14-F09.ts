import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F09',
  'Typeahead across the full dataset',
  'Type "row 7777" on the closed field.',
  {
    attributes: [['virtual', true]],
    options: many,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
