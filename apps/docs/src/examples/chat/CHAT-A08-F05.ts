import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A08-F05",
  title: "File cards",
  description: "A card for a file in a message with name, type, size and a safe download link. Unsafe URLs are never linked.",
  expectedBehavior: "The card shows the file details; a javascript: URL produces no link.",
  tag: "war-chat-file-card",
  attributes: [["name","report.pdf"],["size","240000"],["type","application/pdf"],["href","#"]] as const,
  render(target, values) {
    void values;
    mount(target, 'war-chat-file-card', { name: 'report.pdf', size: 240000, type: 'application/pdf', href: '#report' });
    mount(target, 'war-chat-file-card', { name: 'unsafe.txt', size: 12, type: 'text/plain', href: 'javascript:alert(1)' });
  },
});
