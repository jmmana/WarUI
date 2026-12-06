import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Inbox', [['value', 'inbox']]],
  ['Sent', [['value', 'sent']]],
  ['Archive', [['value', 'archive']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F06',
    title: 'Item-level semantics',
    description:
      'Exposes each visible button with its own name, value, aria-posinset, aria-setsize, and pressed state.',
    expectedBehavior:
      'Selecting an item inspects its exposed name, value, position, size, and state.',
    controls: [
      choice('item', 'Inspect item', '0', ['0', '1', '2']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Mailbox'],
        ['mode', 'single'],
        ['value', 'inbox'],
      ]);
      const inspector = doc.createElement('output');
      inspector.style.display = 'block';
      inspector.style.marginBlockStart = '0.5rem';
      const index = Number(values.item ?? '0');
      const inspect = (): void => {
        const btn = group.querySelectorAll('war-button')[index];
        if (!btn) return;
        inspector.textContent = `Item "${btn.textContent?.trim()}" | value=${btn.getAttribute('value')} | pos=${btn.getAttribute('aria-posinset')}/${btn.getAttribute('aria-setsize')} | pressed=${btn.getAttribute('pressed')}`;
      };
      group.addEventListener('war-change', inspect);
      void (group as unknown as { updateComplete: Promise<unknown> }).updateComplete.then(inspect);
      target.append(group, inspector);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Mailbox'],
      ['mode', 'single'],
      ['value', 'inbox'],
    ]),
);
