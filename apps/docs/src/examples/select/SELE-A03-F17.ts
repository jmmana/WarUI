import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F17',
  'Tag Display Order',
  'Chips follow the selection order or the list order.',
  {
    attributes: [multi],
    options: plain,
    props: { value: ['Thyme', 'Basil'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: { 'By list': (el) => (el.tagOrder = 'list') },
  },
);
