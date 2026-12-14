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
    featureId: 'CHAT-A04-F11',
    title: 'Block renderers',
    description:
      'blockRenderers draws a fenced block by its language, for example a chart or table, inside the message text. Other languages keep the code block.',
    expectedBehavior:
      'The fenced block named chart is drawn by the renderer; the sql block stays a code block.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const chat = makeChat(
        target,
        {},
        [
          {
            id: 'a',
            role: 'assistant',
            status: 'complete',
            parts: [
              {
                type: 'text',
                text: 'Orders by region:\n\n```chart\nNorth,128\nSouth,97\n```\n\n```sql\nSELECT 1\n```',
              },
            ],
          },
        ],
        {
          blockRenderers: {
            chart: ({ code }: { code: string }) => {
              const list = doc.createElement('ul');
              for (const line of code.trim().split('\n')) {
                const [name, value] = line.split(',');
                list.append(
                  Object.assign(doc.createElement('li'), {
                    textContent: `${name}: ${value}`,
                  }),
                );
              }
              return list;
            },
          },
        },
      );
      void chat;
    },
  },
  (frame) =>
    chatSource(
      frame,
      [],
      'chat.blockRenderers = { chart: ({ code }) => renderChart(code) };',
    ),
);
