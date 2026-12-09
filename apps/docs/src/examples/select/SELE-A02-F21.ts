import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F21',
  'Tag overflow summary',
  'Only two tags show; +N reveals the rest.',
  {
    attributes: [multi, ['max-tags', '2']],
    options: plain,
    props: { value: plain.slice(0, 4) },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
