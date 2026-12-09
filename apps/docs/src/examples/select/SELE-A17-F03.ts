import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F03',
  'Per-Instance Scoped Token Overrides',
  'Tokens on one element leave the others alone.',
  {
    attributes: [['multiple', true]],
    options: plain,
    props: { value: ['Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) => el.style.setProperty('--war-select-tag-radius', '999px'),
  },
);
