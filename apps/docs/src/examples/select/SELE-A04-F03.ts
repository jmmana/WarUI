import { selectDemo } from '../../lib/select-demo-kit.js';

const status = { draft: 'Draft', live: 'Published', archived: 'Archived' };

export default selectDemo(
  'SELE-A04-F03',
  'Object Map Source',
  'A plain object or a Map: keys become values, entries become labels.',
  {
    attributes: [['label', 'Status']],
    props: { options: status, value: 'draft' },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Plain object': (el) => (el.options = status),
      Map: (el) => (el.options = new Map(Object.entries(status))),
      'Order: label': (el) => (el.mapOrder = 'label-asc'),
      'Order: insertion': (el) => (el.mapOrder = 'insertion'),
    },
  },
);
