import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F03',
  'Selected values as removable tags',
  'Each chosen value is a tag with its own remove button.',
  {
    attributes: [multi],
    options: plain,
    props: { value: ['Basil', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
