import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F26',
  'Lifecycle stress',
  'Mounting and removing selects reports war-destroy each time.',
  {
    options: many,
    attributes: [
      ['virtual', true],
      ['lazy-templates', true],
    ],
    events: ['war-destroy'],
    actions: {
      'Remove and restore': (el) => {
        const parent = el.parentElement;
        el.remove();
        parent?.append(el);
      },
    },
  },
);
