import { selectDemo, later, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F19',
  'Async validation',
  'The name "admin" is rejected after a server check.',
  {
    attributes: [['creatable', true], multi],
    options: plain,
    props: {
      validateCreated: (text: string) =>
        later(text === 'admin' ? 'Name already taken' : null, 600),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
