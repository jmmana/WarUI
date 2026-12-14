import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A12-F03",
  title: "CSS parts and slots catalog",
  description: "Every extra element documents its CSS parts and slots; the table is generated from the same catalog the code uses.",
  expectedBehavior: "A table lists each element with its parts and slots.",
  tag: "war-chat-bubble",
  attributes: [] as const,
  async render(target, values) {
    void values;
    const { warChatExtras } = await import('@warlockcode/warui');
    const table = target.ownerDocument.createElement('table');
    for (const [tag, v] of Object.entries(warChatExtras.warChatPartsCatalog)) {
      const row = table.insertRow();
      row.insertCell().textContent = tag;
      row.insertCell().textContent = v.parts.join(', ');
      row.insertCell().textContent = v.slots.join(', ') || '-';
    }
    target.append(table);
  },
});
