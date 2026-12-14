import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A03-F09',
    title: 'Wire-format adapters',
    description:
      'fromSSE, fromOpenAIStream, fromAnthropicStream and fromAIStream turn a Response or stream into chunks for streamFrom. They never fetch and hold no keys.',
    expectedBehavior: 'A mocked OpenAI-style stream renders.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      const chat = makeChat(target, {}, []);
      const body =
        'data: {"choices":[{"delta":{"content":"Streamed "}}]}\n\ndata: {"choices":[{"delta":{"content":"through an adapter."}}]}\n\ndata: [DONE]\n\n';
      void import('@warlockcode/warui/components/chat/adapters').then(
        ({ fromOpenAIStream }) =>
          chat.streamFrom(fromOpenAIStream(new Response(body))),
      );
    },
  },
  (frame) => chatSource(frame, []),
);
