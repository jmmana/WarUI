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
    featureId: 'CHAT-A13-F01',
    title: 'Web components',
    description:
      'Every element works alone: war-chat, war-chat-message, war-chat-composer, war-chat-typing-indicator and war-chat-markdown, each with its own entry point. Properties, events, slots and parts are in the Custom Elements Manifest.',
    expectedBehavior: 'Each element below renders without war-chat around it.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const indicator = doc.createElement('war-chat-typing-indicator');
      target.append(indicator);
      makeMarkdown(target, {
        source: '**war-chat-markdown** works standalone.',
      });
      const composer = doc.createElement('war-chat-composer');
      target.append(composer);
      // Nested shadow root: war-chat inside another custom element's shadow root.
      // Focus, Escape-to-stop and popovers resolve through composedPath(), not document.activeElement.
      const host = doc.createElement('div');
      target.append(host);
      const nested = makeChat(
        host.attachShadow({ mode: 'open' }) as unknown as HTMLElement,
      );
      nested.setAttribute('label', 'Nested chat');
      const out = status(target, 'Type a message and press Enter.');
      composer.addEventListener(
        'war-chat-send',
        (e) =>
          (out.textContent = `Sent: ${(e as CustomEvent<{ text: string }>).detail.text}`),
      );
    },
  },
  (frame) =>
    [
      `import '@warlockcode/warui/components/chat/war-chat-composer';`,
      `import '@warlockcode/warui/components/chat/war-chat-markdown';`,
    ].join('\n'),
);
