import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A07-F13',
  'Group in the value',
  'The trigger shows group and label.',
  {
    attributes: [['show-group-in-value', true]],
    options: food,
    props: { value: 'Leek' },
  },
);
