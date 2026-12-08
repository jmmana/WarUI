import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F06',
    title: 'State attributes for styling',
    description:
      'The host reflects open, hovered, focused, selected, disabled, loading and empty as :state() and as the data-state attribute, so styles react without scripts.',
    expectedBehavior:
      'Toggle the states. The panel lists data-state at once and the CSS rule colours the trigger.',
    controls: [
      check('loading', 'Loading'),
      check('selected', 'Selected trigger'),
      check('disabled', 'Disabled trigger'),
    ],
    render(target, { loading, selected, disabled }) {
      const { doc, button, tip, output } = demo(target);
      const sheet = doc.createElement('style');
      sheet.textContent =
        "war-tooltip[data-state~='selected'] button { outline: 2px solid oklch(65% 0.15 250); } war-tooltip[data-state~='loading'] button { opacity: 0.6; }";
      target.append(sheet);
      const trigger = button('Filter');
      if (selected === true) trigger.setAttribute('aria-pressed', 'true');
      if (disabled === true) trigger.setAttribute('aria-disabled', 'true');
      const tooltip = tip(trigger, {
        content: 'Filters the list.',
        loading: loading === true,
      });
      const report = output('');
      const update = () => {
        report.textContent = `data-state="${tooltip.getAttribute('data-state') ?? ''}"`;
      };
      new MutationObserver(update).observe(tooltip, {
        attributes: true,
        attributeFilter: ['data-state'],
      });
      update();
      tooltip.addEventListener('pointerenter', update);
    },
  },
  '<button type="button" aria-pressed="true">Filter</button>',
  [
    ['loading', true],
    ['content', 'Filters the list.'],
  ],
  "war-tooltip[data-state~='selected'] button {\n  outline: 2px solid oklch(65% 0.15 250);\n}",
);
