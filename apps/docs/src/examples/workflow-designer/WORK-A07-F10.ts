import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';
import type { WarWorkflowDesigner } from '@warlockcode/warui';

const example: Example = {
  featureId: 'WORK-A07-F10',
  title: 'Several changes as one',
  description:
    'A transaction keeps a scripted change as one undo step, or puts everything back when it fails.',
  expectedBehavior:
    'With batching one Undo removes the whole stage; with the error nothing changes.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    { name: 'batch', label: 'Batching', type: 'checkbox', default: true },
    {
      name: 'fail',
      label: 'Throw an error midway',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'label',
      label: 'Name of the change',
      type: 'text',
      default: 'Insert approval stage',
    },
  ],
  sources: editingSources('{}'),
  async render(target, values) {
    // Seven changes: four steps inserted one after another, three of them named.
    const insertStage = async (designer: WarWorkflowDesigner) => {
      let after = 'n1';
      for (let index = 1; index <= 4; index += 1) {
        after = (await designer.addStep('action', { after }))!;
        if (index < 4)
          await designer.updateStep(after, { label: `Approval ${index}` });
        if (values['fail'] === true && index === 2)
          throw new Error('Stopped midway');
      }
    };
    const designer = await renderEditing(target, {
      value: createChain(['Start', 'Request', 'End']),
      events: ['transaction-commit', 'transaction-rollback'],
      actions: {
        'Insert approval stage': (designer) =>
          values['batch'] === true
            ? designer.transaction(String(values['label']), () =>
                insertStage(designer),
              )
            : insertStage(designer),
        Undo: (designer) => designer.undo(),
      },
    });
    const counter = target.ownerDocument.createElement('p');
    counter.className = 'undo-count';
    counter.setAttribute('aria-live', 'polite');
    const count = () => {
      const applied = designer.getHistory().filter((entry) => entry.isApplied);
      counter.textContent = `Undo stack: ${applied.length}. ${applied.at(-1)?.label ?? ''}`;
    };
    designer.addEventListener('war-history-change', count);
    count();
    target.append(counter);
  },
};

export default example;
