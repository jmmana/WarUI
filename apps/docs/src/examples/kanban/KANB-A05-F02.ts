import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

const labelDefinitions = [
  { id: 'Docs', color: '#1d4ed8' },
  { id: 'Bug', color: '#b91c1c' },
  { id: 'Backend', color: '#facc15' },
];

export default {
  featureId: 'KANB-A05-F02',
  title: 'Tags and coloured labels',
  description: 'Show the tags of a card with one colour per tag on the board.',
  expectedBehavior:
    'Docs, Bug and Backend take their colour from the dictionary; Design has none and stays neutral.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'labelDefinitions',
      type: 'KanbanLabelDefinition[]',
      description: 'Shared text and colour of tags, matched by id or text.',
    },
    {
      kind: 'Property',
      name: 'tagVariant',
      type: "'filled' | 'outline' | 'dot'",
      description: 'Look of the chips; filled picks black or white text.',
    },
  ],
  sources: workSources(
    `board.labelDefinitions = ${JSON.stringify(labelDefinitions)};\nboard.tagVariant = 'filled';`,
  ),
  render(target) {
    createWorkBoard(target, { labelDefinitions, tagVariant: 'filled' });
  },
} satisfies Example;
