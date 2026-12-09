import { selectDemo, people } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F03',
  'Leading Icons in Options',
  'A decorative icon precedes each label.',
  {
    attributes: [
      ['label', 'Person'],
      ['placeholder', 'Pick a person'],
    ],
    options: people,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
