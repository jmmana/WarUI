import type { WarSidebar } from '@warlockcode/warui';
import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'SIDE-A08-F12',
  title: 'Token export and strict style policies',
  description:
    'The tokens in use export as CSS text for a stylesheet, with no inline styles.',
  tag: 'war-sidebar',
  markup: '<war-sidebar label="Main"></war-sidebar>',
  code: 'exportSidebarTokens(sidebar);',
  setup: (element) => {
    element.style.setProperty('--war-sidebar-item-radius', '12px');
    (element as WarSidebar).items = [
      { id: 'home', label: 'Home' },
      { id: 'users', label: 'Users' },
    ];
  },
  actions: [
    [
      'exportSidebarTokens()',
      async (element) => {
        const { exportSidebarTokens } = await import('@warlockcode/warui');
        return exportSidebarTokens(element);
      },
    ],
  ],
});
