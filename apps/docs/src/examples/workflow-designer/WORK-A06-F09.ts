import type { Example } from '../../lib/examples.js';
import {
  createChain,
  editingSources,
  renderEditing,
} from '../../lib/workflow-editing-example.js';

const example: Example = {
  featureId: 'WORK-A06-F09',
  title: 'Nudge with the arrow keys',
  description:
    'Alt and an arrow move the selected step a little; with Shift, further. Presses in quick succession are one step to undo.',
  expectedBehavior:
    'The readout follows the position; with the grid on, each press goes to the next grid line.',
  element: 'war-workflow-designer',
  status: 'stable',
  controls: [
    {
      name: 'small',
      label: 'Small step',
      type: 'number',
      default: 1,
      min: 1,
      max: 20,
    },
    {
      name: 'large',
      label: 'Large step',
      type: 'number',
      default: 10,
      min: 5,
      max: 100,
    },
    { name: 'grid', label: 'Use the grid', type: 'checkbox', default: false },
  ],
  sources: editingSources('{ nudgeStep: 1, nudgeStepLarge: 10 }'),
  async render(target, values) {
    const designer = await renderEditing(target, {
      value: createChain(['Start', 'Review', 'End']),
      selected: ['n1'],
      options: {
        nudgeStep: Number(values['small']),
        nudgeStepLarge: Number(values['large']),
        nudgeUsesGrid: values['grid'] === true,
      },
      events: ['move-end'],
      actions: {
        Left: (designer) => designer.nudge('left'),
        Right: (designer) => designer.nudge('right'),
        Up: (designer) => designer.nudge('up'),
        Down: (designer) => designer.nudge('down'),
      },
    });
    const readout = target.ownerDocument.createElement('p');
    readout.className = 'position';
    const show = () => {
      const at = designer.value.steps[1]?.position;
      readout.textContent = at
        ? `x ${Math.round(at.x)}, y ${Math.round(at.y)}`
        : 'Not moved yet';
    };
    designer.addEventListener('war-value-change', () => queueMicrotask(show));
    show();
    target.append(readout);
  },
};

export default example;
