import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A04-F05",
  title: "Pluggable syntax highlighting",
  description: "A highlighter registered by the host returns tokens as data. Output is always text, never HTML.",
  expectedBehavior: "Keywords are coloured through theme tokens; HTML in tokens is shown as text.",
  tag: "war-chat-code",
  attributes: [["language","js"]] as const,
  async render(target, values) {
    void values;
    const { warChatExtras } = await import('@warlockcode/warui');
    warChatExtras.registerChatHighlighter((code) => code.split(/(\bconst\b)/).map((text) => (text === 'const' ? { text, token: 'keyword' } : { text })));
    mount(target, 'war-chat-code', { code: 'const answer = 42;', language: 'js' });
  },
});
