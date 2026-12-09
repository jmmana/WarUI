import type { WarSidebar } from '@warlockcode/warui';
import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'SIDE-A10-F11',
  title: 'Lazy loading and bundlers',
  description:
    'loadSidebar() imports and registers the element only when needed.',
  tag: 'war-sidebar',
  markup: '<war-sidebar label="Main"></war-sidebar>',
  code: "const { loadSidebar } = await import('@warlockcode/warui');\nawait loadSidebar();",
  setup: (element) => {
    (element as WarSidebar).items = [
      { id: 'home', label: 'Home' },
      { id: 'users', label: 'Users' },
    ];
  },
  actions: [
    [
      'loadSidebar()',
      async (element) => {
        const { loadSidebar } = await import('@warlockcode/warui');
        return (await loadSidebar()) === element.constructor
          ? 'war-sidebar is registered'
          : 'another copy is registered';
      },
    ],
  ],
});
