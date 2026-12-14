import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A06-F04",
  title: "Edit and resend a user message",
  description: "An inline editor for a sent message. Enter saves and resends, Escape cancels; the host decides what happens to the later messages.",
  expectedBehavior: "Saving reports the new text; the answers after the edited message are dropped by the host.",
  tag: "war-chat-edit",
  attributes: [["value","What is a web component?"],["message-id","u1"]] as const,
  render(target, values) {
    void values;
    const out = status(target, 'Edit the text and press Enter.');
    const edit = mount(target, 'war-chat-edit', { value: 'What is a web component?', messageId: 'u1' });
    edit.addEventListener('war-chat-edit-submit', (e) => {
      out.textContent = 'Resend: ' + (e as CustomEvent<{ text: string }>).detail.text;
    });
    edit.addEventListener('war-chat-edit-cancel', () => { out.textContent = 'Edit canceled.'; });
  },
});
