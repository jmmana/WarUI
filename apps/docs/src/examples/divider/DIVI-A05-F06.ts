import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  readout,
  settled,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A05-F06',
    title: 'Item-level semantics',
    description:
      'A divider with items is a list; each item has a name, aria-posinset and aria-setsize. Hidden items are skipped and not counted.',
    expectedBehavior:
      'The inspector shows name, position and size of the chosen item.',
    api: [
      {
        kind: 'property',
        name: 'items',
        type: '(string | { label?, tone?, hidden? })[]',
        description:
          'Items exposed as listitem with aria-posinset, aria-setsize and a name.',
      },
    ],
    controls: [choice('item', 'Item', '1', ['1', '2', '3'])],
    async render(target, { item }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [['label', 'Days']]) as HTMLElement & {
        items: unknown;
      };
      el.items = [
        'Today',
        { label: 'Archive', hidden: true },
        'Yesterday',
        { tone: 'danger' },
      ];
      const out = readout(doc, 'Item', []);
      target.append(stage(doc, 'column', text(doc, 'Above'), el, out));
      await settled(el);
      const entry =
        el.shadowRoot?.querySelectorAll('[part="item"]')[Number(item) - 1];
      out.textContent = [
        'Item:',
        `name: ${entry?.getAttribute('aria-label')}`,
        `position: ${entry?.getAttribute('aria-posinset')}`,
        `size: ${entry?.getAttribute('aria-setsize')}`,
        `role: ${entry?.getAttribute('role')}`,
      ].join('\n');
    },
  },
  (frame) => dividerSource(frame, '', [['label', 'Days']]),
);
