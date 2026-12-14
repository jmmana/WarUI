import {
  button,
  chatExample,
  chatSource,
  makeChat,
} from '../../lib/chat-example.js';
import { play } from '../../lib/chat-cwd.js';

export default chatExample(
  {
    featureId: 'CHAT-A07-F02',
    title: 'Steps from the activity chunk',
    description:
      'An activity chunk creates a step (or updates the one with the same id) without any tool or reasoning part.',
    expectedBehavior:
      'Two steps appear, the second one moves from running to done.',
    controls: [],
    render(target) {
      const chat = makeChat(target);
      button(
        target,
        'Replay',
        () =>
          void play(
            chat,
            [
              { type: 'activity', id: 'a', label: 'Reading the schema' },
              {
                type: 'activity',
                id: 'a',
                label: 'Reading the schema',
                status: 'done',
              },
              { type: 'activity', id: 'b', label: 'Writing the query' },
              {
                type: 'activity',
                id: 'b',
                label: 'Writing the query',
                status: 'done',
              },
              { type: 'finish' },
            ],
            400,
          ),
      );
    },
  },
  (frame) =>
    chatSource(
      frame,
      [],
      "chat.appendChunk(id, { type: 'activity', id: 'a', label: 'Reading the schema', status: 'done' });",
    ),
);
