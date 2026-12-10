import { button, chatExample, status } from '../../lib/chat-example.js';

export default {
  ...chatExample(
    {
      featureId: 'CHAT-A10-F06',
      title: 'Conversation list',
      description:
        'war-chat-conversations shows loading, error and empty states (slots with default text), a New chat item with a Ctrl/Cmd+K hint, and a compact variant for sheets and drawers on narrow screens.',
      expectedBehavior:
        'New chat fires on click and on Ctrl/Cmd+K; compact hides subtitles.',
      controls: [
        { name: 'compact', label: 'Compact', type: 'checkbox', default: false },
      ],
      render(target, values) {
        const el = target.ownerDocument.createElement('war-chat-conversations');
        Object.assign(el, {
          compact: !!values.compact,
          items: [
            { id: 'a', title: 'Sales by month', subtitle: 'Today' },
            { id: 'b', title: 'Top customers', subtitle: 'Yesterday' },
          ],
        });
        const out = status(target, 'Press Ctrl/Cmd+K.');
        el.addEventListener(
          'war-chat-new',
          () => (out.textContent = 'New chat'),
        );
        el.addEventListener(
          'war-chat-conversation-select',
          (e) =>
            (out.textContent = `Open ${(e as CustomEvent<{ id: string }>).detail.id}`),
        );
        target.append(el);
        const set = (p: Record<string, unknown>) =>
          Object.assign(el, { loading: false, error: '', ...p });
        button(target, 'Loading', () => set({ loading: true }));
        button(target, 'Error', () =>
          set({ error: 'Could not load conversations.' }),
        );
        button(target, 'Empty', () => set({ items: [] }));
      },
    },
    () =>
      `<war-chat-conversations selected="a" compact></war-chat-conversations>`,
  ),
  element: 'war-chat-conversations',
};
