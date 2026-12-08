import type { WarSidebar } from '@warlockcode/warui';
import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'SIDE-A10-F12',
  title: 'Testing utilities per framework',
  description:
    'Helpers set data, drive the sidebar and read its state without internal markup.',
  tag: 'war-sidebar',
  markup: '<war-sidebar label="Main"></war-sidebar>',
  code: "await warSidebarTestUtils.activate(sidebar, 'users');",
  setup: (element) => {
    (element as WarSidebar).items = [
      { id: 'home', label: 'Home' },
      { id: 'users', label: 'Users' },
    ];
  },
  actions: [
    [
      'activate("users")',
      async (element) => {
        const { warSidebarTestUtils } = await import('@warlockcode/warui');
        const state = await warSidebarTestUtils.activate(
          element as WarSidebar,
          'users',
        );
        return JSON.stringify(state);
      },
    ],
    [
      'toggle()',
      async (element) => {
        const { warSidebarTestUtils } = await import('@warlockcode/warui');
        return JSON.stringify(
          await warSidebarTestUtils.toggle(element as WarSidebar),
        );
      },
    ],
  ],
});
