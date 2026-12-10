import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A07-F06",
  title: "Plan and task checklist",
  description: "A plan the assistant shows as a nested checklist with a \"done of total\" summary.",
  expectedBehavior: "The summary counts finished leaf tasks; each state has a text label.",
  tag: "war-chat-plan",
  attributes: [] as const,
  render(target, values) {
    void values;
    const plan = mount<HTMLElement & { tasks: unknown[] }>(target, 'war-chat-plan', { tasks: [
      { id: '1', label: 'Read the file', state: 'done' },
      { id: '2', label: 'Write the report', state: 'doing', children: [{ id: '3', label: 'Outline', state: 'done' }, { id: '4', label: 'Draft', state: 'todo' }] },
    ] });
    void plan;
  },
});
