import {
  frameworkExample,
  native,
  panel,
} from '../../lib/empty-state-framework-example.js';
import { choice } from '../../lib/element-example.js';

export default frameworkExample({
  featureId: 'EMPT-A08-F01',
  title: 'Plain JavaScript and HTML',
  description: 'Set an attribute and listen for a composed custom event.',
  expectedBehavior:
    'The first instance changes tone. Both instances report their own actions.',
  controls: [choice('tone', 'Tone', 'neutral', ['neutral', 'info', 'warning'])],
  async render(target, { tone }) {
    const first = await native(target, 'Attribute-driven instance');
    first.setAttribute('tone', String(tone));
    const second = await native(target, 'Property-driven instance');
    second.tone = 'success';
    const output = panel(target, 'Event log');
    for (const element of [first, second]) {
      element.addEventListener('war-action', ({ detail }) => {
        output.value = `${element.title}: ${detail.action}`;
      });
    }
  },
});
