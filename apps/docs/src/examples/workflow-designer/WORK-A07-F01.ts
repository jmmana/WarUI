import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const VALUE = createChain(['Start', 'Submit', 'Review', 'Approve', 'End']);

const example: Example = {
  featureId: 'WORK-A07-F01',
  title: 'Undo and redo',
  description:
    'Every edit, such as adding, moving, connecting, renaming or removing, is one step to take back. Drag a step, then press Control+Z or Command+Z.',
  expectedBehavior:
    'The counter follows each edit; a new edit empties the redo stack; with history off both buttons stay disabled.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    { name: 'history', label: 'History', type: 'checkbox', default: true },
    {
      name: 'keys',
      label: 'Keyboard shortcuts',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'redo',
      label: 'Redo shortcut',
      type: 'select',
      options: [
        { value: 'mod+y', label: 'Ctrl+Y' },
        { value: 'mod+shift+z', label: 'Ctrl+Shift+Z' },
      ],
      default: 'mod+shift+z',
    },
  ],
  sources: editingSources('{ history: { enabled: true } }'),
  async render(target, values) {
    const keys = values['keys'] === true;
    const designer = await renderEditing(target, {
      value: VALUE,
      options: {
        history: { enabled: values['history'] === true },
        keyboardShortcuts: {
          undo: keys ? 'mod+z' : [],
          redo: keys ? String(values['redo']) : [],
        },
      },
      events: ['history-change'],
      actions: {
        Undo: (designer) => designer.undo(),
        Redo: (designer) => designer.redo(),
        'Reset demo': (designer) => (designer.value = structuredClone(VALUE)),
      },
    });
    const counter = target.ownerDocument.createElement('p');
    counter.className = 'undo-count';
    const count = () => {
      const entries = designer.getHistory();
      const undo = entries.filter((entry) => entry.isApplied).length;
      counter.textContent = `Undo: ${undo}. Redo: ${entries.length - undo}.`;
    };
    designer.addEventListener('war-history-change', count);
    designer.addEventListener('war-value-change', () => queueMicrotask(count));
    count();
    target.append(counter);
  },
};

export default example;
