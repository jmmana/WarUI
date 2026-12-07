import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F05',
    title: 'Blazor integration',
    description:
      'The Blazor component binds model values and render fragments without manual interop.',
    expectedBehavior:
      'Switch the bound model: the model panel shows the same text as the tooltip.',
    controls: [choice('binding', 'Model', 'Model A', ['Model A', 'Model B'])],
    render(target, { binding }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const model = { Text: String(binding) };
      const tooltip = tip(button('Blazor trigger'), {
        content: model.Text,
        openDelay: 0,
      });
      log.textContent = `Model.Text = ${model.Text}; tooltip content = ${tooltip.content}`;
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "tip.addEventListener('war-content-change', () => dotnet.invokeMethodAsync('OnChange', tip.content));",
);
