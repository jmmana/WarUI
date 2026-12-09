import {
  button,
  chatExample,
  chatSource,
  makeChat,
} from '../../lib/chat-example.js';
import { play, renderersFor } from '../../lib/chat-cwd.js';

void [renderersFor];

export default chatExample(
  {
    featureId: 'CHAT-A01-F08',
    title: 'Custom part renderers',
    description:
      'partRenderers maps a custom part kind to a render function. It may return text, an html template or a DOM node; strings are never parsed as HTML and a throwing renderer falls back to the slot.',
    expectedBehavior:
      'The result card appears while the data part streams and is replaced in place by its final data.',
    controls: [],
    render(target) {
      const chat = makeChat(target, {}, [], renderersFor(target));
      button(
        target,
        'Replay',
        () =>
          void play(chat, [
            {
              type: 'data',
              partType: 'result',
              id: 'r1',
              data: { pending: true },
            },
            {
              type: 'data',
              partType: 'result',
              id: 'r1',
              data: { columns: ['Region', 'Orders'], rows: [['North', 128]] },
            },
            { type: 'finish' },
          ]),
      );
    },
  },
  (frame) =>
    chatSource(
      frame,
      [],
      'chat.partRenderers = { result: ({ part, streaming }) => renderCard(part.data, streaming) };',
    ),
);
