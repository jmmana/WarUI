import {
  button,
  chatExample,
  chatSource,
  makeChat,
  status,
} from '../../lib/chat-example.js';
import { play, recordedTurn, renderersFor } from '../../lib/chat-cwd.js';

export default chatExample(
  {
    featureId: 'CHAT-A13-F09',
    title: 'Replay of a recorded ChatWithData stream',
    description:
      'A recorded stream replayed through the typed chunk protocol: steps with a warning, a data part drawn as a result card by partRenderers, and a final answer that replaces the streamed draft.',
    expectedBehavior:
      'Steps collapse to "3 steps · 1 warning" when done, the result card fills in place and the answer replaces the draft.',
    controls: [],
    render(target) {
      const chat = makeChat(target, {}, [], {
        ...renderersFor(target),
        toolLabels: {},
      });
      const out = status(target);
      button(target, 'Replay recorded turn', () => {
        out.textContent = 'Replaying';
        void play(chat, recordedTurn, 250).then(
          () => (out.textContent = 'Done'),
        );
      });
    },
  },
  (frame) =>
    chatSource(
      frame,
      [],
      'chat.partRenderers = { result: ({ part }) => resultCard(part.data) };\nawait chat.streamFrom(recordedStream());',
    ),
);
