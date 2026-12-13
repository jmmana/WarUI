import { setWarTestIds } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F10',
  title: 'Environment-controlled test ID emission',
  expected:
    'The matrix of testIds, simulated environment and provider override is reflected in the rendered attributes and the byte count. A component-level setting overrides the provider.',
  controls: [
    choice('component', 'testIds (component)', 'auto', [
      'auto',
      'always',
      'never',
    ]),
    choice('env', 'Simulated environment', 'development', [
      'development',
      'test',
      'production',
    ]),
    choice('provider', 'Provider override', 'auto', [
      'auto',
      'always',
      'never',
    ]),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    setWarTestIds(values.provider as 'auto' | 'always' | 'never');
    accordion.testIds = values.component as 'auto' | 'always' | 'never';
    accordion.testIdsEnvironment = values.env as
      'development' | 'test' | 'production';
    accordion.items = ['a', 'b', 'c'].map((value) => ({
      value,
      header: value,
      content: value,
    }));
    setTimeout(() => {
      const bytes = accordion
        .getItems()
        .reduce(
          (sum, item) => sum + (item.shadowRoot?.innerHTML.length ?? 0),
          0,
        );
      log(
        `data-testid on root: ${String(accordion.hasAttribute('data-testid'))}; markup bytes: ${bytes}; data-state emitted: ${accordion.getItems()[0]?.getAttribute('data-state') ?? 'n/a'}`,
      );
      setWarTestIds('auto');
    }, 80);
  },
});
