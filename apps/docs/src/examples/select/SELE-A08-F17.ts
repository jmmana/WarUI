import { selectDemo, later, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F17',
  'Async creation hook',
  'The new option arrives from a pretend server.',
  {
    attributes: [['creatable', true], multi],
    options: plain,
    props: { createOption: (text: string) => later(text, 800) },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    events: ['war-create'],
  },
);
