import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A07-F13',
  title: 'Read the history',
  description:
    'getHistory() gives each edit with its label, type, time and the ids it touched.',
  expectedBehavior:
    'Each edit adds an entry; Undo moves it to the redo entries.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'redo',
      label: 'Include the redo stack',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'describe',
      label: 'Richer labels with describe()',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: editingSources(
    '{ history: { describe: (entry) => `${entry.type}: ${entry.affectedIds}` } }',
  ),
  async render(target, values) {
    const designer = await renderEditing(target, {
      value: createChain(['Start', 'Review', 'Approve', 'End']),
      options:
        values['describe'] === true
          ? {
              history: {
                describe: (entry) =>
                  `${entry.label} (${entry.affectedIds.join(', ')})`,
              },
            }
          : {},
      events: ['history-change'],
      actions: {
        'Add a step': (designer) => designer.addStep('action', { after: 'n1' }),
        Undo: (designer) => designer.undo(),
        Redo: (designer) => designer.redo(),
      },
    });
    const viewer = target.ownerDocument.createElement('pre');
    viewer.className = 'history-viewer';
    viewer.tabIndex = 0;
    viewer.setAttribute('role', 'region');
    viewer.setAttribute('aria-label', 'History');
    viewer.setAttribute('aria-live', 'polite');
    viewer.style.cssText = 'max-block-size: 16rem; overflow: auto';
    const show = () => {
      const entries = designer
        .getHistory()
        .filter((entry) => values['redo'] === true || entry.isApplied);
      viewer.textContent = JSON.stringify(entries, null, 2);
    };
    designer.addEventListener('war-history-change', show);
    show();
    target.append(viewer);
  },
};

export default example;
