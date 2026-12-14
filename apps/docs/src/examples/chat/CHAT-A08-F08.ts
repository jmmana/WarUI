import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A08-F08',
    title: 'Follow-up suggestions',
    description:
      'followUps on a finished message render as buttons that emit war-chat-suggestion-select with source follow-up.',
    expectedBehavior: 'Follow-up buttons appear under the answer.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, {}, [
        {
          id: 'a',
          role: 'assistant',
          status: 'complete',
          followUps: ['Explain more', 'Give an example'],
          parts: [{ type: 'text', text: 'Here is the answer.' }],
        },
      ]);
    },
  },
  (frame) => chatSource(frame, []),
);
