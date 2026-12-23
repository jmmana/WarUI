import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

/** A split that fans out to four tasks. */
function createFanOut() {
  const names = ['Start', 'Assign', 'Legal', 'Finance', 'Security', 'Privacy'];
  const value = createChain(names);
  const steps = value.steps.map((step) =>
    step.id === 'n1' ? { ...step, type: 'split' } : step,
  );
  const connections = [2, 3, 4, 5].map((task) => ({
    id: `f${task}`,
    from: 'n1',
    to: `n${task}`,
  }));
  return {
    steps,
    connections: [{ id: 'c0', from: 'n0', to: 'n1' }, ...connections],
  };
}

const example: Example = {
  featureId: 'WORK-A06-F02',
  title: 'Add and toggle with Shift, Control and Command',
  description:
    'Shift-click adds a step and Control-click, or Command-click on a Mac, toggles it. Space and Shift+Space do the same from the keyboard.',
  expectedBehavior:
    'The count follows each modified click; with multiple selection off one step stays selected.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'multi',
      label: 'Multiple selection',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'shift',
      label: 'Shift',
      type: 'select',
      options: [
        { value: 'add', label: 'add' },
        { value: 'toggle', label: 'toggle' },
      ],
      default: 'add',
    },
    {
      name: 'mod',
      label: 'Control / Command',
      type: 'select',
      options: [
        { value: 'toggle', label: 'toggle' },
        { value: 'add', label: 'add' },
      ],
      default: 'toggle',
    },
    {
      name: 'platform',
      label: 'Platform',
      type: 'select',
      options: [
        { value: 'auto', label: 'auto' },
        { value: 'mac', label: 'mac' },
        { value: 'pc', label: 'pc' },
      ],
      default: 'auto',
    },
  ],
  sources: editingSources(
    "{ multiSelect: true, modifierMap: { shift: 'add', ctrl: 'toggle' } }",
  ),
  async render(target, values) {
    const action = (name: string) =>
      values[name] === 'add' ? ('add' as const) : ('toggle' as const);
    const designer = await renderEditing(target, {
      value: createFanOut(),
      options: {
        multiSelect: values['multi'] === true,
        modifierMap: {
          shift: action('shift'),
          ctrl: action('mod'),
          meta: action('mod'),
        },
        platform: values['platform'] as 'auto' | 'mac' | 'pc',
      },
      events: [],
      actions: {},
    });
    const count = target.ownerDocument.createElement('p');
    count.className = 'selection-count';
    const show = () =>
      (count.textContent = `Selected: ${designer.getSelection().length}`);
    designer.addEventListener('war-selection-change', show);
    show();
    target.append(count);
  },
};

export default example;
