import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F21',
  'Multi-level undo and redo stack',
  'Up to five removals can be undone and redone.',
  {
    attributes: [
      ['label', 'Recipients'],
      ['multiple', true],
    ],
    options: ['Alice', 'Bruno', 'Carla', 'Diego'],
    props: { value: ['Alice', 'Bruno', 'Carla', 'Diego'], undoDepth: 5 },
    events: ['war-history-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Remove last': (el) =>
        el.setValue((el.getValue() as string[]).slice(0, -1)),
      Undo: (el) => (el as unknown as { undo(): void }).undo(),
      Redo: (el) => (el as unknown as { redo(): void }).redo(),
    },
  },
);
