import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** A chain whose three review steps start selected. */
const VALUE = createChain([
  'Start',
  'Draft review',
  'Legal review',
  'Final review',
  'End',
]);

const example: Example = {
  featureId: 'WORK-A07-F06',
  title: 'Copy and paste',
  description:
    'Copy keeps the selected steps and the connections among them; paste adds them under new ids, a little further each time. Control+C and Control+V, or Command on a Mac.',
  expectedBehavior:
    'The pasted steps are selected, the first one has the focus, and each paste is one step to undo.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'x',
      label: 'Paste offset X',
      type: 'number',
      default: 260,
      min: -400,
      max: 400,
    },
    {
      name: 'y',
      label: 'Paste offset Y',
      type: 'number',
      default: 24,
      min: -400,
      max: 400,
    },
    {
      name: 'cascade',
      label: 'Cascade repeated pastes',
      type: 'checkbox',
      default: true,
    },
    { name: 'prefix', label: 'Id prefix', type: 'text', default: 'copy' },
  ],
  sources: editingSources('{ clipboard: { pasteOffset: { x: 260, y: 24 } } }'),
  async render(target, values) {
    let number = 0;
    const prefix = String(values['prefix']).trim();
    await renderEditing(target, {
      value: VALUE,
      selected: ['n1', 'n2', 'n3'],
      options: {
        clipboard: {
          pasteOffset: { x: Number(values['x']), y: Number(values['y']) },
          cascade: values['cascade'] === true,
          ...(prefix && { idGenerator: () => `${prefix}-${(number += 1)}` }),
        },
      },
      events: ['copy', 'paste'],
      actions: {
        Copy: (designer) => designer.copy(),
        Paste: (designer) => designer.paste(),
      },
    });
  },
};

export default example;
