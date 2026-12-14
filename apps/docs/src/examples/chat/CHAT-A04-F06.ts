import { chatExample, chatSource } from '../../lib/chat-example.js';

type Block = HTMLElement & {
  code: string;
  value: string;
  open: boolean;
  collapsible: boolean;
};

export default {
  ...chatExample(
    {
      featureId: 'CHAT-A04-F06',
      title: 'Standalone code block with header slot',
      description:
        'war-chat-code-block works outside messages: a header slot for badges, host-controlled open and collapsible, and copy of a value that can differ from the displayed text.',
      expectedBehavior:
        'The toggle asks the host to change open; the copy button copies the formatted SQL, not the displayed text.',
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const block = doc.createElement('war-chat-code-block') as Block;
        block.code = 'select region, count(*) from orders group by 1';
        block.value = 'SELECT region, COUNT(*)\nFROM orders\nGROUP BY 1;';
        block.collapsible = true;
        block.open = true;
        const badge = doc.createElement('strong');
        badge.slot = 'header';
        badge.textContent = 'SQL · read-only';
        block.append(badge);
        block.addEventListener('chat-code-toggle', (e) => {
          block.open = (e as CustomEvent<{ open: boolean }>).detail.open;
        });
        target.append(block);
      },
    },
    (frame) =>
      frame === 'html'
        ? [
            '<war-chat-code-block collapsible open code="select 1" id="sql">',
            '  <strong slot="header">SQL</strong>',
            '</war-chat-code-block>',
            "<script>sql.value = 'SELECT 1;'; sql.addEventListener('chat-code-toggle', (e) => (sql.open = e.detail.open));</script>",
          ].join('\n')
        : chatSource(frame),
  ),
  element: 'war-chat-code-block',
};
