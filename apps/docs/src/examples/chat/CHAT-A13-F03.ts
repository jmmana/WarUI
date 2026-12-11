import { extraExample, mount, button } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A13-F03',
  title: 'Angular adapter',
  description: 'A standalone Angular component with signal inputs, outputs and ng-template renderers for custom parts, tool results and fenced blocks.',
  expectedBehavior: 'The example streams with zoneless change detection.',
  tag: 'war-chat',
  note: '<war-chat-angular warChatTemplates [messages]="messages()" (onChatSend)="onSend($event)">\n  <ng-template warChatTool="get_weather" let-output="output">{{ output.temp }}°</ng-template>\n  <ng-template warChatPart="badge" let-data="data"><b>{{ data.text }}</b></ng-template>\n</war-chat-angular>',
  async render(target) {
    await import('@warlockcode/warui');
    const chat = mount<HTMLElement & { beginMessage(): string; appendDelta(id: string, t: string): void; endMessage(id: string): void }>(target, 'war-chat');
    button(target, 'Stream', () => {
      const id = chat.beginMessage();
      const words = 'Signals in, events out, zoneless safe'.split(' ');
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
