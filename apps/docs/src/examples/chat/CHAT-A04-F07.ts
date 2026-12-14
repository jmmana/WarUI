import {
  chatExample,
  chatSource,
  makeChat,
  sample,
} from '../../lib/chat-example.js';

void sample;

export default chatExample(
  {
    featureId: 'CHAT-A04-F07',
    title: 'Table copy',
    description:
      'table-tools adds Copy CSV, TSV and Markdown buttons above each table.',
    expectedBehavior: 'Copy buttons appear above the table.',
    controls: [],
    render(target) {
      const now = Date.now();
      void now;
      makeChat(target, { 'table-tools': true }, [
        {
          id: 'a',
          role: 'assistant',
          status: 'complete',
          parts: [
            {
              type: 'text',
              text: '| Name | Qty |\n|---|---|\n| Apple | 3 |\n| Pear | 5 |',
            },
          ],
        },
      ]);
    },
  },
  (frame) => chatSource(frame, [['table-tools', true]]),
);
