import { extraExample, mount, button } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A13-F05',
  title: 'Blazor wrapper',
  description: '<WarChat> for Blazor with parameters, EventCallbacks and StreamAsync, which forwards IAsyncEnumerable<string> deltas through interop calls batched to one per frame.',
  expectedBehavior: 'The example streams; interop calls are batched per frame.',
  tag: 'war-chat',
  note: '@code {\n    private WarChat? chat;\n    private async Task Ask() => await chat!.StreamAsync(Answer());\n    private async IAsyncEnumerable<string> Answer() { foreach (var w in "A fake async stream".Split(\' \')) { await Task.Delay(40); yield return w + " "; } }\n}',
  render(target) {
    const chat = mount<HTMLElement & { beginMessage(): string; appendDelta(id: string, t: string): void; endMessage(id: string): void }>(target, 'war-chat');
    button(target, 'Stream', () => {
      const id = chat.beginMessage();
      const words = 'A fake async stream arrives word by word'.split(' ');
      let i = 0;
      const t = setInterval(() => {
        if (i >= words.length) {
          clearInterval(t);
          return chat.endMessage(id);
        }
        chat.appendDelta(id, `${words[i++]} `);
      }, 40);
    });
  },
});
