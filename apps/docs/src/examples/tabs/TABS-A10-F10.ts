import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'TABS-A10-F10',
  title: 'Micro-frontend registration',
  description:
    'registerTabsAs() adds a copy under its own tag, so two apps never clash.',
  tag: 'war-tabs',
  markup: '<war-tabs></war-tabs>',
  code: "const { registerTabsAs } = await import('@warlockcode/warui');\nawait registerTabsAs('shop');",
  setup: (element) => {
    (element as unknown as { items: unknown }).items = [
      { value: 'a', label: 'Overview' },
      { value: 'b', label: 'Billing' },
    ];
  },
  actions: [
    [
      'Mount a shop copy',
      async (element) => {
        const { registerTabsAs } = await import('@warlockcode/warui');
        const tag = await registerTabsAs('shop');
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
