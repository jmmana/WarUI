import { selectDemo } from '../../lib/select-demo-kit.js';

const tags = ['Design', 'Build', 'Review', 'Ship', 'Support'];

export default selectDemo(
  'SELE-A02-F25',
  'Reorderable selected tags',
  'Drag a tag, or press Alt+Arrow on a focused tag, to change the order of the value.',
  {
    attributes: [
      ['label', 'Pipeline'],
      ['multiple', true],
      ['reorderable-values', true],
    ],
    options: tags,
    props: { value: tags },
    events: ['war-reorder'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Reorderable on': (el) => (el.reorderableValues = true),
      'Reorderable off': (el) => (el.reorderableValues = false),
      'Move first tag to the end': (el) =>
        (
          el as unknown as { reorderValues(a: number, b: number): void }
        ).reorderValues(0, 4),
    },
  },
);
