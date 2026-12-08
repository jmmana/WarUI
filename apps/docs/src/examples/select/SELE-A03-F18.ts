import { selectDemo } from '../../lib/select-demo-kit.js';

const people = ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret'];

export default selectDemo(
  'SELE-A03-F18',
  'Drag-and-Drop Tag Reordering',
  'Drag a chip onto another chip to move it; the event reports from and to.',
  {
    attributes: [
      ['label', 'Reviewers'],
      ['multiple', true],
      ['reorderable-values', true],
    ],
    options: people,
    props: { value: people },
    events: ['war-reorder'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Reordering on': (el) => (el.reorderableValues = true),
      'Reordering off': (el) => (el.reorderableValues = false),
    },
  },
);
