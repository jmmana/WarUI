import {
  button,
  chatExample,
  chatSource,
  fakeStream,
  makeChat,
  motionControl,
  sample,
  status,
} from '../../lib/chat-example.js';

void [button, fakeStream, motionControl, sample, status];

export default chatExample(
  {
    featureId: 'CHAT-A01-F01',
    title: 'Controlled messages array',
    description:
      'The messages property is the single source of truth: replacing the array re-renders the list.',
    expectedBehavior:
      'Add and clear change the list; the log keeps its accessible name.',
    controls: [],
    render(target, values) {
      const chat = makeChat(target, {}, [...sample]);
      let n = 0;
      button(target, 'Add message', () => {
        chat.messages = [
          ...chat.messages,
          {
            id: `m${++n}`,
            role: n % 2 ? 'user' : 'assistant',
            status: 'complete',
            parts: [{ type: 'text', text: `Message ${n}` }],
          },
        ];
      });
      button(target, 'Clear', () => (chat.messages = []));
    },
  },
  (frame) => chatSource(frame, [], ''),
);
