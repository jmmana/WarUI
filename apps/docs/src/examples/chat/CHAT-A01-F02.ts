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
    featureId: 'CHAT-A01-F02',
    title: 'Message parts model',
    description:
      'A message is an ordered list of typed parts: text, reasoning, tool, source, file or custom. Unknown parts are dropped.',
    expectedBehavior:
      'Text, reasoning and chips render in order; the malformed part is not shown.',
    controls: [],
    render(target, values) {
      makeChat(target, {}, [
        {
          id: 'p1',
          role: 'assistant',
          status: 'complete',
          parts: [
            {
              type: 'reasoning',
              text: 'The user asks about parts, so list them.',
            },
            { type: 'text', text: 'Parts can be mixed in one message.' },
            { type: 'tool', name: 'search', state: 'done' },
            {
              type: 'source',
              url: 'https://example.com',
              title: 'example.com',
            },
            { type: 'file', name: 'report.pdf' },
            { type: 'unknown-part' },
          ],
        },
      ]);
    },
  },
  (frame) => chatSource(frame, [], ''),
);
