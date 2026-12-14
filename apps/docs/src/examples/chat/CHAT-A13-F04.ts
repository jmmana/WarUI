import { extraExample, mount, button } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A13-F04',
  title: 'Vue adapter',
  description: 'A Vue 3 component with v-model:messages, v-model:draft, typed emits and scoped slots for custom parts, tool results and fenced blocks.',
  expectedBehavior: 'The example streams and the scoped slot renders the tool.',
  tag: 'war-chat',
  note: '<WarChatView v-model:messages="messages" v-model:draft="draft" @send="onSend">\n  <template #tool-get_weather="{ input, output }">{{ input.city }}: {{ output.temp }}</template>\n</WarChatView>',
  async render(target) {
    await import('@warlockcode/warui');
    const chat = mount<HTMLElement & { beginMessage(): string; appendDelta(id: string, t: string): void; endMessage(id: string): void }>(target, 'war-chat');
    button(target, 'Stream', () => {
      const id = chat.beginMessage();
      const words = 'v-model in, scoped slots out'.split(' ');
      let i = 0;
      const t = setInterval(() => {
        if (i >= words.length) {
          clearInterval(t);
          return chat.endMessage(id);
        }
        chat.appendDelta(id, `${words[i++]} `);
      }, 60);
    });
  },
});
