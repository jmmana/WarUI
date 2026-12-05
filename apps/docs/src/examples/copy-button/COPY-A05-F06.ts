import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F06',
    title: 'Item-level semantics',
    description:
      'Exposes each button item with its own accessible name, value, set position, set size and role via getItemState().',
    expectedBehavior:
      'Pick an item from the set: the inspector shows its name, value, position, size and current state.',
    controls: [choice('item', 'Item', '1', ['1', '2', '3'])],
    render(target, state) {
      const doc = target.ownerDocument;
      const group = doc.createElement('div');
      group.setAttribute('role', 'menu');
      group.setAttribute('aria-label', 'Copy formats');
      group.style.cssText = 'display:flex;gap:0.5rem;flex-wrap:wrap';
      target.append(group);

      const items = [
        { label: 'Copy JSON', value: '{"ok":true}' },
        { label: 'Copy CSV', value: 'ok\ntrue' },
        { label: 'Copy URL', value: 'https://warui.dev' },
      ];
      const buttons = items.map((entry, index) =>
        plainButton(group, entry.label, [
          ['value', entry.value],
          ['item-position', String(index + 1)],
          ['item-count', String(items.length)],
          ['item-role', 'menuitem'],
        ]),
      ) as (HTMLElement & {
        getItemState?: () => unknown;
        updateComplete: Promise<boolean>;
      })[];

      const inspector = stage(
        target,
        'output',
        '',
        'display:block;margin-top:0.5rem;font-family:monospace',
      );
      const selected = buttons[Number(state.item) - 1] ?? buttons[0]!;
      const inspect = () => {
        inspector.textContent = JSON.stringify(selected.getItemState?.() ?? {});
      };
      void selected.updateComplete.then(inspect);
      selected.addEventListener('war-copy-state-change', inspect);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy JSON', [
      ['value', '{"ok":true}'],
      ['item-position', '1'],
      ['item-count', '3'],
      ['item-role', 'menuitem'],
    ]),
);
