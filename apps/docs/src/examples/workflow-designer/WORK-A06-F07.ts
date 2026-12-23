import type { Example } from '../../lib/examples.js';
import {
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const link = (from: string, to: string, output?: string) => ({
  id: `${from}-${to}`,
  from,
  to,
  ...(output ? { output } : {}),
});

/** A request that is approved or sent back, then filed. */
const branching = {
  steps: [
    { id: 'start', type: 'start', label: 'Start' },
    { id: 'check', type: 'decision', label: 'Check request' },
    { id: 'review', type: 'action', label: 'Review' },
    { id: 'reply', type: 'action', label: 'Ask for changes' },
    { id: 'end', type: 'end', label: 'Filed' },
  ],
  connections: [
    link('start', 'check'),
    link('check', 'review', 'yes'),
    link('check', 'reply', 'no'),
    link('review', 'end'),
    link('reply', 'end'),
  ],
};

const example: Example = {
  featureId: 'WORK-A06-F07',
  title: 'Move and select with the keyboard',
  description:
    'Tab enters the diagram once. Arrows move the focus, Space toggles the selection, Enter edits, l goes to the connections of the step and Escape comes back. Alt and an arrow nudge.',
  expectedBehavior:
    'A dashed ring marks the focused step, apart from the selection; an arrow with no step in its direction leaves it there.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'Navigation mode',
      type: 'select',
      options: [
        { value: 'spatial', label: 'spatial' },
        { value: 'graph-order', label: 'graph-order' },
        { value: 'tab-order', label: 'tab-order' },
      ],
      default: 'spatial',
    },
    {
      name: 'ring',
      label: 'Show focus ring',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: editingSources("{ navigationMode: 'graph-order' }"),
  async render(target, values) {
    await renderEditing(target, {
      value: branching,
      options: {
        navigationMode: values['mode'] as 'spatial' | 'graph-order',
        showFocusRing: values['ring'] === true,
        labelEditing: { enabled: true },
      },
      events: ['focus-change', 'selection-change'],
      actions: {},
    });
    const designer = target.querySelector('war-workflow-designer')!;
    await designer.updateComplete;
    designer.focus('start');
  },
};

export default example;
