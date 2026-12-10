import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A11-F09",
  title: "Touch targets, zoom and reflow",
  description: "Buttons grow to 44 px on coarse pointers and the layout reflows at 400% zoom.",
  expectedBehavior: "On touch devices every control is at least 2.75rem; nothing is clipped when zoomed.",
  tag: "war-chat-feedback",
  attributes: [] as const,
  render(target, values) {
    void values;
    mount(target, 'war-chat-feedback', { askReason: true });
    mount(target, 'war-chat-branch-picker', { count: 3 });
  },
});
