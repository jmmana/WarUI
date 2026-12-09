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
    featureId: 'CHAT-A13-F02',
    title: 'React adapter',
    description:
      'WarChat is generated for React with typed props and onChat* handlers, named slots as emptyContent, composerContent and scrollButtonContent props, and the useWarChatStream hook for streaming.',
    expectedBehavior:
      'Streaming through the hook fills the chat; stop keeps the partial text.',
    controls: [],
    render(target) {
      const chat = makeChat(target);
      button(target, 'stream()', () => void chat.streamFrom(fakeStream()));
      button(target, 'stop()', () => chat.stop());
    },
  },
  (frame) =>
    frame === 'react'
      ? [
          "import { WarChat, useWarChatStream } from '@warlockcode/warui-react';",
          '',
          'export function Assistant({ messages }) {',
          '  const chat = useWarChatStream();',
          '  return (',
          '    <>',
          '      <WarChat ref={chat.ref} messages={messages} onChatStop={() => chat.stop()} />',
          '      <button onClick={() => chat.stream(fetchWords())} disabled={chat.generating}>Ask</button>',
          '    </>',
          '  );',
          '}',
        ].join('\n')
      : chatSource(frame),
);
