import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A07-F04',
    title: 'Tool approval',
    description:
      'A tool part in state approval-requested shows its full arguments with Approve and Deny buttons and a remember checkbox. war-chat-tool-approve and war-chat-tool-deny carry messageId, toolCallId and remember.',
    expectedBehavior: 'Approve resolves the pending call.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, {}, [
        {
          id: 'a',
          role: 'assistant',
          status: 'complete',
          parts: [
            {
              type: 'tool',
              id: 'c1',
              name: 'delete_file',
              state: 'approval-requested',
              input: { path: '/tmp/a.txt' },
            },
          ],
        },
      ]);
    },
  },
  (frame) => chatSource(frame, []),
);
