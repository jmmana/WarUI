import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'SIDE-A10-F10',
  title: 'Micro-frontend registration',
  description:
    'registerSidebarAs() adds a copy under its own tag, so two apps never clash.',
  tag: 'war-sidebar',
  markup: '<war-sidebar></war-sidebar>',
  code: "const { registerSidebarAs } = await import('@warlockcode/warui');\nawait registerSidebarAs('shop');",
  setup: (element) => {
    (element as unknown as { items: unknown }).items = [
      { id: 'home', label: 'Home' },
      { id: 'billing', label: 'Billing' },
    ];
  },
  actions: [
    [
      'Mount a shop copy',
      async (element) => {
        const { registerSidebarAs } = await import('@warlockcode/warui');
        const tag = await registerSidebarAs('shop');
        const doc = element.ownerDocument;
        const host = doc.createElement('div');
        element.parentElement!.append(host);
        const copy = doc.createElement(tag);
        (copy as unknown as { items: unknown }).items = (
          element as unknown as { items: unknown }
        ).items;
        host.attachShadow({ mode: 'open' }).append(copy);
        return `${tag} mounted in its own shadow root`;
      },
    ],
  ],
});
