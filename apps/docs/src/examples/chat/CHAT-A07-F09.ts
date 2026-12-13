import { extraExample, mount, button } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A07-F09',
  title: 'Nested agent steps',
  description: 'A step can contain child steps from a sub-agent; children are indented, collapsed by default and summarized by count and status.',
  expectedBehavior: 'The parent shows "3 steps"; expanding reveals the children with their own states.',
  tag: 'war-chat-step-tree',
  async render(target) {
    await import('@warlockcode/warui');
    const tree = mount<HTMLElement & { expandAll(): void; collapseAll(): void }>(target, 'war-chat-step-tree', {
      steps: [
        { label: 'Plan the answer', status: 'done' },
        {
          label: 'Delegate research',
          agent: 'researcher',
          children: [
            { label: 'Search the web', status: 'done' },
            { label: 'Open the top result', status: 'done' },
            { label: 'Summarize sources', status: 'warning', detail: '1 source unavailable' },
          ],
        },
      ],
    });
    button(target, 'Expand all', () => tree.expandAll());
    button(target, 'Collapse all', () => tree.collapseAll());
  },
});
