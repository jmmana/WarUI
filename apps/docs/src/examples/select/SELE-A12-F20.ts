import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F20',
  'Keyboard navigation in virtualized lists',
  'End, PageDown and typing reach any of 10,000 virtual rows.',
  {
    attributes: [
      ['label', 'Rows'],
      ['virtual', true],
    ],
    options: many,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
