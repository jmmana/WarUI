import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F19',
  'Undo last removal',
  'Remove a chip: a prompt offers to put it back.',
  {
    attributes: [
      ['label', 'Recipients'],
      ['multiple', true],
    ],
    options: ['Alice', 'Bruno', 'Carla', 'Diego'],
    props: { value: ['Alice', 'Bruno', 'Carla'], undoDepth: 1 },
    events: ['war-removal-undone'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Remove Alice': (el) => el.setValue(['Bruno', 'Carla']),
      'undo()': (el) => (el as unknown as { undo(): void }).undo(),
    },
  },
);
