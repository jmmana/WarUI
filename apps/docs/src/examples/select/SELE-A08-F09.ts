import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F09',
  'Synchronous validation of created values',
  'Only e-mail addresses are accepted.',
  {
    attributes: [['creatable', true], multi],
    options: ['ada@example.com'],
    props: {
      validateCreated: (text: string) =>
        /^\S+@\S+$/.test(text) ? null : 'Enter an e-mail address',
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
