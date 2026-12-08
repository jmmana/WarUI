import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'TABS-A10-F11',
  title: 'Lazy loading and bundlers',
  description: 'loadTabs() imports and registers the element only when needed.',
  tag: 'war-tabs',
  markup: '<war-tabs></war-tabs>',
  code: "const { loadTabs } = await import('@warlockcode/warui');\nawait loadTabs();",
  setup: (element) => {
    (element as unknown as { items: unknown }).items = [
      { value: 'a', label: 'Overview' },
      { value: 'b', label: 'Billing' },
    ];
  },
  actions: [
    [
      'loadTabs()',
      async (element) => {
        const { loadTabs } = await import('@warlockcode/warui');
        return (await loadTabs()) === element.constructor
          ? 'war-tabs is registered'
          : 'another copy is registered';
      },
    ],
  ],
});
