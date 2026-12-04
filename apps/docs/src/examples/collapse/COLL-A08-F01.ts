import { choice } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample({
  featureId: 'COLL-A08-F01',
  title: 'Plain JavaScript and HTML',
  description: 'Set an attribute or property and listen for a standard event.',
  expectedBehavior:
    'The first instance follows the attribute. The second is driven by a property. Both log their own events.',
  controls: [choice('attribute', 'Open attribute', 'open', ['open', 'closed'])],
  async render(target, { attribute }) {
    const first = await native(target, 'Attribute-driven instance');
    first.toggleAttribute('open', attribute === 'open');
    const second = await native(target, 'Property-driven instance');
    second.open = true;
    const output = panel(target, 'Event log');
    for (const element of [first, second]) {
      element.addEventListener('war-toggle', ({ detail }) => {
        output.value = `${element.label}: ${detail.open ? 'open' : 'closed'}`;
      });
    }
  },
});
