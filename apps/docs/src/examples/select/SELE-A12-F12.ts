import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F12',
  'Arrow keys on the closed trigger',
  'Arrows on the closed control can open it, step through values or do nothing.',
  {
    attributes: [['label', 'Priority']],
    options: ['Low', 'Medium', 'High'],
    props: { value: 'Low', closedArrowBehavior: 'step' },
    actions: {
      step: (el) => (el.closedArrowBehavior = 'step'),
      open: (el) => (el.closedArrowBehavior = 'open'),
      none: (el) => (el.closedArrowBehavior = 'none'),
      wrap: (el) => (el.wrap = true),
    },
    events: ['war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
