import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F06',
  'Create event',
  'A new label emits create, then change.',
  {
    options: plain,
    attributes: [['creatable', true]],
    events: ['war-create', 'war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
