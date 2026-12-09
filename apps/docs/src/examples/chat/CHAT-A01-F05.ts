import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A01-F05',
    title: 'Avatars and names',
    description:
      'show-avatar and show-name add an avatar and the author name to a message header. The avatar slot replaces the default.',
    expectedBehavior: 'Assistant messages show an avatar and a name.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, { 'show-avatar': 'assistant', 'show-name': true }, [
        {
          id: 'u',
          role: 'user',
          status: 'complete',
          createdAt: now - 3 * 86400000,
          parts: [{ type: 'text', text: 'Hello' }],
        },
        {
          id: 'a',
          role: 'assistant',
          status: 'complete',
          createdAt: now,
          parts: [{ type: 'text', text: 'Hi, how can I help?' }],
        },
      ]);
    },
  },
  (frame) =>
    chatSource(frame, [
      ['show-avatar', 'assistant'],
      ['show-name', true],
    ]),
);
