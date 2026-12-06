import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F03',
    title: 'Focus management',
    description:
      'Move focus into and out of an interactive tip and track where it lands.',
    expectedBehavior:
      'Choose an action. The tracker shows where focus lands, and it returns to the trigger when the tip closes.',
    controls: [
      choice('action', 'Action', 'open', ['open', 'close', 'focus trigger']),
    ],
    render(target, { action }) {
      const { button, tip, output } = demo(target);
      const trigger = button('Delete file');
      const undo = button('Undo');
      undo.slot = 'actions';
      const tracker = output('Focus: none');
      const tooltip = tip(trigger, {
        content: 'The file moves to the bin.',
        interactive: true,
        trigger: 'click',
      });
      tooltip.append(undo);
      target.addEventListener('focusin', (event) => {
        const element = event.target as HTMLElement;
        tracker.textContent = `Focus: ${element.textContent?.trim() || element.localName}`;
      });
      if (action === 'open') trigger.click();
      else if (action === 'close') tooltip.hide();
      else tooltip.focusTarget();
    },
  },
  '<button type="button">Delete file</button>',
  [
    ['interactive', true],
    ['trigger', 'click'],
    ['content', 'The file moves to the bin.'],
  ],
);
