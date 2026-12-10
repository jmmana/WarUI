import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A01-F06',
    title: 'Timestamps and date separators',
    description:
      'show-time (never, hover, always) renders a time element; date-separators inserts a day divider; formatTime customises the text.',
    expectedBehavior: 'Times appear and a divider separates different days.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, { 'show-time': 'always', 'date-separators': true }, [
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
      ['show-time', 'always'],
      ['date-separators', true],
    ]),
);
