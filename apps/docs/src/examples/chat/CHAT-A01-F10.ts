import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A01-F10',
    title: 'Imperative message API',
    description:
      'addMessage, updateMessage, removeMessage, clearMessages and a deep-frozen getMessages. war-chat-messages-change fires on each change; with controlled set it fires but does not mutate.',
    expectedBehavior:
      'Adding and removing messages updates the list and fires the change event.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      const chat = makeChat(target, {}, []);
      chat.addEventListener('war-chat-messages-change', () => {
        target.dataset.changes = String(
          Number(target.dataset.changes ?? 0) + 1,
        );
      });
      const id = chat.addMessage({
        role: 'user',
        parts: [{ type: 'text', text: 'Added by addMessage' }],
      });
      setTimeout(
        () =>
          chat.updateMessage(id, {
            parts: [{ type: 'text', text: 'Updated by updateMessage' }],
          }),
        800,
      );
    },
  },
  (frame) => chatSource(frame, []),
);
