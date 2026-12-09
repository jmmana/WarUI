import { chatExample, makeChat, status } from '../../lib/chat-example.js';

export default chatExample(
  {
    featureId: 'CHAT-A13-F09',
    title: 'Test utilities',
    description:
      'warChatTestKit finds messages, parts, the composer and quick replies through shadow roots and replays a recorded stream into a chat.',
    expectedBehavior:
      'The status line reports what the kit found after replay.',
    controls: [],
    async render(target) {
      const { warChatTestKit } = await import('@warlockcode/warui');
      const chat = makeChat(target);
      const out = status(target, 'Replaying...');
      await warChatTestKit.replay(
        chat as never,
        [
          { type: 'text-delta', text: 'Hello ' },
          { type: 'text-delta', text: 'world' },
        ],
        { delay: 50 },
      );
      out.textContent = `messages: ${warChatTestKit.messages(chat).length}`;
    },
  },
  () =>
    `import { warChatTestKit } from '@warlockcode/warui';\nawait warChatTestKit.replay(chat, chunks);\nexpect(warChatTestKit.messages(root)).toHaveLength(1);`,
);
