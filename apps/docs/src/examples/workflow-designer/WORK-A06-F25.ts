import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A06-F25',
  title: 'Cancel a gesture, undo an edit',
  description:
    'Escape during a drag or a resize puts everything back and records nothing. Each finished gesture is one entry, and undo brings back what was selected.',
  expectedBehavior:
    'The history lists one named entry per gesture; a cancelled one adds none.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'history',
      label: 'Show the history',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'coalesce',
      label: 'Join quick nudges',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: editingSources(
    '{ resizable: true, history: { coalesceNudges: true } }',
  ),
  async render(target, values) {
    const designer = await renderEditing(target, {
      value: createChain(['Start', 'Draft', 'Review', 'End']),
      options: {
        resizable: true,
        history: { coalesceNudges: values['coalesce'] === true },
      },
      events: ['manipulation-cancel'],
      actions: {
        Undo: (designer) => designer.undo(),
        Redo: (designer) => designer.redo(),
      },
    });
    if (values['history'] !== true) return;
    const list = target.ownerDocument.createElement('ol');
    list.setAttribute('aria-label', 'History');
    const show = () => {
      const items = designer.getHistory().map((entry) => {
        const item = target.ownerDocument.createElement('li');
        item.textContent = entry.isApplied
          ? entry.label
          : `${entry.label} (undone)`;
        return item;
      });
      list.replaceChildren(...items);
    };
    designer.addEventListener('war-history-change', show);
    target.append(list);
  },
};

export default example;
