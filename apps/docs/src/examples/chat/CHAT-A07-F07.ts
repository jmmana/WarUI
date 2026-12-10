import {
  button,
  chatExample,
  chatSource,
  makeChat,
} from '../../lib/chat-example.js';
import { play, renderersFor } from '../../lib/chat-cwd.js';

void [renderersFor];

export default chatExample(
  {
    featureId: 'CHAT-A07-F07',
    title: 'Tool result renderers',
    description:
      'toolRenderers maps a tool name to a render function for its result card; without one the input and output blocks are shown.',
    expectedBehavior: 'The sql tool shows a result card instead of raw JSON.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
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
                name: 'sql',
                state: 'done',
                output: {
                  columns: ['Region', 'Orders'],
                  rows: [['North', 128]],
                },
              },
            ],
          },
        ],
        {
          toolRenderers: {
            sql: ({ part }: { part: { output?: unknown } }) =>
              renderersFor(target).partRenderers.result({
                part: { data: part.output },
              }),
          },
        },
      );
      void doc;
    },
  },
  (frame) =>
    chatSource(
      frame,
      [],
      'chat.toolRenderers = { sql: ({ part }) => renderCard(part.output) };',
    ),
);
