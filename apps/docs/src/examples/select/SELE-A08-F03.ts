import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F03',
  'Creatable multi-select tags',
  'Each new entry becomes a tag.',
  {
    attributes: [['creatable', true], multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
