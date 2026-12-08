import { selectDemo, people } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F02',
  'Secondary Text and Descriptions',
  'Each option shows a second line.',
  {
    attributes: [
      ['label', 'Person'],
      ['placeholder', 'Pick a person'],
    ],
    options: people,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
