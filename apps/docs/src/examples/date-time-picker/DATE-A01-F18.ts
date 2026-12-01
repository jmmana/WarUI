import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F18',
  title: 'Community adapter registration and selection',
  description:
    'Register an adapter under a name and select it with adapter="name". Switching adapters converts the current value without emitting.',
  expectedBehavior:
    'The "epoch-days" adapter represents a date as a day count. Selecting it by name converts the current value without a value-change. Selecting an unknown name raises an error that lists the registered names.',
  controls: [
    select('adapter', 'adapter', 'epoch-days', [
      'native',
      'epoch-days',
      'missing',
    ]),
  ],
  api: [
    {
      kind: 'Function',
      name: 'registerAdapter(adapter)',
      type: '(adapter: WarDateAdapter) => void',
      description: 'Registers an adapter by its name.',
    },
    {
      kind: 'Property',
      name: 'adapter',
      type: 'WarDateAdapter | string',
      description: 'An instance or a registered name.',
    },
  ],
  attributes: [['value-type', 'adapter']],
  script:
    "import { registerAdapter } from '@warlockcode/warui-core';\nregisterAdapter(epochDaysAdapter);\npicker.adapter = 'epoch-days';",
  async setup(h, v) {
    const core = await import('@warlockcode/warui-core');
    const days = {
      name: 'epoch-days',
      isValid: (x: unknown): x is { days: number } =>
        typeof x === 'object' && x !== null && 'days' in x,
      toInstant: (x: { days: number }) => x.days * 86_400_000,
      fromInstant: (ms: number) => ({ days: Math.floor(ms / 86_400_000) }),
    };
    core.registerAdapter(days);
    h.log(`registered: ${core.registeredAdapterNames().join(', ')}`);
    try {
      const adapter = core.resolveAdapter(String(v.adapter));
      h.el.valueType = 'adapter';
      h.el.adapter = String(v.adapter);
      await h.el.updateComplete;
      h.el.setValue(adapter.fromInstant(Date.UTC(2024, 2, 15)), {
        silent: true,
      });
      h.log(`adapter = ${String(v.adapter)}; value converted without an event`);
    } catch (error) {
      h.log((error as Error).message);
    }
  },
});
