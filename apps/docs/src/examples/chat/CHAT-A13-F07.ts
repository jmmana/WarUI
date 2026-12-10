import {
  button,
  chatExample,
  chatSource,
  fakeStream,
  makeChat,
  makeMarkdown,
  markdownSample,
  status,
} from '../../lib/chat-example.js';

void [button, fakeStream, makeChat, makeMarkdown, markdownSample, status];

export default chatExample(
  {
    featureId: 'CHAT-A13-F07',
    title: 'Bundle budget and tree shaking',
    description:
      'Each element is its own entry point with a size budget measured in CI from a real minified build. The typing indicator never pulls in the markdown parser.',
    expectedBehavior:
      'The table lists the budget of every element; the numbers come from one shared constant that the CI test enforces.',
    controls: [],
    async render(target) {
      const { warChatBundleBudgets } = await import('@warlockcode/warui');
      const table = target.ownerDocument.createElement('table');
      table.innerHTML = '';
      const head = table.createTHead().insertRow();
      for (const text of ['Element', 'Budget (KB gzip)', 'Must not contain'])
        head.insertCell().textContent = text;
      const body = table.createTBody();
      for (const [name, { gzipKb, mustNotContain }] of Object.entries(
        warChatBundleBudgets,
      )) {
        const row = body.insertRow();
        row.insertCell().textContent = name;
        row.insertCell().textContent = String(gzipKb);
        row.insertCell().textContent = mustNotContain.join(', ') || '-';
      }
      target.append(table);
    },
  },
  (frame) =>
    [
      `import '@warlockcode/warui/components/chat/war-chat-typing-indicator'; // pulls no markdown parser`,
    ].join('\n'),
);
