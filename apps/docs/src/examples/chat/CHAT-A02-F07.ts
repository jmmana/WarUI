import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A02-F07',
    title: 'Streaming caret',
    description:
      'caret shows a blinking caret after the streamed text. It stills under reduced motion.',
    expectedBehavior: 'A caret trails the text while streaming.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, { caret: true }, [
        {
          id: 'a',
          role: 'assistant',
          status: 'streaming',
          parts: [{ type: 'text', text: 'Streaming now' }],
        },
      ]);
    },
  },
  (frame) => chatSource(frame, [['caret', true]]),
);
