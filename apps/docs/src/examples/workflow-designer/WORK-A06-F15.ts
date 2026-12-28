import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const PLACES = [
  [20, 10],
  [290, 90],
  [95, 200],
  [520, 260],
  [240, 370],
] as const;

/** Five tasks placed with no order. */
function createMessy() {
  const value = createChain(['Intake', 'Triage', 'Draft', 'Check', 'Publish']);
  const steps = value.steps.map((step, index) => {
    const [x, y] = PLACES[index]!;
    return { ...step, type: 'action', position: { x, y } };
  });
  return { ...value, steps };
}

const example: Example = {
  featureId: 'WORK-A06-F15',
  title: 'Align and distribute',
  description:
    'Buttons align the selected steps, or spread them with the outermost ones fixed. Each is one step to undo; locked steps stay and are aligned to.',
  expectedBehavior:
    'The steps slide to their places at once; with two selected the distribute buttons are off.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'reference',
      label: 'Align to',
      type: 'select',
      default: 'selection-bounds',
      options: [
        { value: 'selection-bounds', label: 'selection-bounds' },
        { value: 'first-selected', label: 'first-selected' },
        { value: 'last-selected', label: 'last-selected' },
      ],
    },
  ],
  sources: editingSources(
    "{ arrangeToolbar: true, alignReference: 'selection-bounds' }",
  ),
  async render(target, values) {
    const all = ['n0', 'n1', 'n2', 'n3', 'n4'];
    await renderEditing(target, {
      value: createMessy(),
      selected: all,
      options: {
        arrangeToolbar: true,
        alignReference: values['reference'] as
          'selection-bounds' | 'first-selected' | 'last-selected',
      },
      events: ['move-end'],
      actions: {
        'Align middle': (designer) => designer.align('middle'),
        'Distribute horizontally': (designer) =>
          designer.distribute('horizontal'),
        'Equal vertical gaps': (designer) =>
          designer.distribute('vertical', { by: 'gap' }),
        Undo: (designer) => designer.undo(),
      },
    });
  },
};

export default example;
