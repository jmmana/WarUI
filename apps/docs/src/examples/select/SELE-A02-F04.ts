import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F04',
  'Selection order preservation',
  'Tags keep the order of selection, or follow the list with tag-order.',
  {
    attributes: [multi],
    options: plain,
    props: { value: ['Thyme', 'Basil'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'List order': (el) => (el.tagOrder = 'list'),
      'Selection order': (el) => (el.tagOrder = 'selection'),
    },
  },
);
