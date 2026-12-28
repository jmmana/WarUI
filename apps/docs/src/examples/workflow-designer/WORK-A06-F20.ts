import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** Six steps, two of them approved and locked. */
function createLocked() {
  const names = ['Start', 'Draft', 'Legal review', 'Sign off', 'Send', 'End'];
  const value = createChain(names);
  const steps = value.steps.map((step) =>
    step.id === 'n2' || step.id === 'n3' ? { ...step, locked: true } : step,
  );
  return { ...value, steps };
}

const example: Example = {
  featureId: 'WORK-A06-F20',
  title: 'Lock steps',
  description:
    'A locked step stays where it is. The lock mode decides whether it can also be deleted or selected; the lock is saved with the flow.',
  expectedBehavior:
    'Dragging a locked step does nothing and its tooltip says why; in no-select mode a click passes through.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'Lock mode',
      type: 'select',
      default: 'position',
      options: [
        { value: 'position', label: 'position' },
        { value: 'full', label: 'full' },
        { value: 'no-select', label: 'no-select' },
      ],
    },
    { name: 'badge', label: 'Lock badge', type: 'checkbox', default: true },
    {
      name: 'block',
      label: 'A locked step holds the whole selection',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: editingSources("{ lockMode: 'position', showLockBadge: true }"),
  async render(target, values) {
    await renderEditing(target, {
      value: createLocked(),
      options: {
        lockMode: values['mode'] as 'position' | 'full' | 'no-select',
        showLockBadge: values['badge'] === true,
        lockedInSelection: values['block'] === true ? 'block' : 'skip',
      },
      events: ['lock-change', 'elements-deleted'],
      actions: {
        'Lock selection': (designer) => designer.lock(),
        'Unlock selection': (designer) => designer.unlock(),
        'Unlock all': (designer) =>
          designer.unlock(designer.value.steps.map((step) => step.id)),
      },
    });
  },
};

export default example;
