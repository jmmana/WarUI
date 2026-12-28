import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const PLACES = [
  [40, 20],
  [330, 45],
  [620, 10],
  [95, 150],
  [420, 175],
  [700, 160],
  [180, 300],
  [510, 320],
] as const;

/** Eight steps placed with no order. */
function createScattered() {
  const names = ['Start', 'Intake', 'Notify', 'Check', 'Sign', 'File'];
  const value = createChain([...names, 'Archive', 'End']);
  const steps = value.steps.map((step, index) => {
    const [x, y] = PLACES[index]!;
    return { ...step, position: { x, y } };
  });
  return { ...value, steps };
}

const example: Example = {
  featureId: 'WORK-A06-F12',
  title: 'Smart alignment guides',
  description:
    'While a step is dragged, a line appears where its edges or middle align with another step, and it snaps there. An aligned step wins over the grid.',
  expectedBehavior:
    'Lines show only during the drag; after the drop the alignment is announced.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'guides',
      label: 'Alignment guides',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'tolerance',
      label: 'Snap tolerance in pixels',
      type: 'number',
      default: 6,
      min: 2,
      max: 20,
    },
    {
      name: 'targets',
      label: 'Compare',
      type: 'select',
      default: 'both',
      options: [
        { value: 'both', label: 'both' },
        { value: 'edges', label: 'edges' },
        { value: 'centers', label: 'centers' },
      ],
    },
    {
      name: 'viewport',
      label: 'Only steps in view',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: editingSources(
    "{ alignmentGuides: true, snapTolerance: 6, guideTargets: 'both' }",
  ),
  async render(target, values) {
    await renderEditing(target, {
      value: createScattered(),
      options: {
        alignmentGuides: values['guides'] === true,
        snapTolerance: Number(values['tolerance']),
        guideTargets: values['targets'] as 'edges' | 'centers' | 'both',
        guideViewportOnly: values['viewport'] === true,
      },
      events: ['move-end'],
      actions: { Undo: (designer) => designer.undo() },
    });
  },
};

export default example;
