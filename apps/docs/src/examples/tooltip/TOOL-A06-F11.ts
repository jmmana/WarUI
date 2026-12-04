import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F11',
    title: 'Custom parts and slots',
    description: 'Style the bubble and title and supply an icon and action.',
    expectedBehavior:
      'Open the tip and select Use suggestion. Toggle the part styles to see the same dialog with a custom border and heading.',
    controls: [check('style', 'Apply part styles', true)],
    render(target, values) {
      const { doc, stage, button, tip, output } = demo(target);
      const trigger = button('Format suggestion');
      const tooltip = tip(trigger, {
        trigger: 'click focus',
        interactive: true,
        title: 'Suggested format',
        content: 'Use a month and year in the report name.',
        arrow: true,
      });
      const icon = doc.createElement('span');
      icon.slot = 'icon';
      icon.textContent = '★';
      const result = output('Awaiting a choice');
      const action = button('Use suggestion', () => {
        result.textContent = 'Suggestion selected';
      });
      action.slot = 'actions';
      tooltip.append(icon, action);
      if (values.style === true) {
        const style = doc.createElement('style');
        style.textContent =
          'war-tooltip::part(bubble) { border: 2px solid var(--war-color-primary); } war-tooltip::part(title) { font-style: italic; }';
        stage.append(style);
      }
    },
  },
  '<button type="button">Format suggestion</button><span slot="icon">★</span><button slot="actions">Use suggestion</button>',
  [
    ['interactive', true],
    ['title', 'Suggested format'],
    ['content', 'Use a month and year in the report name.'],
  ],
  'war-tooltip::part(bubble) { border: 2px solid var(--war-color-primary); }\nwar-tooltip::part(title) { font-style: italic; }',
);
