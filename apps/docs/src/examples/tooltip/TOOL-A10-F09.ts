import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F09',
    title: 'Data adapters',
    description:
      'An adapter maps the data shape of the application to the content of the tooltip.',
    expectedBehavior:
      'Pick an adapter: the data shape changes and the displayed text stays the same.',
    controls: [
      choice('adapter', 'Adapter', 'rest', ['rest', 'graphql', 'model']),
    ],
    render(target, { adapter }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const shapes: Record<string, unknown> = {
        rest: { title: 'Order 7' },
        graphql: { data: { order: { name: 'Order 7' } } },
        model: { Label: 'Order 7' },
      };
      const adapters: Record<string, (s: any) => string> = {
        rest: (s) => s.title,
        graphql: (s) => s.data.order.name,
        model: (s) => s.Label,
      };
      const shape = shapes[String(adapter)];
      const tooltip = tip(button('Adapter trigger'), {
        content: adapters[String(adapter)]!(shape),
        openDelay: 0,
      });
      log.textContent = `Input: ${JSON.stringify(shape)} -> content: ${tooltip.content}`;
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  'tip.content = toModel(response); // adapter converts the data shape',
);
