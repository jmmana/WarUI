import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A06-F03',
  title: 'Select from the application',
  description:
    'A list beside the flow selects its steps by id, and follows what is selected on the canvas. A controlled selection changes only when the application sets it.',
  expectedBehavior:
    'A name in the list selects its step; unknown ids are ignored; in controlled mode a click only reports until you accept it.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'controlled',
      label: 'Controlled selection',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'scroll',
      label: 'Scroll into view on select',
      type: 'checkbox',
      default: true,
    },
    { name: 'ids', label: 'Ids to select', type: 'text', default: 'n3, n7' },
  ],
  sources: editingSources('{}'),
  async render(target, values) {
    const names = ['Start', 'Receive', 'Classify', 'Check', 'Price', 'Review'];
    names.push('Escalate to manager', 'Approve', 'Sign', 'Send', 'Archive');
    const value = createChain([...names, 'End']);
    let asked: readonly string[] = [];
    const scroll = values['scroll'] === true;
    const designer = await renderEditing(target, {
      value,
      events: ['selection-change'],
      actions: {
        'Select the typed ids': (designer) =>
          designer.select(
            String(values['ids'])
              .split(',')
              .map((id) => id.trim()),
            { scroll },
          ),
        'Clear selection': (designer) => designer.clearSelection(),
        'Accept the request': (designer) => (designer.selection = asked),
      },
    });
    if (values['controlled'] === true) designer.selection = [];
    const list = target.ownerDocument.createElement('ul');
    list.setAttribute('aria-label', 'Steps');
    const items = value.steps.map((step) => {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = step.label ?? step.id;
      button.addEventListener('click', () => {
        if (designer.selection) designer.selection = [step.id];
        else void designer.select(step.id, { scroll });
      });
      const item = target.ownerDocument.createElement('li');
      item.append(button);
      list.append(item);
      return [step.id, button] as const;
    });
    const mark = () => {
      for (const [id, button] of items)
        button.setAttribute('aria-pressed', String(designer.isSelected(id)));
    };
    designer.addEventListener('war-selection-change', (event) => {
      asked = (event as CustomEvent<{ current: string[] }>).detail.current;
    });
    designer.addEventListener('war-select', mark);
    mark();
    target.append(list);
  },
};

export default example;
