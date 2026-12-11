import { extraExample, mount, status } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A04-F03',
  title: 'Block-level memoization',
  description: 'The text is split into top-level blocks and only the last, still-growing block is parsed again. Finished blocks keep their value.',
  expectedBehavior: 'Parse time stays flat as the message grows.',
  tag: 'war-chat-markdown',
  controls: [
    {
      name: 'blocks',
      label: 'Document length (blocks)',
      type: 'select',
      default: '200',
      options: ['50', '200', '1000'].map((value) => ({ value, label: value })),
    },
    { name: 'memo', label: 'Memoization', type: 'checkbox', default: true },
  ],
  async render(target, values) {
    const { createBlockMemo, splitBlocks, parseChatMarkdown } = await import('@warlockcode/warui');
    const total = Number(values['blocks'] ?? 200);
    const text = Array.from({ length: total }, (_, i) => `## Section ${i}\n\nParagraph **${i}** with *some* text.`).join('\n\n');
    const memo = createBlockMemo((src: string) => parseChatMarkdown(src));
    const view = mount<HTMLElement & { source: string }>(target, 'war-chat-markdown', { source: '' });
    const out = status(target);
    let end = 0;
    const timer = setInterval(() => {
      end = Math.min(text.length, end + 120);
      const t0 = performance.now();
      if (values['memo'] === false) splitBlocks(text.slice(0, end)).map((s: string) => parseChatMarkdown(s));
      else memo.update(text.slice(0, end));
      const ms = performance.now() - t0;
      view.source = text.slice(0, end);
      out.textContent = `chars ${end}, parse ${ms.toFixed(2)} ms, parsed ${memo.stats.parsed}, reused ${memo.stats.reused}`;
      if (end >= text.length) clearInterval(timer);
    }, 60);
  },
});
