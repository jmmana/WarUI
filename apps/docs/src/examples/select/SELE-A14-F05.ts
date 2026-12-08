import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F05',
  'Overscan control',
  'Extra rows are rendered beyond the visible ones.',
  {
    attributes: [
      ['virtual', true],
      ['overscan', '0'],
    ],
    options: many,
    state: (el) =>
      `rows in the DOM: ${el.shadowRoot?.querySelectorAll('[role=option]').length ?? 0} of ${(el.options as unknown[]).length}`,
    actions: {
      'Overscan 0': (el) => (el.overscan = 0),
      'Overscan 20': (el) => (el.overscan = 20),
    },
  },
);
