import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F15',
  'Persisting created options in the list',
  'Created entries stay available after being removed.',
  {
    attributes: [['creatable', true], multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
