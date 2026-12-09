import {
  answerWithSources,
  button,
  chatExample,
  chatSource,
  fakeStream,
  longChat,
  makeChat,
  motionControl,
  sample,
  status,
} from '../../lib/chat-example.js';

void [
  answerWithSources,
  button,
  fakeStream,
  longChat,
  motionControl,
  sample,
  status,
];

export default chatExample(
  {
    featureId: 'CHAT-A07-F03',
    title: 'Tool call card',
    description:
      'Tool calls show as cards with four states (waiting, running, done, failed), each with an icon and text. Input and output are collapsed and large output is truncated with Show all.',
    expectedBehavior:
      'Each state has a distinct icon and label; the large output shows Show all.',
    controls: [],
    render(target, values) {
      void values;
      makeChat(
        target,
        {},
        [
          {
            id: 'a',
            role: 'assistant',
            status: 'complete',
            parts: [
              {
                type: 'tool',
                name: 'search',
                state: 'pending',
                input: { q: 'web components' },
              },
              {
                type: 'tool',
                name: 'search',
                state: 'running',
                input: { q: 'shadow dom' },
              },
              {
                type: 'tool',
                name: 'fetch',
                state: 'error',
                input: { url: 'https://example.com' },
                output: 'Timeout',
              },
              {
                type: 'tool',
                name: 'report',
                state: 'done',
                input: { rows: 3 },
                output: 'x'.repeat(30000),
              },
            ],
          },
        ],
        { toolLabels: { search: { label: 'Web search' } } },
      );
    },
  },
  (frame) => chatSource(frame, []),
);
