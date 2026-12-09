import { selectDemo, people } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F05',
  'Trailing Badges and Counters',
  'A counter sits at the end of the row.',
  {
    attributes: [
      ['label', 'Person'],
      ['placeholder', 'Pick a person'],
    ],
    options: people,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
