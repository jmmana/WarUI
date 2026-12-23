import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A07-F04',
  title: 'Edit a label in place',
  description:
    'Double click a step, or select it and press F2, to edit its name where it is drawn.',
  expectedBehavior:
    'Enter keeps the text and Escape restores it; the focus returns to the step.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'multiline',
      label: 'Several lines',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'maxLength',
      label: 'Longest name',
      type: 'number',
      default: 60,
      min: 10,
      max: 200,
    },
    {
      name: 'commitOnBlur',
      label: 'Keep the text when the field loses focus',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'dblclick',
      label: 'Double click',
      type: 'checkbox',
      default: true,
    },
    { name: 'f2', label: 'F2', type: 'checkbox', default: true },
    { name: 'enter', label: 'Enter', type: 'checkbox', default: false },
  ],
  sources: editingSources('{ labelEditing: { enabled: true, maxLength: 60 } }'),
  async render(target, values) {
    const triggers = (['dblclick', 'f2', 'enter'] as const).filter(
      (name) => values[name] === true,
    );
    await renderEditing(target, {
      value: createChain([
        'Start',
        'Triage',
        'Ask the customer for the missing details of the ticket',
        'End',
      ]),
      options: {
        labelEditing: {
          enabled: true,
          trigger: triggers,
          multiline: values['multiline'] === true,
          maxLength: Number(values['maxLength']),
          commitOnBlur: values['commitOnBlur'] === true,
        },
      },
      events: ['label-edit-start', 'label-edit-commit', 'label-edit-cancel'],
      actions: {
        'Edit the second step': (designer) => designer.startLabelEdit('n1'),
        Undo: (designer) => designer.undo(),
      },
    });
  },
};

export default example;
