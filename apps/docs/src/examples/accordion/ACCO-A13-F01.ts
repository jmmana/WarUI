import { accordionQuickStart } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F01',
  title: 'Typed quick-start example',
  expected:
    'Clicking a header toggles its panel. The source below matches the configured items, defaultValue and language.',
  controls: [
    choice('count', 'item count', '3', ['1', '2', '3', '4', '5', '6']),
    choice('expanded', 'initially expanded', 'first', ['none', 'first', 'last']),
    choice('language', 'source', 'ts', ['ts', 'js']),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    const start = accordionQuickStart({
      count: Number(values.count),
      expanded: values.expanded as 'first',
      language: values.language as 'ts',
    });
    accordion.items = start.items;
    accordion.defaultValue = start.defaultValue;
    log(start.source);
  },
});
