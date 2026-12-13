import { extraExample, mount } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A13-F06',
  title: 'Server rendering and hydration',
  description: 'The read-only transcript renders on the server with Declarative Shadow DOM (via @lit-labs/ssr and @warlockcode/warui/ssr), so the history is visible before JavaScript loads.',
  expectedBehavior: 'The history is identical before and after hydration.',
  tag: 'war-chat-readonly-transcript',
  note: "import '@warlockcode/warui/ssr';\nimport { render } from '@lit-labs/ssr';\nrender(html`<war-chat-readonly-transcript .messages=${messages}></war-chat-readonly-transcript>`);",
  async render(target) {
    await import('@warlockcode/warui');
    mount(target, 'war-chat-readonly-transcript', {
      roleLabels: true,
      messages: [
        { id: 'u', role: 'user', status: 'complete', parts: [{ type: 'text', text: 'Is this page readable without JavaScript?' }] },
        { id: 'a', role: 'assistant', status: 'streaming', parts: [{ type: 'text', text: 'Yes. A streaming message is rendered as stopped on the server.' }] },
      ],
    });
  },
});
