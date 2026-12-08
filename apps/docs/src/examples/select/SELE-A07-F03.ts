import { selectDemo } from '../../lib/select-demo-kit.js';

const groups = [
  { label: 'Fruit', options: ['Apple', 'Cherry', 'Mango'] },
  { label: 'Vegetables', options: ['Carrot', 'Leek', 'Potato'] },
  { label: 'Herbs', options: ['Basil', 'Mint'] },
];

export default selectDemo(
  'SELE-A07-F03',
  'Custom group header templates',
  'A group heading template gets the label, options and counts.',
  {
    attributes: [['label', 'Food']],
    options: groups,
    props: {
      renderGroup: (label: string, _: number, g: { options: unknown[] }) =>
        `🗂 ${label} · ${g.options.length} items`,
    },
    actions: {
      'default heading': (el) => (el.renderGroup = undefined),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
