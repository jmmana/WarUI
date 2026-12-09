import { selectDemo, food, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F20',
  'Per-group select-all',
  'Group headings select their own options; the global checkbox shows the combined state.',
  {
    attributes: [multi, ['label', 'Food']],
    options: food,
    props: { groupSelect: true, selectAll: true, value: ['Apple'] },
    actions: {
      'selectGroup(Vegetables)': (el) =>
        (el as unknown as { selectGroup(g: string): void }).selectGroup(
          'Vegetables',
        ),
      'clearGroup(Vegetables)': (el) =>
        (el as unknown as { clearGroup(g: string): void }).clearGroup(
          'Vegetables',
        ),
    },
    events: ['war-group-select-all'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
