import {
  button,
  chatExample,
  chatSource,
  makeChat,
  status,
} from '../../lib/chat-example.js';
import {
  clarificationTurn,
  play,
  recordedTurn,
  rejectedTurn,
  renderersFor,
} from '../../lib/chat-cwd.js';

export default chatExample(
  {
    featureId: 'CHAT-A13-F09',
    title: 'Replay of a recorded ChatWithData stream',
    description:
      'A recorded stream replayed through the typed chunk protocol: a clarification answered with quick replies, then steps with a warning, the SQL in a code block with header chips, a data part drawn as a result card, and a final answer that replaces the streamed draft. A rejected query ends as a normal error with the message from the host.',
    expectedBehavior:
      'Focus moves to the first option. Choosing one streams the answer: steps collapse to "3 steps · 1 warning", the SQL block closes when the turn ends and the answer replaces the draft. The rejected query shows its message and Retry; the SQL in it stays text.',
    controls: [],
    render(target) {
      const chat = makeChat(target, {}, [], renderersFor(target));
      chat.style.blockSize = '28rem';
      const out = status(target);
      const run = (chunks: typeof recordedTurn) => {
        out.textContent = 'Replaying';
        void play(chat, chunks, 250).then(() => (out.textContent = 'Done'));
      };
      const ask = (text: string) => {
        chat.messages = [
          ...chat.messages,
          {
            id: `u${chat.messages.length}`,
            role: 'user',
            status: 'complete',
            parts: [{ type: 'text', text }],
          },
        ];
      };
      chat.addEventListener('war-chat-quick-reply', (event) => {
        ask((event as CustomEvent<{ label: string }>).detail.label);
        run(recordedTurn);
      });
      chat.addEventListener('war-chat-retry', () => run(rejectedTurn));
      button(target, 'Replay recorded turn', () => {
        ask('How many orders per region?');
        run(clarificationTurn);
      });
      button(target, 'Replay rejected query', () => {
        ask('Delete the old orders');
        run(rejectedTurn);
      });
    },
  },
  (frame) =>
    chatSource(
      frame,
      [],
      'chat.partRenderers = { sql: sqlBlock, result: resultCard, clarification: quickReplies };\nawait chat.streamFrom(recordedStream());',
    ),
);
