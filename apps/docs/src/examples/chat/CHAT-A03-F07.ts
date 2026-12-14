import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A03-F07',
    title: 'Continue a cut-off answer',
    description:
      'A message with finishReason length (or stopped) shows a continue button; war-chat-continue fires and continueMessage(id) reopens it so appendDelta keeps adding text.',
    expectedBehavior: 'Continue reopens the message and appends text.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      const chat = makeChat(target, {}, [
        {
          id: 'a',
          role: 'assistant',
          status: 'complete',
          finishReason: 'length',
          parts: [{ type: 'text', text: 'The answer was cut o' }],
        },
      ]);
      chat.addEventListener('war-chat-continue', (e: Event) => {
        const id = (e as CustomEvent<{ id: string }>).detail.id;
        chat.continueMessage(id);
        chat.appendDelta(id, 'ff and now it is finished.');
        setTimeout(() => chat.endMessage(id), 300);
      });
    },
  },
  (frame) => chatSource(frame, []),
);
