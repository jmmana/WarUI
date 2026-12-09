import { selectDemo, people } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F01',
  'Static Array of Option Objects',
  'Objects with value and label.',
  {
    attributes: [
      ['label', 'Person'],
      ['placeholder', 'Pick a person'],
    ],
    options: people,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
