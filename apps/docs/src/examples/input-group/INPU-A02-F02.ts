import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F02',
  'Several inputs in one group',
  'Focus moves on as each part fills, and the parts combine into one value.',
  {
    attributes: [
      ['label', 'Licence key'],
      ['auto-advance', true],
    ],
    setup: ({ g, log, button }) => {
      g.inputs = ['a', 'b', 'c'].map((name) => ({
        name,
        maxLength: 4,
        placeholder: 'XXXX',
      }));
      g.combine = '-';
      button('Read value', () => log(g.value));
    },
    code: "g.inputs = ['a', 'b', 'c'].map((name) => ({ name, maxLength: 4, placeholder: 'XXXX' }));\ng.combine = '-';\nbutton('Read value', () => log(g.value));",
  },
);
