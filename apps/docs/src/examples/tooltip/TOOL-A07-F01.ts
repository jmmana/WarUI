import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F01',
    title: 'Role and accessible name',
    description:
      'Give an icon-only trigger a name and show the computed name and description.',
    expectedBehavior:
      'Turn the label off and the readout reports a missing name; turn it on and the name and description appear.',
    controls: [check('label', 'Provide accessible-label', true)],
    render(target, { label }) {
      const { button, tip, output } = demo(target);
      const trigger = button('');
      const readout = output('');
      const tooltip = tip(trigger, {
        content: 'Saves the current plan.',
        accessibleLabel: label === true ? 'Save plan' : '',
        open: true,
      });
      const render = () => {
        const { name, description, role } = tooltip.describe();
        readout.textContent = `Name: ${name || '(missing)'} | Role: ${role} | Description: ${description}`;
      };
      void tooltip.updateComplete.then(render);
    },
  },
  '<button type="button"></button>',
  [
    ['accessible-label', 'Save plan'],
    ['content', 'Saves the current plan.'],
  ],
);
