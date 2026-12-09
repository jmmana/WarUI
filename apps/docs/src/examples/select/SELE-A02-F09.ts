import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F09',
  'Deselect-all and clear',
  'The clear button or the API empties the selection.',
  {
    attributes: [multi, ['clearable', true]],
    options: plain,
    props: { value: ['Basil', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: { Clear: (el) => el.clear() },
  },
);
