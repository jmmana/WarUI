import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A08-F02',
  '\'Create "x"\' prompt option',
  'A text that matches nothing is offered as a new option.',
  {
    attributes: [['creatable', true]],
    options: plain,
    props: { messages: { create: 'Add "{label}"' } },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
