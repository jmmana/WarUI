import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** A sub-process, collapsed, with two checks inside it. */
function createGrouped() {
  const value = createChain(['Start', 'Submit', 'Checks', 'Approve', 'End']);
  const inside = ['Verify identity', 'Verify budget'].map((label, index) => ({
    id: `check${index}`,
    type: 'action',
    label,
    parent: 'n2',
  }));
  const steps = value.steps.map((step) =>
    step.id === 'n2' ? { ...step, collapsed: true } : step,
  );
  return {
    steps: [...steps, ...inside],
    connections: [
      ...value.connections,
      { id: 'inner', from: 'check0', to: 'check1' },
    ],
  };
}

const example: Example = {
  featureId: 'WORK-A06-F06',
  title: 'Select all, invert and clear',
  description:
    'Control+A or Command+A selects everything in scope, Escape clears, and the toolbar buttons also invert. Steps inside a collapsed step stay out unless the scope is that container.',
  expectedBehavior:
    'Select two steps and invert to get all the others; with the container scope and Checks selected, select all takes what is inside it.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'scope',
      label: 'Scope of select all',
      type: 'select',
      options: [
        { value: 'diagram', label: 'diagram' },
        { value: 'container', label: 'container' },
        { value: 'nodes-only', label: 'nodes-only' },
      ],
      default: 'diagram',
    },
  ],
  sources: editingSources("{ selectAllScope: 'diagram' }"),
  async render(target, values) {
    const scope = values['scope'] as 'diagram' | 'container' | 'nodes-only';
    await renderEditing(target, {
      value: createGrouped(),
      options: { selectAllScope: scope },
      events: ['selection-change'],
      actions: {
        'Select all': (designer) => designer.selectAll(),
        Invert: (designer) => designer.invertSelection(),
        Clear: (designer) => designer.clearSelection(),
      },
    });
    const keys = target.ownerDocument.createElement('p');
    keys.textContent =
      'Keys: Control+A or Command+A selects all; Escape clears.';
    target.append(keys);
  },
};

export default example;
